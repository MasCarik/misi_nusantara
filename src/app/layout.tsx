import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

/**
 * Plus Jakarta Sans — dirancang di Jakarta, sehingga identitas tipografinya
 * selaras dengan produk ini: huruf geometris yang ramah, dengan angka yang
 * jelas terbaca. Di-host sendiri oleh Next.js pada saat build, jadi tidak ada
 * permintaan ke Google saat pengguna membuka halaman.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "Misi Nusantara | Akademi Petualang",
    template: "%s | Misi Nusantara",
  },
  description:
    "Jelajahi pengetahuan, selesaikan misi, dan jadilah petualang hebat bersama Misi Nusantara.",
  applicationName: "Misi Nusantara",
};

export const viewport = {
  themeColor: "#173d35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
