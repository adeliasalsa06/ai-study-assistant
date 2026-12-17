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
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <HelpCircle className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          Belum Ada Materi untuk Kuis
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-slate-500">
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Kuis Pilihan Ganda Otomatis
          </h2>
          <p className="text-xs text-slate-500">
            Uji pemahamanmu dengan 5 soal yang dihasilkan langsung dari materi PDF.
          </p>
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void onGenerateQuiz()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:bg-indigo-400"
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
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{quizError}</span>
        </div>
      )}

      {isGenerating && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            Sedang menyusun 5 soal pilihan ganda...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Mohon tunggu sebentar, AI sedang menyiapkan soal beserta pembahasannya.
          </p>
        </div>
      )}

      {!isGenerating && questions.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-14 text-center">
          <ClipboardCheck className="h-10 w-10 text-indigo-400" />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            Siap menguji pemahamanmu?
          </p>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Klik tombol &ldquo;Buat Kuis Sekarang&rdquo; di atas untuk membuat 5
            soal latihan dari dokumen PDF yang sedang aktif.
          </p>
        </div>
      )}

      {/* Banner Skor Setelah Submit */}
      {!isGenerating && isSubmitted && totalQuestions > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-6 py-5 shadow-sm ${
            scorePercent >= 80
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : scorePercent >= 60
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-rose-200 bg-rose-50 text-rose-950"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Award
                className={`h-6 w-6 ${
                  scorePercent >= 80
                    ? "text-emerald-600"
                    : scorePercent >= 60
                      ? "text-amber-600"
                      : "text-rose-600"
                }`}
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider opacity-75">
                Hasil Evaluasi Kuis
              </p>
              <p className="text-xl font-bold">
                Skor Kamu: {correctCount} / {totalQuestions} ({scorePercent}%)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetQuiz}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Ulangi Jawaban
          </button>
        </div>
      )}

      {/* Daftar Kartu Soal */}
      {!isGenerating && questions.length > 0 && (
        <div className="space-y-4">
          {questions.map((item, qIndex) => {
            const selected = selectedAnswers[qIndex];
            const isCorrect = selected === item.answer;

            return (
              <article
                key={qIndex}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                      {qIndex + 1}
                    </span>
                    <h3 className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
                      {item.question}
                    </h3>
                  </div>

                  {isSubmitted && (
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isCorrect
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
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

                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  {item.options.map((option, optIndex) => {
                    const isSelected = selected === option;
                    const isAnswerOption = option === item.answer;

                    let optionStyle =
                      "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50";

                    if (isSubmitted) {
                      if (isAnswerOption) {
                        optionStyle =
                          "border-emerald-400 bg-emerald-50 text-emerald-900 font-medium";
                      } else if (isSelected && !isAnswerOption) {
                        optionStyle =
                          "border-rose-400 bg-rose-50 text-rose-900";
                      } else {
                        optionStyle =
                          "border-slate-200 bg-slate-50/40 text-slate-500";
                      }
                    } else if (isSelected) {
                      optionStyle =
                        "border-indigo-500 bg-indigo-50 text-indigo-900 font-medium ring-2 ring-indigo-100";
                    }

                    return (
                      <button
                        key={optIndex}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => onSelectAnswer(qIndex, option)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {isSubmitted && isAnswerOption && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {isSubmitted && isSelected && !isAnswerOption && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    <span className="font-semibold text-indigo-900">
                      Pembahasan:{" "}
                    </span>
                    {item.explanation}
                  </div>
                )}
              </article>
            );
          })}

          {!isSubmitted && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-sm text-slate-600">
                Terjawab{" "}
                <span className="font-bold text-slate-900">
                  {answeredCount}
                </span>{" "}
                dari {totalQuestions} soal
              </p>

              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={onCheckScore}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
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
