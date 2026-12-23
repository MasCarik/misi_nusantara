import type { SVGProps } from "react";

/**
 * SISTEM IKON MISI NUSANTARA
 * ============================================================
 * Ikon orisinal, bukan emoji. Emoji membuat antarmuka terlihat cepat dan
 * gratis — dan memang terlihat seperti itu. Sistem ini menggantinya dengan
 * bahasa visual yang konsisten.
 *
 * ATURAN DESAIN (dipatuhi seluruh ikon di berkas ini):
 * - Kanvas 24×24. Seluruh bentuk duduk di dalamnya.
 * - Ketebalan garis 1,75 dengan ujung dan sambungan membulat.
 * - `currentColor` untuk garis utama, sehingga ikon mewarisi warna teks.
 * - Aksen opsional memakai `currentColor` dengan opasitas 0,35 — memberi
 *   kedalaman dua nada tanpa menambah warna baru ke sistem.
 * - Tidak ada detail di bawah 1,5px; ikon harus tetap terbaca pada 20px.
 *
 * Mengganti ikon: pertahankan kanvas dan ketebalan garis agar baris ikon
 * tetap sejajar secara optis. Ikon dengan berat berbeda akan terlihat
 * "melompat" saat bersebelahan.
 */

export type IconProps = SVGProps<SVGSVGElement> & {
  /** Ukuran sisi dalam piksel. Default 24. */
  size?: number;
};

function Icon({ size = 24, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ============================================================
   MARCA — KOMPAS NUSANTARA
   ============================================================
   Mawar kompas bergaya, dengan geometri yang mengingatkan pada motif
   batik: lingkaran luar, empat penjuru, dan jarum belah ketupat.
   Dipakai sebagai lambang produk di header dan favicon. */

export function CompassMark({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Lingkaran luar */}
      <circle cx="12" cy="12" r="9" />
      {/* Jarum belah ketupat — dua nada untuk kedalaman */}
      <path d="M12 4.5 L15 12 L12 19.5 L9 12 Z" opacity="0.35" />
      <path d="M12 4.5 L15 12 L12 19.5" />
      {/* Penjuru mendatar */}
      <path d="M4.5 12 H7.5 M16.5 12 H19.5" opacity="0.5" />
    </Icon>
  );
}

/* ============================================================
   MODE PERMAINAN
   ============================================================ */

/** Misi Kilat — kilat bergaya, bukan emoji petir. */
export function IconFlash({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M13.5 2.5 L5.5 13 H11 L10.5 21.5 L18.5 11 H13 Z" />
      <path d="M13.5 2.5 L5.5 13 H11" opacity="0.35" />
    </Icon>
  );
}

/** Latihan Acak — jalur terbuka, menandakan eksplorasi bebas. */
export function IconPath({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <path d="M8.2 16.4 C11 14.5 9.5 10 13.5 8.6" strokeDasharray="2.5 2.5" />
      <path d="M14.5 8.2 L18 6" opacity="0.35" />
    </Icon>
  );
}

/** Ujian Akademi — siluet candi bertingkat, motif Nusantara. */
export function IconTemple({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Puncak */}
      <path d="M12 3 L14 6.5 H10 Z" />
      {/* Tiga tingkat yang mengecil ke atas */}
      <path d="M9.5 6.5 H14.5 L16 10.5 H8 Z" opacity="0.35" />
      <path d="M8 10.5 H16 L17.5 14.5 H6.5 Z" />
      {/* Dasar */}
      <path d="M6.5 14.5 H17.5 V19 H6.5 Z" opacity="0.35" />
      <path d="M4 19 H20" />
    </Icon>
  );
}

/** Arena Duel — dua bentuk berhadapan, bukan emoji pedang. */
export function IconDuel({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Perisai */}
      <path d="M12 3 L19 5.5 V11.5 C19 16 16 19.5 12 21 C8 19.5 5 16 5 11.5 V5.5 Z" />
      {/* Percikan di tengah — titik benturan */}
      <path d="M12 9 V13 M10 11 H14" />
      <path d="M12 3 L19 5.5 V11.5" opacity="0.35" />
    </Icon>
  );
}

/* ============================================================
   MATA PELAJARAN
   ============================================================ */

/** Matematika — susunan bilangan, bukan emoji angka. */
export function IconNumbers({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <rect x="3.5" y="4" width="17" height="16" rx="3" />
      <path d="M8.5 9 V15" />
      <path d="M8.5 9 H7 M8.5 9 H10" />
      <path d="M15.5 9 V15" opacity="0.35" />
      <path d="M13.5 12 H17.5" opacity="0.35" />
    </Icon>
  );
}

