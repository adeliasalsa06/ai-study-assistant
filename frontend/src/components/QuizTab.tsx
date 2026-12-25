"use client";

import {
  AlertCircle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  Loader2,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { QuizQuestion } from "@/types/study";

interface QuizTabProps {
  hasDocument: boolean;
  questions: QuizQuestion[];
  selectedAnswers: Record<number, string>;
  isGenerating: boolean;
  isSubmitted: boolean;
  quizError: string | null;
  onGenerateQuiz: () => Promise<void>;
  onSelectAnswer: (questionIndex: number, option: string) => void;
  onCheckScore: () => void;
  onResetQuiz: () => void;
}

export function QuizTab({
  hasDocument,
  questions,
  selectedAnswers,
  isGenerating,
  isSubmitted,
  quizError,
  onGenerateQuiz,
  onSelectAnswer,
  onCheckScore,
  onResetQuiz,
}: QuizTabProps) {
  if (!hasDocument) {
    return (
      <div className="flex flex-col items-center justify-center border-2 border-black bg-white px-6 py-16 text-center shadow-[6px_6px_0px_0px_#000]">
        <div className="flex h-14 w-14 items-center justify-center border-2 border-black bg-[#FF90E8] text-black shadow-[4px_4px_0px_0px_#000]">
          <HelpCircle className="h-7 w-7" />
        </div>
        <h3 className="mt-5 text-lg font-extrabold uppercase tracking-tight text-black">
          Belum Ada Materi untuk Kuis
        </h3>
        <p className="mt-2 max-w-md text-sm font-medium text-neutral-700">
          Unggah file PDF terlebih dahulu agar AI dapat membuat 5 soal pilihan
          ganda otomatis sesuai isi dokumen.
        </p>
      </div>
    );
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = questions.length;
  const correctCount = questions.reduce((acc, q, index) => {
    return selectedAnswers[index] === q.answer ? acc + 1 : acc;
  }, 0);
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Aksi Kuis */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-black bg-white px-5 py-4 shadow-[6px_6px_0px_0px_#000]">
        <div>
          <h2 className="text-base font-extrabold uppercase tracking-wide text-black">
            Kuis Pilihan Ganda Otomatis
          </h2>
          <p className="text-xs font-semibold text-neutral-700">
            Uji pemahamanmu dengan 5 soal yang dihasilkan langsung dari materi PDF.
          </p>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void onGenerateQuiz()}
          className="inline-flex items-center gap-2 border-2 border-black bg-[#FFDE59] px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-black shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-[#FCD34D] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-wait disabled:bg-neutral-200 disabled:shadow-none"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Membuat 5 Soal...</span>
            </>
          ) : questions.length > 0 ? (
            <>
              <RefreshCw className="h-4 w-4" />
              <span>Buat Ulang Kuis</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Buat Kuis Sekarang</span>
            </>
          )}
        </button>
      </div>

      {quizError && (
        <div className="flex items-start gap-2.5 border-2 border-black bg-[#FF6B6B] px-4 py-3 text-sm font-bold text-black shadow-[4px_4px_0px_0px_#000]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-black" />
          <span>{quizError}</span>
        </div>
      )}

      {isGenerating && (
        <div className="flex flex-col items-center justify-center border-2 border-black bg-[#7DF9FF] px-6 py-16 text-center shadow-[6px_6px_0px_0px_#000]">
          <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000]">
            <Loader2 className="h-6 w-6 animate-spin text-black" />
          </div>
          <p className="mt-4 text-base font-extrabold uppercase tracking-wide text-black">
            Sedang Menyusun 5 Soal Pilihan Ganda...
          </p>
          <p className="mt-1 text-xs font-bold text-black/80">
            Mohon tunggu sebentar, AI sedang menyiapkan soal beserta pembahasannya.
          </p>
        </div>
      )}

      {!isGenerating && questions.length === 0 && (
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-black bg-[#F4F4F0] px-6 py-14 text-center shadow-[4px_4px_0px_0px_#000]">
          <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-[#FFDE59] shadow-[3px_3px_0px_0px_#000]">
            <ClipboardCheck className="h-6 w-6 text-black" />
          </div>
          <p className="mt-4 text-sm font-extrabold uppercase tracking-wide text-black">
            Siap Menguji Pemahamanmu?
          </p>
          <p className="mt-1 max-w-md text-xs font-semibold text-neutral-700">
            Klik tombol &ldquo;Buat Kuis Sekarang&rdquo; di atas untuk membuat 5
            soal latihan dari dokumen PDF yang sedang aktif.
          </p>
        </div>
      )}

      {/* Banner Skor Setelah Submit */}
      {!isGenerating && isSubmitted && totalQuestions > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-4 border-black px-6 py-5 shadow-[6px_6px_0px_0px_#000] ${
            scorePercent >= 80
              ? "bg-[#A3E635]"
              : scorePercent >= 60
                ? "bg-[#FFDE59]"
                : "bg-[#FF90E8]"
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000]">
              <Award className="h-6 w-6 text-black" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-black">
                Hasil Evaluasi Kuis
              </p>
              <p className="text-xl font-black text-black">
                Skor Kamu: {correctCount} / {totalQuestions} ({scorePercent}%)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetQuiz}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-black shadow-[3px_3px_0px_0px_#000] transition-all hover:bg-[#F4F4F0] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Ulangi Jawaban
          </button>
        </div>
      )}

      {/* Daftar Kartu Soal */}
      {!isGenerating && questions.length > 0 && (
        <div className="space-y-5">
          {questions.map((item, qIndex) => {
            const selected = selectedAnswers[qIndex];
            const isCorrect = selected === item.answer;

            return (
              <article
                key={qIndex}
                className="border-2 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000] sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-black bg-[#FFDE59] text-xs font-black text-black shadow-[2px_2px_0px_0px_#000]">
                      {qIndex + 1}
                    </span>
                    <h3 className="text-sm font-extrabold leading-relaxed text-black sm:text-base">
                      {item.question}
                    </h3>
                  </div>

                  {isSubmitted && (
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 border-2 border-black px-2.5 py-1 text-xs font-extrabold uppercase shadow-[2px_2px_0px_0px_#000] ${
                        isCorrect ? "bg-[#A3E635] text-black" : "bg-[#FF6B6B] text-black"
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Benar
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          Kurang Tepat
                        </>
                      )}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  {item.options.map((option, optIndex) => {
                    const isSelected = selected === option;
                    const isAnswerOption = option === item.answer;

                    let optionStyle =
                      "border-black bg-[#FFFDF7] text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#FFDE59]/40 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none";

                    if (isSubmitted) {
                      if (isAnswerOption) {
                        optionStyle =
                          "border-black bg-[#A3E635] text-black font-extrabold shadow-[3px_3px_0px_0px_#000]";
                      } else if (isSelected && !isAnswerOption) {
                        optionStyle =
                          "border-black bg-[#FF6B6B] text-black font-bold shadow-[3px_3px_0px_0px_#000]";
                      } else {
                        optionStyle =
                          "border-black bg-[#F4F4F0] text-neutral-600";
                      }
                    } else if (isSelected) {
                      optionStyle =
                        "border-black bg-[#60A5FA] text-black font-extrabold translate-x-[1px] translate-y-[1px] shadow-[2px_2px_0px_0px_#000]";
                    }

                    return (
                      <button
                        key={optIndex}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => onSelectAnswer(qIndex, option)}
                        className={`flex w-full items-center justify-between gap-3 border-2 px-4 py-3 text-left text-sm font-semibold transition-all ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {isSubmitted && isAnswerOption && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-black" />
                        )}
                        {isSubmitted && isSelected && !isAnswerOption && (
                          <XCircle className="h-4 w-4 shrink-0 text-black" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-4 border-2 border-black bg-[#FFDE59]/35 px-4 py-3 text-xs font-medium leading-relaxed text-black shadow-[3px_3px_0px_0px_#000] sm:text-sm">
                    <span className="font-extrabold uppercase">Pembahasan: </span>
                    {item.explanation}
                  </div>
                )}
              </article>
            );
          })}

          {!isSubmitted && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-black bg-white px-5 py-4 shadow-[6px_6px_0px_0px_#000]">
              <p className="text-sm font-bold text-black">
                Terjawab{" "}
                <span className="inline-block border-2 border-black bg-[#FFDE59] px-2 py-0.5 font-black">
                  {answeredCount}
                </span>{" "}
                dari {totalQuestions} soal
              </p>

              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={onCheckScore}
                className="inline-flex items-center gap-2 border-2 border-black bg-[#A3E635] px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-black shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-[#84CC16] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
              >
                <ClipboardCheck className="h-4 w-4" />
                Cek Skor & Lihat Pembahasan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
