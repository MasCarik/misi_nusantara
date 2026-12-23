
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Misi Nusantara | Akademi Petualang",
  description:
    "Jelajahi pengetahuan, selesaikan misi, dan jadilah petualang hebat bersama Misi Nusantara.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
