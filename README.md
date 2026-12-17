# AI Study Assistant & Quiz Generator

Aplikasi web **full-stack** berbasis AI yang dirancang untuk membantu pelajar, mahasiswa, dan pembelajar mandiri memahami materi PDF dengan lebih cepat melalui ringkasan otomatis, tanya jawab kontekstual (*context-aware*), serta pembuatan kuis pilihan ganda interaktif secara instan.

---

## Fitur Utama

- **PDF Summarizer**
  - Unggah dokumen materi belajar (`.pdf`) melalui area *Drag & Drop* yang responsif.
  - Ekstraksi teks per halaman menggunakan `pypdf` dan pembuatan ringkasan poin-poin terstruktur dalam bahasa Indonesia secara otomatis.
- **Context-Aware AI Tutor**
  - Antarmuka chat interaktif untuk menanyakan konsep sulit dari dokumen yang diunggah.
  - Jawaban dibatasi hanya pada konteks isi PDF disertai sitasi nomor halaman (misalnya `(Halaman 2)`), serta jujur menginformasikan jika jawaban tidak tersedia dalam dokumen.
- **Auto Quiz Generator**
  - Menghasilkan **5 soal pilihan ganda** dalam format JSON terstruktur (`question`, `options`, `answer`, `explanation`) menggunakan *structured output* Gemini API.
  - Kartu kuis interaktif dengan pilihan jawaban, kalkulasi skor otomatis, penanda jawaban benar/salah, dan pembahasan per soal.
- **Resilient AI Call (Retry & Model Fallback)**
  - Memprioritaskan model `gemini-3.5-flash-lite` dengan mekanisme retry otomatis (jeda 2 detik) saat terjadi `503` (*high demand*) dan fallback ke model aktif cadangan (`gemini-3.1-flash-lite`, `gemini-3.5-flash`, `gemini-3.6-flash`).

---

## Arsitektur & Tech Stack

```text
Next.js Frontend (:3000)  ──HTTP/JSON──▶  FastAPI Backend (:8000)  ──SDK──▶  Google Gemini API
 (App Router + Tailwind)                   (pypdf + Retry/Fallback)          (Structured Output)
```

| Lapisan | Teknologi |
| --- | --- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons |
| **Backend** | Python 3.14, FastAPI, Uvicorn, Pydantic, `pypdf`, `python-dotenv`, `python-multipart` |
| **AI / LLM** | Google Gemini API via `google-genai` SDK (`gemini-3.5-flash-lite` & model cadangan aktif) |

---

## Endpoint API Backend

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/` | *Health-check* status API (`{"status": "API AI Study Assistant aktif"}`). |
| `POST` | `/upload` | Menerima file PDF (`multipart/form-data`), mengekstrak teks per halaman, menyimpan di memori sementara, dan mengembalikan ringkasan poin-poin. |
| `POST` | `/chat` | Menerima JSON `{"question": "..."}` dan mengembalikan jawaban berbasis isi PDF beserta nomor halaman referensi. |
| `POST` | `/generate-quiz` | Menghasilkan 5 soal pilihan ganda terstruktur beserta kunci jawaban dan pembahasan. |

---

## Cara Instalasi & Menjalankan Proyek

### Prasyarat
- **Python 3.10+**
- **Node.js 20+ (LTS)** dan `npm`
- **Google Gemini API Key**

### 1. Clone Repositori
```bash
git clone https://github.com/adeliasalsa06/ai-study-assistant.git
cd ai-study-assistant
```

### 2. Setup & Jalankan Backend (Port `8000`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
Buka `backend/.env` dan masukkan API key Anda:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
```
Jalankan server FastAPI dari root proyek:
```powershell
cd ..
backend\.venv\Scripts\uvicorn.exe backend.main:app --port 8000 --reload
```
Dokumentasi interaktif Swagger tersedia di `http://127.0.0.1:8000/docs`.

### 3. Setup & Jalankan Frontend (Port `3000`)
Buka terminal baru:
```powershell
cd frontend
npm install
npm run dev
```
Akses aplikasi web melalui browser di `http://localhost:3000`.

---

## Struktur Folder Proyek

```text
ai-study-assistant/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tailwind.config.ts
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── globals.css
        │   ├── layout.tsx
        │   └── page.tsx
        ├── components/
        │   ├── MarkdownContent.tsx
        │   ├── PdfUploader.tsx
        │   ├── QuizTab.tsx
        │   └── SummaryChatTab.tsx
        ├── lib/
        │   └── api.ts
        └── types/
            └── study.ts
```
