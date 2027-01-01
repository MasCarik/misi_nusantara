import type { SVGProps } from "react";

/**
 * SISTEM IKON MISI NUSANTARA
 * ============================================================
 * Ikon duotone berisi (filled), bukan garis tipis.
 *
 * MENGAPA BERISI, BUKAN GARIS:
 * Versi pertama sistem ini memakai garis tipis seragam — dan hasilnya terlihat
 * seperti icon pack gratis. Ikon garis tanpa warna dan tanpa bobot kehilangan
 * kepribadian, dan pada ukuran 26px di dalam kotak berwarna terlihat kosong.
 * Ikon berisi memberi massa visual, sehingga kartu terasa padat dan ikon tetap
 * terbaca pada ukuran kecil.
 *
 * ATURAN (dipatuhi seluruh ikon di berkas ini):
 * - Kanvas 24×24. Bentuk mengisi ±80% kanvas, tidak mengambang di tengah.
 * - Dua nada: bentuk utama `currentColor` penuh, aksen pada opasitas 0,35.
 *   Ini memberi kedalaman tanpa menambah warna ke sistem.
 * - Garis hanya dipakai sebagai aksen (urat daun, centang), bukan struktur.
 * - Tidak ada detail di bawah 1,5px; ikon harus terbaca pada 20px.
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
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Bentuk utama — warna penuh. */
const FILL = "currentColor";
/** Bentuk sekunder — nada lebih terang, memberi kedalaman. */
const SOFT = 0.38;
/**
 * "Lubang" gelap di tengah mawar kompas.
 *
 * Warna ini sengaja BUKAN currentColor: ia harus tetap gelap agar inti emas
 * tetap terbaca, sedangkan currentColor justru menjadi emas di dalam lambang.
 * Karena itu ia dipisahkan sebagai konstanta bernama, bukan ditulis sebagai
 * hex mentah di dalam markup — supaya niatnya terlihat dan nilainya hanya ada
 * di satu tempat. Hex mentah di markup dilarang oleh
 * `visual-language.test.ts`, dan larangan itu benar: nilai yang tersebar di
 * banyak tempat akan berbeda-beda seiring waktu.
 */
const CORE_SHADOW = "#173d35";
/**
 * Garis bantu peta di dalam lambang.
 *
 * Sama seperti CORE_SHADOW: sengaja bukan currentColor, karena harus tetap
 * krem pucat di atas bidang emas. Dinamai agar tidak ada hex mentah di markup.
 */
const MAP_LINE = "#f5e9bf";
/** Kilau tipis pada inti kompas, agar terlihat seperti logam. */
const CORE_GLINT = "#fff1bd";

/* ============================================================
   LAMBANG PRODUK — KOMPAS PENJELAJAH
   ============================================================
   Empat penjuru utama, garis mata angin, dan inti berwarna emas mengikuti
   lambang Misi Nusantara. */

export function CompassRose({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Cincin peta berlapis dengan titik arah dan garis lintang */}
      <circle cx="12" cy="12" r="10" fill="none" stroke={FILL} strokeOpacity="0.42" strokeWidth="0.75" strokeDasharray="1.2 1.8" />
      <circle cx="12" cy="12" r="7.65" fill="none" stroke={MAP_LINE} strokeOpacity="0.4" strokeWidth="0.75" />
      <path
        d="M4.2 4.2 9.8 9.8M19.8 4.2 14.2 9.8M19.8 19.8 14.2 14.2M4.2 19.8 9.8 14.2"
        fill="none"
        stroke={FILL}
        strokeOpacity="0.48"
        strokeWidth="0.8"
      />
      {/* Mawar kompas empat mata dengan bidang dalam berkontras */}
      <path d="M12 2.05 13.76 10.24 21.95 12 13.76 13.76 12 21.95 10.24 13.76 2.05 12 10.24 10.24Z" fill={FILL} />
      <path d="m12 4.9 1.05 6.05 6.05 1.05-6.05 1.05L12 19.1l-1.05-6.05L4.9 12l6.05-1.05L12 4.9Z" fill={CORE_SHADOW} />
      <circle cx="12" cy="12" r="2.55" fill={CORE_SHADOW} stroke={CORE_GLINT} strokeWidth="0.65" />
      <circle cx="12" cy="12" r="1.18" fill={FILL} />
    </Icon>
  );
}

/* ============================================================
   MODE PERMAINAN
   ============================================================
   Setiap ikon punya siluet yang berbeda jelas pada 26px: kilat (tajam),
   jalur (melingkar), candi (bertingkat), perisai (kokoh). Perbedaan siluet
   inilah yang membuat empat kartu terbaca sekilas, bukan empat bentuk mirip. */

/** Misi Kilat — kilat berisi, bukan garis. */
export function IconFlash({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M13.8 1.8 L4.6 13.2 C4.2 13.7 4.6 14.4 5.2 14.4 H9.6 L8.4 22.2 C8.3 22.9 9.2 23.2 9.6 22.6 L18.9 11.2 C19.3 10.7 18.9 10 18.3 10 H13.9 L15 1.8 C15.1 1.1 14.2 0.8 13.8 1.8 Z"
        fill={FILL}
      />
      <path d="M13.8 1.8 L4.6 13.2 H9.6 L8.4 22.2" fill="#fff" fillOpacity="0.22" />
    </Icon>
  );
}

