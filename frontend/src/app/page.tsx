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
    <div className="min-h-screen bg-[#FFFDF7] text-black">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b-4 border-black bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center border-2 border-black bg-[#FFDE59] text-black shadow-[3px_3px_0px_0px_#000]">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-black uppercase tracking-tight text-black sm:text-lg">
                AI Study Assistant & Quiz Generator
              </h1>
              <p className="hidden text-xs font-bold text-neutral-700 sm:block">
                Ringkasan otomatis, tanya jawab kontekstual, dan latihan kuis dari PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 border-2 border-black px-3 py-1 text-xs font-extrabold uppercase tracking-wide shadow-[3px_3px_0px_0px_#000] ${
                hasDocument
                  ? "bg-[#A3E635] text-black"
                  : "bg-[#F4F4F0] text-black"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 border border-black ${
                  hasDocument ? "bg-black" : "bg-[#FF90E8]"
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
            className="inline-flex w-full gap-3 sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "summary-chat"}
              onClick={() => setActiveTab("summary-chat")}
              className={`flex flex-1 items-center justify-center gap-2 border-2 border-black px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide shadow-[4px_4px_0px_0px_#000] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none sm:flex-initial ${
                activeTab === "summary-chat"
                  ? "bg-[#FFDE59] text-black"
                  : "bg-white text-black hover:bg-[#F4F4F0]"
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
              className={`flex flex-1 items-center justify-center gap-2 border-2 border-black px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide shadow-[4px_4px_0px_0px_#000] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none sm:flex-initial ${
                activeTab === "quiz"
                  ? "bg-[#60A5FA] text-black"
                  : "bg-white text-black hover:bg-[#F4F4F0]"
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>Kuis Otomatis</span>
            </button>
          </div>

          {hasDocument && (
            <div className="hidden items-center gap-1.5 border-2 border-black bg-[#F4F4F0] px-3 py-1.5 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000] md:flex">
              <BookOpen className="h-3.5 w-3.5 text-black" />
              <span>Backend: {API_BASE_URL}</span>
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
