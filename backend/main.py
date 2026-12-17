import asyncio
import io
import logging
import os
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field
from pypdf import PdfReader

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

logger = logging.getLogger("uvicorn.error")

MODEL_FALLBACK_ORDER = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.6-flash",
]
RETRY_DELAY_SECONDS = 2
MAX_503_RETRIES_PER_MODEL = 1
FALLBACK_STATUS_CODES = {404, 429, 503, 504}

app = FastAPI(
    title="AI Study Assistant & Quiz Generator API",
    description="Backend API untuk ringkasan PDF, tanya jawab materi, dan pembuatan kuis otomatis.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Penyimpanan sementara di memori untuk dokumen PDF terakhir yang diunggah.
pdf_store: dict[str, Any] = {
    "filename": None,
    "pages": [],
    "full_text": "",
}


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, description="Pertanyaan mengenai isi dokumen PDF.")


class QuizQuestion(BaseModel):
    question: str = Field(..., description="Teks pertanyaan pilihan ganda dalam bahasa Indonesia.")
    options: list[str] = Field(
        ...,
        description="Daftar tepat 4 pilihan jawaban (misalnya diawali A., B., C., D.).",
    )
    answer: str = Field(..., description="Jawaban yang benar, sesuai dengan salah satu elemen pada options.")
    explanation: str = Field(..., description="Penjelasan singkat mengapa jawaban tersebut benar berdasarkan materi PDF.")


class QuizResponse(BaseModel):
    questions: list[QuizQuestion] = Field(
        ...,
        description="Daftar tepat 5 soal pilihan ganda berdasarkan materi PDF.",
    )


def get_gemini_client() -> genai.Client:
    """Inisialisasi Gemini client dari GEMINI_API_KEY di backend/.env."""
    load_dotenv(dotenv_path=ENV_PATH, override=True)
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY belum diisi di backend/.env.",
        )
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=45_000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def get_gemini_error_code(exc: Exception) -> int | None:
    """Mengekstrak kode status HTTP dari error Gemini API."""
    if isinstance(exc, errors.APIError) and exc.code:
        return int(exc.code)

    err_text = str(exc).lower()
    if "503" in err_text or "unavailable" in err_text or "high demand" in err_text:
        return 503
    if "504" in err_text or "deadline_exceeded" in err_text or "timed out" in err_text:
        return 504
    if "429" in err_text or "resource_exhausted" in err_text or "rate limit" in err_text:
        return 429
    if "404" in err_text or "not_found" in err_text:
        return 404
    return None


async def generate_with_gemini(
    prompt: str,
    *,
    system_instruction: str | None = None,
    response_schema: type[BaseModel] | None = None,
) -> str:
    """Memanggil Gemini API dengan retry jeda 2 detik untuk error 503 dan fallback model aktif."""
    client = get_gemini_client()

    config_kwargs: dict[str, Any] = {"temperature": 0.2}
    if system_instruction:
        config_kwargs["system_instruction"] = system_instruction
    if response_schema is not None:
        config_kwargs["response_mime_type"] = "application/json"
        config_kwargs["response_schema"] = response_schema

    config = types.GenerateContentConfig(**config_kwargs)
    last_exc: Exception | None = None

    for index, model_name in enumerate(MODEL_FALLBACK_ORDER):
        has_next_model = index < len(MODEL_FALLBACK_ORDER) - 1

        for attempt in range(MAX_503_RETRIES_PER_MODEL + 1):
            try:
                response = await asyncio.to_thread(
                    client.models.generate_content,
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
            except Exception as exc:
                last_exc = exc
                error_code = get_gemini_error_code(exc)

                if error_code == 503 and attempt < MAX_503_RETRIES_PER_MODEL:
                    logger.warning(
                        "Model %s mengembalikan 503 (high demand). Mengulang dalam %d detik (percobaan %d/%d)...",
                        model_name,
                        RETRY_DELAY_SECONDS,
                        attempt + 1,
                        MAX_503_RETRIES_PER_MODEL,
                    )
                    await asyncio.sleep(RETRY_DELAY_SECONDS)
                    continue

                if error_code in FALLBACK_STATUS_CODES and has_next_model:
                    next_model = MODEL_FALLBACK_ORDER[index + 1]
                    logger.warning(
                        "Model %s gagal (%s). Beralih ke model cadangan %s.",
                        model_name,
                        exc,
                        next_model,
                    )
                    break

                status_code = 503 if error_code in {429, 503} else 502
                raise HTTPException(
                    status_code=status_code,
                    detail=f"Gagal memanggil Gemini API ({model_name}): {exc}",
                ) from exc

            if response.text:
                return response.text

            last_exc = RuntimeError(f"Model {model_name} tidak mengembalikan konten.")
            if has_next_model:
                logger.warning("Model %s mengembalikan respons kosong. Mencoba model berikutnya.", model_name)
                break

    raise HTTPException(
        status_code=502,
        detail=f"Semua model Gemini gagal mengembalikan respons: {last_exc}",
    )


def extract_pdf_pages(file_bytes: bytes) -> list[dict[str, Any]]:
    """Mengekstrak teks per halaman dari byte PDF menggunakan pypdf."""
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"File PDF tidak valid atau rusak: {exc}") from exc

    pages: list[dict[str, Any]] = []
    for index, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            pages.append({"page": index, "text": text})

    if not pages:
        raise HTTPException(
            status_code=400,
            detail="Tidak ada teks yang dapat diekstrak dari file PDF ini.",
        )
    return pages


