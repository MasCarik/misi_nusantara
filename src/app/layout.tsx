import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Misi Nusantara | Akademi Petualang",
  metadataBase: new URL("https://misinusantara.vercel.app"),
  applicationName: "Misi Nusantara",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Misi Nusantara | Akademi Petualang",
    title: "Misi Nusantara | Akademi Petualang",
    description:
      "Jelajahi ilmu dan budaya Indonesia lewat misi seru untuk kelas 4–9.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Misi Nusantara | Akademi Petualang",
    description:
      "Jelajahi ilmu dan budaya Indonesia lewat misi seru untuk kelas 4–9.",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
  description:
    "Platform educational adventure game untuk siswa SD kelas 4–6 dan SMP kelas 7–9. Jelajahi pengetahuan, selesaikan misi, dan jadilah petualang hebat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${bricolageGrotesque.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
