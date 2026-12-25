import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "AI Study Assistant & Quiz Generator",
  description:
    "Asisten belajar AI untuk ringkasan PDF otomatis, tanya jawab interaktif, dan generator kuis pilihan ganda.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#FFFDF7] font-sans text-black">
        {children}
      </body>
    </html>
  );
}