/** Latihan Acak — jalur berkelok dengan panah, lambang eksplorasi. */
export function IconPath({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Jalur berkelok, dari bawah-kiri ke kanan-atas */}
      <path
        d="M3.6 20.4 C3.6 15.4 8.4 15.8 10.6 12.6 C12.6 9.6 11.4 5.4 15.4 4.2"
        stroke={FILL}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Ujung panah, sejajar arah jalur */}
      <path
        d="M12.2 4.6 L16.4 3.4 L18 7.4"
        stroke={FILL}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Titik awal */}
      <circle cx="3.6" cy="20.4" r="2.4" fill={FILL} />
      <circle cx="3.6" cy="20.4" r="1" fill="#fff" fillOpacity="0.8" />
    </Icon>
  );
}

/** Ujian Akademi — piagam bergulung dengan segel, lambang ujian. */
export function IconTemple({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      {/* Lembar piagam */}
      <path
        d="M4.6 2.4 H19.4 C20.5 2.4 21.4 3.3 21.4 4.4 V16.6 C21.4 17.7 20.5 18.6 19.4 18.6 H4.6 C3.5 18.6 2.6 17.7 2.6 16.6 V4.4 C2.6 3.3 3.5 2.4 4.6 2.4 Z"
        fill={FILL}
      />
      {/* Baris teks */}
      <rect x="6" y="6.4" width="12" height="1.7" rx="0.85" fill="#fff" fillOpacity="0.72" />
      <rect x="6" y="10" width="8.6" height="1.7" rx="0.85" fill="#fff" fillOpacity="0.5" />
      {/* Pita segel */}
      <path d="M13.4 18.6 L15.4 22.6 L17.8 21 L20 22.4 L18 18.6 Z" fill={FILL} fillOpacity={SOFT} />
      <circle cx="16.6" cy="15.4" r="3.1" fill="#fff" />
      <circle cx="16.6" cy="15.4" r="1.7" fill={FILL} />
    </Icon>
  );
}

/** Arena Duel — perisai berisi dengan percikan benturan. */
export function IconDuel({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M12 1.8 L20.4 4.6 V11.4 C20.4 16.6 16.8 20.8 12 22.4 C7.2 20.8 3.6 16.6 3.6 11.4 V4.6 Z"
        fill={FILL}
      />
      <path
        d="M12 1.8 L20.4 4.6 V11.4 C20.4 16.6 16.8 20.8 12 22.4 Z"
        fill="#fff"
        fillOpacity="0.16"
      />
      {/* Percikan benturan */}
      <path
        d="M12 7 L13.4 10.6 L17 12 L13.4 13.4 L12 17 L10.6 13.4 L7 12 L10.6 10.6 Z"
        fill="#fff"
        fillOpacity="0.95"
      />
    </Icon>
  );
}

/* ============================================================
   MATA PELAJARAN
   ============================================================ */

/** Matematika — kartu angka berisi. */
export function IconNumbers({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <rect x="2" y="3.4" width="20" height="17.2" rx="4" fill={FILL} fillOpacity={SOFT} />
      <path d="M8.6 8 V16 M8.6 8 H7.2 M8.6 8 H10" stroke={FILL} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 8 V16 M13.6 12 H18.4" stroke={FILL} strokeWidth="2.2" strokeLinecap="round" />
    </Icon>
  );
}

/** Bahasa Indonesia — buku terbuka berisi. */
export function IconBook({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M12 5.6 C9.8 3.8 7 3.1 3.2 3.1 V18.6 C7 18.6 9.8 19.3 12 21.1 Z" fill={FILL} />
      <path d="M12 5.6 C14.2 3.8 17 3.1 20.8 3.1 V18.6 C17 18.6 14.2 19.3 12 21.1 Z" fill={FILL} fillOpacity={SOFT} />
      <path d="M12 5.6 V21.1" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.4" />
    </Icon>
  );
}

/** Bahasa Inggris — bola dunia berisi dengan meridian. */
export function IconGlobe({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="12" cy="12" r="10" fill={FILL} />
      <ellipse cx="12" cy="12" rx="4.6" ry="10" fill="#fff" fillOpacity="0.28" />
      <path d="M2.4 8.6 H21.6 M2.4 15.4 H21.6" stroke="#fff" strokeOpacity="0.34" strokeWidth="1.3" />
      <path d="M12 2 V22" stroke="#fff" strokeOpacity="0.34" strokeWidth="1.3" />
    </Icon>
  );
}

/** IPAS — daun berisi dengan urat, untuk alam dan sosial terpadu. */
export function IconLeaf({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M21 3 C9.5 3 3 8.5 3 16 C3 19 4.3 21 4.3 21 C4.3 21 12.5 21 17 15.5 C20.5 11.2 21 3 21 3 Z"
        fill={FILL}
      />
      <path
        d="M4.3 21 C7.5 15.5 12 10.5 17.5 6.8"
        stroke="#fff"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Icon>
  );
}

