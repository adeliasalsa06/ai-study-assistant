"use client";

import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  HelpCircle,
  MessageSquareText,
} from "lucide-react";
import { PdfUploader } from "@/components/PdfUploader";
import { QuizTab } from "@/components/QuizTab";
import { SummaryChatTab } from "@/components/SummaryChatTab";
import { API_BASE_URL, askQuestion, generateQuiz, uploadPdf } from "@/lib/api";
import type { ChatMessage, QuizQuestion } from "@/types/study";

type ActiveTab = "summary-chat" | "quiz";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("summary-chat");

  // State dokumen & upload
  const [uploadedFile, setUploadedFile] = useState<{
    filename: string;
    totalPages: number;
  } | null>(null);
  const [summary, setSummary] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // State chat
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // State kuis
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, string>
  >({});
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const result = await uploadPdf(file);
      setUploadedFile({
        filename: result.filename,
        totalPages: result.total_pages,
      });
      setSummary(result.summary);
      // Reset riwayat chat & kuis untuk dokumen baru.
      setMessages([]);
      setChatError(null);
      setQuizQuestions([]);
      setSelectedAnswers({});
      setIsQuizSubmitted(false);
      setQuizError(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah file PDF."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendQuestion = async (question: string) => {
    const userMessage: ChatMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      content: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsSendingChat(true);
    setChatError(null);

    try {
      const response = await askQuestion(question);
      const assistantMessage: ChatMessage = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: response.answer,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses pertanyaan."
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setQuizError(null);
    setSelectedAnswers({});
    setIsQuizSubmitted(false);

    try {
      const result = await generateQuiz();
      setQuizQuestions(result.questions);
    } catch (err) {
      setQuizError(
        err instanceof Error ? err.message : "Gagal membuat soal kuis."
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectAnswer = (questionIndex: number, option: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: option,
    }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
  };

  const hasDocument = Boolean(uploadedFile && summary);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50 to-indigo-50/40">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-200">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                AI Study Assistant & Quiz Generator
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Ringkasan otomatis, tanya jawab kontekstual, dan latihan kuis dari PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                hasDocument
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasDocument ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {hasDocument ? "PDF Siap Dipelajari" : "Menunggu PDF"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <PdfUploader
          isUploading={isUploading}
          uploadedFile={uploadedFile}
          error={uploadError}
          onUpload={handleUpload}
        />

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Fitur Belajar"
            className="inline-flex w-full rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "summary-chat"}
              onClick={() => setActiveTab("summary-chat")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:flex-initial ${
                activeTab === "summary-chat"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <MessageSquareText className="h-4 w-4" />
              <span>Ringkasan & Tanya Jawab</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "quiz"}
              onClick={() => setActiveTab("quiz")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:flex-initial ${
                activeTab === "quiz"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>Kuis Otomatis</span>
            </button>
          </div>

          {hasDocument && (
            <div className="hidden items-center gap-1.5 text-xs text-slate-500 md:flex">
              <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
              <span>Terhubung ke backend {API_BASE_URL}</span>
            </div>
          )}
        </div>

        {/* Active Tab Content */}
        {activeTab === "summary-chat" ? (
          <SummaryChatTab
            hasDocument={hasDocument}
            summary={summary}
            messages={messages}
            isSendingChat={isSendingChat}
            chatError={chatError}
            onSendQuestion={handleSendQuestion}
          />
        ) : (
          <QuizTab
            hasDocument={hasDocument}
            questions={quizQuestions}
            selectedAnswers={selectedAnswers}
            isGenerating={isGeneratingQuiz}
            isSubmitted={isQuizSubmitted}
            quizError={quizError}
            onGenerateQuiz={handleGenerateQuiz}
            onSelectAnswer={handleSelectAnswer}
            onCheckScore={() => setIsQuizSubmitted(true)}
            onResetQuiz={handleResetQuiz}
          />
        )}
      </main>
    </div>
  );
}
