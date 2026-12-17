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
    <section aria-label="Unggah PDF Materi" className="space-y-3">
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
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all duration-200 ${
          isUploading
            ? "cursor-wait border-indigo-300 bg-indigo-50/60"
            : isDragging
              ? "scale-[1.01] border-indigo-500 bg-indigo-50/80 shadow-md shadow-indigo-100"
              : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/80"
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
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <div>
              <p className="text-sm font-semibold text-indigo-900">
                Sedang mengunggah & meringkas materi PDF...
              </p>
              <p className="mt-1 text-xs text-indigo-700/80">
                AI sedang mengekstrak teks tiap halaman dan menyusun poin ringkasan.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                isDragging
                  ? "bg-indigo-600 text-white"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 sm:text-base">
                Seret & lepas file PDF di sini, atau{" "}
                <span className="text-indigo-600 underline decoration-indigo-300 underline-offset-4">
                  pilih dari perangkat
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Mendukung dokumen materi kuliah, modul, atau e-book berformat .pdf
              </p>
            </div>
          </div>
        )}
      </div>

      {uploadedFile && !isUploading && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">Dokumen aktif:</span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-800 shadow-sm ring-1 ring-emerald-200">
              <FileText className="h-3.5 w-3.5 text-indigo-600" />
              {uploadedFile.filename}
            </span>
          </div>
          <span className="text-xs font-medium text-emerald-700">
            {uploadedFile.totalPages} halaman terekstrak
          </span>
        </div>
      )}

      {displayError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{displayError}</span>
        </div>
      )}
    </section>
  );
}
