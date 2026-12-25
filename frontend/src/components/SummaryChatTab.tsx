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
      <div className="flex flex-col items-center justify-center border-2 border-black bg-white px-6 py-16 text-center shadow-[6px_6px_0px_0px_#000]">
        <div className="flex h-14 w-14 items-center justify-center border-2 border-black bg-[#FFDE59] text-black shadow-[4px_4px_0px_0px_#000]">
          <BookOpen className="h-7 w-7" />
        </div>
        <h3 className="mt-5 text-lg font-extrabold uppercase tracking-tight text-black">
          Belum Ada Materi PDF yang Diunggah
        </h3>
        <p className="mt-2 max-w-md text-sm font-medium text-neutral-700">
          Unggah file PDF pada area di atas untuk melihat ringkasan materi otomatis
          dan mulai berdiskusi dengan AI Tutor.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Kolom Ringkasan Materi */}
      <div className="flex flex-col border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] lg:col-span-5">
        <div className="flex items-center justify-between border-b-2 border-black bg-[#FFDE59] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-black">
                Ringkasan Materi
              </h2>
              <p className="text-xs font-bold text-black/80">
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
      <div className="flex h-[600px] flex-col border-2 border-black bg-white shadow-[6px_6px_0px_0px_#000] lg:col-span-7">
        <div className="flex items-center justify-between border-b-2 border-black bg-[#60A5FA] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border-2 border-black bg-white text-black shadow-[2px_2px_0px_0px_#000]">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-black">
                Tanya Jawab Materi (AI Tutor)
              </h2>
              <p className="text-xs font-bold text-black/85">
                Jawaban akurat berdasarkan isi PDF beserta referensi halaman
              </p>
            </div>
          </div>
        </div>

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto bg-[#F4F4F0] px-5 py-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-[#FF90E8] text-black shadow-[3px_3px_0px_0px_#000]">
                <Bot className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-extrabold uppercase tracking-wide text-black">
                Tanyakan Apa Saja Tentang Isi Dokumen
              </p>
              <p className="mt-1 max-w-sm text-xs font-semibold text-neutral-700">
                AI hanya menjawab berdasarkan teks PDF dan menyertakan nomor halaman referensi.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                {SUGGESTED_QUESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isSendingChat}
                    onClick={() => void onSendQuestion(suggestion)}
                    className="border-2 border-black bg-white px-3 py-1.5 text-xs font-bold text-black shadow-[3px_3px_0px_0px_#000] transition-all hover:bg-[#FFDE59] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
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
                    className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black shadow-[2px_2px_0px_0px_#000] ${
                      isUser
                        ? "bg-[#FFDE59] text-black"
                        : "bg-[#FF90E8] text-black"
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={`max-w-[82%] border-2 border-black px-4 py-3 text-sm shadow-[4px_4px_0px_0px_#000] ${
                      isUser
                        ? "bg-[#FFDE59] font-bold text-black"
                        : "bg-white text-black"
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black bg-[#FF90E8] text-black shadow-[2px_2px_0px_0px_#000]">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 border-2 border-black bg-white px-4 py-3 text-sm font-bold text-black shadow-[4px_4px_0px_0px_#000]">
                <Loader2 className="h-4 w-4 animate-spin text-black" />
                <span>Mencari jawaban di dalam dokumen...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {chatError && (
          <div className="border-t-2 border-black bg-[#FF6B6B] px-5 py-2.5 text-xs font-bold text-black">
            {chatError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t-2 border-black bg-white px-4 py-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik pertanyaan seputar materi PDF..."
            disabled={isSendingChat}
            className="flex-1 border-2 border-black bg-[#FFFDF7] px-4 py-2.5 text-sm font-semibold text-black shadow-[3px_3px_0px_0px_#000] placeholder:font-medium placeholder:text-neutral-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSendingChat}
            className="inline-flex items-center gap-1.5 border-2 border-black bg-[#A3E635] px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-black shadow-[4px_4px_0px_0px_#000] transition-all hover:bg-[#84CC16] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </form>
      </div>
    </div>
  );
}