/** Bahasa Indonesia — buku terbuka. */
export function IconBook({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M12 6.5 C10 5 7.5 4.5 4 4.5 V18 C7.5 18 10 18.5 12 20" />
      <path d="M12 6.5 C14 5 16.5 4.5 20 4.5 V18 C16.5 18 14 18.5 12 20" opacity="0.35" />
      <path d="M12 6.5 V20" />
    </Icon>
  );
}

/** Bahasa Inggris — bola dunia dengan meridian. */
export function IconGlobe({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12 H21" />
      <path d="M12 3 C15 6.5 15 17.5 12 21 C9 17.5 9 6.5 12 3 Z" opacity="0.35" />
    </Icon>
  );
}

/** IPAS — daun dengan tulang daun, untuk alam dan sosial terpadu. */
export function IconLeaf({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M20 4 C10 4 4 9 4 16 C4 18.5 5 20 5 20 C5 20 12 20 16 15 C19 11 20 4 20 4 Z" />
      <path d="M5 20 C8 15 12 10 17 7" opacity="0.35" />
    </Icon>
  );
}

/** IPA/IPS — labu erlenmeyer untuk sains dan sosial tingkat lanjut. */
export function IconFlask({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M9.5 3 H14.5" />
      <path d="M10.5 3 V9.5 L5.5 18 C4.8 19.3 5.7 21 7.2 21 H16.8 C18.3 21 19.2 19.3 18.5 18 L13.5 9.5 V3" />
      <path d="M7.5 15.5 H16.5" opacity="0.35" />
    </Icon>
  );
}

/* ============================================================
   UMPAN BALIK & KEADAAN
   ============================================================ */

/** Jawaban benar — centang di dalam lingkaran, dua nada. */
export function IconCheck({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5 L11 15.5 L16 9.5" />
    </Icon>
  );
}

/** Perlu dicoba lagi — bohlam, bukan emoji. */
export function IconSpark({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M9 17.5 H15" />
      <path d="M10 20.5 H14" opacity="0.35" />
      <path d="M12 2.5 V4.5 M5.5 6 L7 7.5 M18.5 6 L17 7.5" />
      <path d="M12 5 C9.5 5 7.5 7 7.5 9.5 C7.5 11.5 8.5 12.5 9.5 13.5 C10.2 14.2 10.5 15 10.5 15.5 H13.5 C13.5 15 13.8 14.2 14.5 13.5 C15.5 12.5 16.5 11.5 16.5 9.5 C16.5 7 14.5 5 12 5 Z" />
    </Icon>
  );
}

/** Halaman bermasalah — kepingan yang tidak utuh. */
export function IconPuzzle({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M10 3.5 H14 V6 C14 7 14.8 7.5 15.7 7.5 C16.6 7.5 17.5 7 17.5 6 V3.5 H20.5 V10 H18 C17 10 16.5 10.8 16.5 11.7 C16.5 12.6 17 13.5 18 13.5 H20.5 V20.5 H3.5 V13.5 H6 C7 13.5 7.5 12.6 7.5 11.7 C7.5 10.8 7 10 6 10 H3.5 V3.5 H10 Z" />
      <path d="M3.5 17 H20.5" opacity="0.35" />
    </Icon>
  );
}

/** Wilayah tidak ditemukan — peta terlipat. */
export function IconMap({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M9 4 L3.5 6.5 V20 L9 17.5 L15 20 L20.5 17.5 V4 L15 6.5 Z" />
      <path d="M9 4 V17.5 M15 6.5 V20" opacity="0.35" />
      <circle cx="12" cy="10.5" r="1.5" />
    </Icon>
  );
}

/* ============================================================
   ANTARMUKA
   ============================================================ */

/** Penanda konteks Nusantara — bintang sudut delapan, motif batik. */
export function IconBatik({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z" />
      <circle cx="12" cy="12" r="2.5" opacity="0.35" />
    </Icon>
  );
}

/** Tanda keluar dari misi — panah kembali. */
export function IconArrowLeft({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M19 12 H5" />
      <path d="M11 6 L5 12 L11 18" />
    </Icon>
  );
}

/** Panah lanjut. */
export function IconArrowRight({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M5 12 H19" />
      <path d="M13 6 L19 12 L13 18" />
    </Icon>
  );
}