/** IPA/IPS — labu erlenmeyer berisi dengan cairan. */
export function IconFlask({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M9.4 2.6 H14.6 V9.4 L19.6 18.4 C20.5 20 19.4 22 17.6 22 H6.4 C4.6 22 3.5 20 4.4 18.4 L9.4 9.4 Z"
        fill={FILL}
        fillOpacity={SOFT}
      />
      <path
        d="M6.4 15.4 H17.6 L19.6 18.4 C20.5 20 19.4 22 17.6 22 H6.4 C4.6 22 3.5 20 4.4 18.4 Z"
        fill={FILL}
      />
      <rect x="8.6" y="2" width="6.8" height="1.6" rx="0.8" fill={FILL} />
    </Icon>
  );
}

/* ============================================================
   UMPAN BALIK
   ============================================================ */

/** Jawaban benar — centang tebal di lingkaran berisi. */
export function IconCheck({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="12" cy="12" r="10" fill={FILL} />
      <path
        d="M7 12.4 L10.6 16 L17 8.6"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

/** Papan coret — pensil padat dengan garis pantul sebagai aksen. */
export function IconPen({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="m4.1 16.9-.8 4 4-.8L20 7.4a2.1 2.1 0 0 0-3-3L4.1 16.9Z" fill={FILL} />
      <path d="m14.8 6.6 3 3M5.5 16.4l2.1 2.1" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
    </Icon>
  );
}

/** Perlu dicoba lagi — bohlam berisi, bukan garis. */
export function IconSpark({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M12 2 C8 2 5 5 5 9 C5 11.8 6.6 13.6 8 14.8 C8.9 15.6 9.4 16.4 9.4 17.4 H14.6 C14.6 16.4 15.1 15.6 16 14.8 C17.4 13.6 19 11.8 19 9 C19 5 16 2 12 2 Z"
        fill={FILL}
      />
      <path d="M12 2 C8 2 5 5 5 9 C5 11.8 6.6 13.6 8 14.8 Z" fill="#fff" fillOpacity="0.24" />
      <rect x="9.4" y="18.4" width="5.2" height="1.8" rx="0.9" fill={FILL} />
      <rect x="10.2" y="21" width="3.6" height="1.5" rx="0.75" fill={FILL} fillOpacity={SOFT} />
    </Icon>
  );
}

/** Jawaban keliru — lingkaran berisi dengan silang. Pasangan IconCheck. */
export function IconClose({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <circle cx="12" cy="12" r="10" fill={FILL} />
      <path
        d="M8.6 8.6 L15.4 15.4 M15.4 8.6 L8.6 15.4"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </Icon>
  );
}

/** Halaman bermasalah — kepingan puzzle berisi. */
export function IconPuzzle({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M9.4 2.4 H14.6 V5.2 C14.6 6.3 15.5 6.9 16.5 6.9 C17.5 6.9 18.5 6.3 18.5 5.2 V2.4 H21.6 V9.4 H18.8 C17.7 9.4 17.1 10.3 17.1 11.3 C17.1 12.3 17.7 13.3 18.8 13.3 H21.6 V21.6 H2.4 V13.3 H5.2 C6.3 13.3 6.9 12.3 6.9 11.3 C6.9 10.3 6.3 9.4 5.2 9.4 H2.4 V2.4 H9.4 Z"
        fill={FILL}
      />
      <path d="M2.4 16.6 H21.6 V21.6 H2.4 Z" fill="#fff" fillOpacity="0.2" />
    </Icon>
  );
}

/** Wilayah tidak ditemukan — peta terlipat berisi. */
export function IconMap({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path d="M8.8 3.4 L2.6 6.2 V20.6 L8.8 17.8 Z" fill={FILL} fillOpacity={SOFT} />
      <path d="M8.8 3.4 L15.2 6.2 V20.6 L8.8 17.8 Z" fill={FILL} />
      <path d="M15.2 6.2 L21.4 3.4 V17.8 L15.2 20.6 Z" fill={FILL} fillOpacity={SOFT} />
      <circle cx="12" cy="11.4" r="2.4" fill="#fff" fillOpacity="0.9" />
    </Icon>
  );
}

/* ============================================================
   PENANDA & ANTARMUKA
   ============================================================ */

/** Penanda konteks Nusantara — bintang batik berisi. */
export function IconBatik({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M12 1.4 L14.8 9.2 L22.6 12 L14.8 14.8 L12 22.6 L9.2 14.8 L1.4 12 L9.2 9.2 Z"
        fill={FILL}
      />
      <circle cx="12" cy="12" r="2.6" fill="#fff" fillOpacity="0.85" />
    </Icon>
  );
}

/** Panah kembali — tebal dan jelas. */
export function IconArrowLeft({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M20 12 H5 M11 5.5 L4.5 12 L11 18.5"
        stroke={FILL}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

/** Panah lanjut — tebal dan jelas. */
export function IconArrowRight({ size = 24, ...props }: IconProps) {
  return (
    <Icon size={size} {...props}>
      <path
        d="M4 12 H19 M13 5.5 L19.5 12 L13 18.5"
        stroke={FILL}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}
