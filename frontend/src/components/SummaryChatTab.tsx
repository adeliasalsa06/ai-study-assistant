"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Bot,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { MarkdownContent } from "@/components/MarkdownContent";
import type { ChatMessage } from "@/types/study";

interface SummaryChatTabProps {
  hasDocument: boolean;
  summary: string;
  messages: ChatMessage[];
  isSendingChat: boolean;
  chatError: string | null;
  onSendQuestion: (question: string) => Promise<void>;
}

const SUGGESTED_QUESTIONS = [
  "Apa konsep utama yang dibahas dalam materi ini?",
  "Berikan contoh penerapan dari poin penting dokumen.",
  "Bagian mana yang paling penting untuk dipelajari sebelum ujian?",
];

export function SummaryChatTab({
  hasDocument,
  summary,
  messages,
  isSendingChat,
  chatError,
  onSendQuestion,
}: SummaryChatTabProps) {
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSendingChat]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSendingChat || !hasDocument) return;

    setInput("");
    await onSendQuestion(trimmed);
  };

  if (!hasDocument) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <BookOpen className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          Belum Ada Materi PDF yang Diunggah
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-slate-500">
          Unggah file PDF pada area di atas untuk melihat ringkasan materi otomatis
          dan mulai berdiskusi dengan AI Tutor.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Kolom Ringkasan Materi */}
      <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-sm lg:col-span-5">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Ringkasan Materi
              </h2>
              <p className="text-xs text-slate-500">
                Poin-poin inti hasil ekstraksi PDF
              </p>
            </div>
          </div>
        </div>

        <div className="custom-scrollbar max-h-[540px] flex-1 overflow-y-auto px-5 py-4">
          <MarkdownContent content={summary} />
        </div>
      </div>

      {/* Kolom Chat Interaktif */}
      <div className="flex h-[600px] flex-col rounded-2xl border border-slate-200/90 bg-white shadow-sm lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Tanya Jawab Materi (AI Tutor)
              </h2>
              <p className="text-xs text-slate-500">
                Jawaban akurat berdasarkan isi PDF beserta referensi halaman
              </p>
            </div>
          </div>
        </div>

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-slate-50/50 px-5 py-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                <Bot className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Tanyakan apa saja tentang isi dokumen
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                AI hanya menjawab berdasarkan teks PDF dan menyertakan nomor halaman referensi.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isSendingChat}
                    onClick={() => void onSendQuestion(suggestion)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    isUser ? "flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? "bg-indigo-600 text-white"
                        : "bg-white text-violet-600 shadow-sm ring-1 ring-slate-200"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                      isUser
                        ? "rounded-tr-sm bg-indigo-600 text-white"
                        : "rounded-tl-sm border border-slate-200/80 bg-white text-slate-700"
                    }`}
                  >
                    {isUser ? (
                      <p className="leading-relaxed">{message.content}</p>
                    ) : (
                      <MarkdownContent content={message.content} />
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isSendingChat && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-violet-600 shadow-sm ring-1 ring-slate-200">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span>Mencari jawaban di dalam dokumen...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {chatError && (
          <div className="border-t border-rose-100 bg-rose-50 px-5 py-2 text-xs text-rose-700">
            {chatError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-100 bg-white px-4 py-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik pertanyaan seputar materi PDF..."
            disabled={isSendingChat}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSendingChat}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
}