def require_uploaded_pdf() -> dict[str, Any]:
    """Memastikan sudah ada materi PDF yang tersimpan di memori."""
    if not pdf_store.get("full_text"):
        raise HTTPException(
            status_code=400,
            detail="Belum ada file PDF yang diunggah. Silakan unggah PDF melalui POST /upload terlebih dahulu.",
        )
    return pdf_store


@app.get("/")
async def root() -> dict[str, str]:
    """Endpoint halaman utama untuk memastikan API aktif."""
    return {"status": "API AI Study Assistant aktif"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)) -> dict[str, Any]:
    """Mengunggah PDF, mengekstrak teks per halaman, menyimpannya di memori, dan mengembalikan ringkasan."""
    filename = file.filename or "document.pdf"
    is_pdf = filename.lower().endswith(".pdf") or file.content_type == "application/pdf"
    if not is_pdf:
        raise HTTPException(status_code=400, detail="Hanya file berformat PDF yang didukung.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="File PDF yang diunggah kosong.")

    pages = extract_pdf_pages(file_bytes)
    full_text = "\n\n".join(f"[Halaman {item['page']}]\n{item['text']}" for item in pages)

    pdf_store["filename"] = filename
    pdf_store["pages"] = pages
    pdf_store["full_text"] = full_text

    summary_prompt = (
        "Buatkan ringkasan materi berikut dalam bahasa Indonesia dalam bentuk poin-poin (bullet points) "
        "yang jelas, terstruktur, dan mudah dipelajari. Gunakan hanya informasi dari materi berikut:\n\n"
        f"{full_text}"
    )
    summary = await generate_with_gemini(
        summary_prompt,
        system_instruction="Kamu adalah asisten belajar AI yang meringkas materi akademik secara akurat dalam bahasa Indonesia.",
    )

    return {
        "filename": filename,
        "total_pages": len(pages),
        "summary": summary,
    }


@app.post("/chat")
async def chat_with_pdf(payload: ChatRequest) -> dict[str, Any]:
    """Menjawab pertanyaan pengguna secara akurat hanya berdasarkan isi PDF beserta referensi halaman."""
    doc = require_uploaded_pdf()
    question = payload.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Pertanyaan tidak boleh kosong.")

    system_instruction = (
        "Kamu adalah asisten belajar AI. Jawab pertanyaan pengguna HANYA berdasarkan isi teks PDF yang diberikan. "
        "Sertakan nomor halaman referensi pada jawabanmu (misalnya: (Halaman 2) atau (Halaman 1, 3)). "
        "Jika informasi untuk menjawab pertanyaan tidak ditemukan di dalam teks PDF, katakan dengan jujur bahwa "
        "informasi tersebut tidak tersedia di dalam dokumen yang diunggah, dan jangan mengarang jawaban. "
        "Gunakan bahasa Indonesia yang jelas dan ringkas."
    )
    prompt = (
        f"Berikut adalah isi dokumen PDF ({doc['filename']}):\n\n"
        f"{doc['full_text']}\n\n"
        f"Pertanyaan pengguna: {question}"
    )

    answer = await generate_with_gemini(prompt, system_instruction=system_instruction)

    return {
        "filename": doc["filename"],
        "question": question,
        "answer": answer,
    }


@app.post("/generate-quiz", response_model=QuizResponse)
async def generate_quiz() -> QuizResponse:
    """Menghasilkan tepat 5 soal pilihan ganda terstruktur berdasarkan materi PDF yang diunggah."""
    doc = require_uploaded_pdf()

    system_instruction = (
        "Kamu adalah pembuat soal ujian otomatis. Buat soal pilihan ganda HANYA berdasarkan materi PDF yang diberikan. "
        "Gunakan bahasa Indonesia yang baik dan jelas."
    )
    prompt = (
        "Berdasarkan materi PDF berikut, buatlah tepat 5 soal pilihan ganda. "
        "Setiap soal wajib memiliki:\n"
        "- question: pertanyaan yang jelas\n"
        "- options: array berisi tepat 4 pilihan jawaban\n"
        "- answer: jawaban yang paling tepat (sama persis dengan salah satu teks di options)\n"
        "- explanation: penjelasan singkat beserta referensi halaman jika relevan\n\n"
        f"Materi PDF ({doc['filename']}):\n\n{doc['full_text']}"
    )

    raw_json = await generate_with_gemini(
        prompt,
        system_instruction=system_instruction,
        response_schema=QuizResponse,
    )

    try:
        quiz = QuizResponse.model_validate_json(raw_json)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Format JSON kuis dari Gemini tidak sesuai skema: {exc}",
        ) from exc

    return quiz
