"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
} from "lucide-react";

interface PdfUploaderProps {
  isUploading: boolean;
  uploadedFile: { filename: string; totalPages: number } | null;
  error: string | null;
  onUpload: (file: File) => Promise<void>;
}

export function PdfUploader({
  isUploading,
  uploadedFile,
  error,
  onUpload,
}: PdfUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSelectedFile = async (file: File | undefined) => {
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setLocalError("Format tidak didukung. Harap pilih file berformat PDF.");
      return;
    }

    setLocalError(null);
    await onUpload(file);
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isUploading) return;

    const file = event.dataTransfer.files?.[0];
    await handleSelectedFile(file);
  };

  const displayError = localError || error;

  return (
    <section aria-label="Unggah PDF Materi" className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !isUploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isUploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-none border-4 border-black px-6 py-8 text-center transition-all duration-150 ${
          isUploading
            ? "cursor-wait bg-[#7DF9FF] shadow-[6px_6px_0px_0px_#000]"
            : isDragging
              ? "translate-x-[2px] translate-y-[2px] bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
              : "bg-white shadow-[6px_6px_0px_0px_#000] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:bg-[#F4F4F0] hover:shadow-[8px_8px_0px_0px_#000]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          disabled={isUploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            void handleSelectedFile(file);
            e.target.value = "";
          }}
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="flex h-14 w-14 items-center justify-center border-2 border-black bg-[#FFDE59] text-black shadow-[4px_4px_0px_0px_#000]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <div>
              <p className="text-base font-extrabold uppercase tracking-tight text-black">
                Sedang Mengunggah & Meringkas Materi PDF...
              </p>
              <p className="mt-1 text-xs font-bold text-black/80">
                AI sedang mengekstrak teks tiap halaman dan menyusun poin ringkasan.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div
              className={`flex h-14 w-14 items-center justify-center border-2 border-black shadow-[4px_4px_0px_0px_#000] transition-colors ${
                isDragging
                  ? "bg-black text-[#FFDE59]"
                  : "bg-[#FFDE59] text-black"
              }`}
            >
              <UploadCloud className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-black sm:text-base">
                SERET & LEPAS FILE PDF DI SINI, ATAU{" "}
                <span className="inline-block border-2 border-black bg-[#60A5FA] px-2 py-0.5 text-black shadow-[2px_2px_0px_0px_#000]">
                  PILIH FILE
                </span>
              </p>
              <p className="mt-2 text-xs font-bold text-neutral-700">
                Mendukung dokumen materi kuliah, modul, atau e-book berformat .pdf
              </p>
            </div>
          </div>
        )}
      </div>

      {uploadedFile && !isUploading && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-black bg-[#A3E635] px-4 py-3 text-sm font-bold text-black shadow-[4px_4px_0px_0px_#000]">
          <div className="flex flex-wrap items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-black" />
            <span className="font-extrabold uppercase tracking-wide">
              Dokumen Aktif:
            </span>
            <span className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-2.5 py-0.5 text-xs font-extrabold text-black shadow-[2px_2px_0px_0px_#000]">
              <FileText className="h-3.5 w-3.5 text-black" />
              {uploadedFile.filename}
            </span>
          </div>
          <span className="border-2 border-black bg-[#FFDE59] px-2.5 py-0.5 text-xs font-extrabold text-black">
            {uploadedFile.totalPages} HALAMAN TEREKSTRAK
          </span>
        </div>
      )}

      {displayError && (
        <div className="flex items-start gap-2.5 border-2 border-black bg-[#FF6B6B] px-4 py-3 text-sm font-bold text-black shadow-[4px_4px_0px_0px_#000]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-black" />
          <span>{displayError}</span>
        </div>
      )}
    </section>
  );
}
