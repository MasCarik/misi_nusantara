/**
 * Kerangka regulasi pendidikan Indonesia yang relevan untuk Misi Nusantara.
 *
 * Modul ini adalah satu-satunya sumber kebenaran (single source of truth) untuk
 * pemetaan jenjang → fase → mata pelajaran, sehingga materi pembelajaran tidak
 * dapat dipetakan ke kombinasi yang tidak sah menurut kurikulum.
 *
 * Dasar hukum yang dirujuk (lihat LEGAL_BASIS di bawah):
 * - UU No. 20/2003 tentang Sistem Pendidikan Nasional
 * - PP No. 57/2020 sebagaimana diubah PP No. 4/2022 (Standar Nasional Pendidikan)
 * - Permendikbudristek No. 5/2022 (SKL), No. 7/2022 (Standar Isi),
 *   No. 16/2022 (Standar Proses), No. 21/2022 (Standar Penilaian)
 * - Kepmendikbudristek No. 56/M/2022 sebagaimana diubah No. 262/M/2022
 * - Keputusan Kepala BSKAP No. 008/KR/2022 & No. 033/H/KR/2022 (Capaian Pembelajaran)
 * - Keputusan Kepala BSKAP No. 009/KR/2022 (dimensi Profil Pelajar Pancasila)
 * - Keputusan Kepala BSKAP No. 046/H/KR/2025 (Capaian Pembelajaran; menggantikan No. 032/H/KR/2024)
 * - UU No. 27/2022 tentang Pelindungan Data Pribadi
 *
 * PENTING — status verifikasi:
 * Setiap entri menandai `verified` sesuai kekuatan sumbernya. Yang bertanda
 * `verified: true` telah dicocokkan dengan sumber publik yang dapat ditelusuri.
 * Yang bertanda `verified: false` adalah pemetaan kerja yang HARUS dikonfirmasi
 * ke dokumen resmi BSKAP sebelum dipakai untuk keputusan produk atau klaim
 * kepatuhan. Jangan hapus penanda ini tanpa menggantinya dengan rujukan resmi.
 */

// ============================================================
// DASAR HUKUM
// ============================================================

export interface LegalReference {
  readonly id: string;
  readonly title: string;
  readonly scope: "kurikulum" | "asesmen" | "karakter" | "privasi";
  readonly verified: boolean;
}

export const LEGAL_BASIS: readonly LegalReference[] = [
  {
    id: "uu-20-2003",
    title: "UU No. 20 Tahun 2003 tentang Sistem Pendidikan Nasional",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "pp-57-2020",
    title:
      "PP No. 57 Tahun 2020 tentang Standar Nasional Pendidikan (diubah oleh PP No. 4 Tahun 2022)",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "permendikbudristek-5-2022",
    title: "Permendikbudristek No. 5 Tahun 2022 tentang SKL",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "permendikbudristek-7-2022",
    title: "Permendikbudristek No. 7 Tahun 2022 tentang Standar Isi",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "permendikbudristek-16-2022",
    title: "Permendikbudristek No. 16 Tahun 2022 tentang Standar Proses",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "permendikbudristek-21-2022",
    title: "Permendikbudristek No. 21 Tahun 2022 tentang Standar Penilaian",
    scope: "asesmen",
    verified: true,
  },
  {
    id: "kepmendikbudristek-56-2022",
    title:
      "Kepmendikbudristek No. 56/M/2022 tentang Pedoman Penerapan Kurikulum (diubah oleh No. 262/M/2022)",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "bskap-008-033-2022",
    title:
      "Keputusan Kepala BSKAP No. 008/KR/2022 dan No. 033/H/KR/2022 tentang Capaian Pembelajaran",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "bskap-009-2022",
    title:
      "Keputusan Kepala BSKAP No. 009/KR/2022 tentang Dimensi, Elemen, dan Subelemen Profil Pelajar Pancasila",
    scope: "karakter",
    verified: true,
  },
  {
    id: "bskap-046-2025",
    title:
      "Keputusan Kepala BSKAP No. 046/H/KR/2025 tentang Capaian Pembelajaran",
    scope: "kurikulum",
    verified: true,
  },
  {
    id: "uu-27-2022",
    title:
      "UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (berlaku 17 Oktober 2022)",
    scope: "privasi",
    verified: true,
  },
] as const;

// ============================================================
// FASE CAPAIAN PEMBELAJARAN
// ============================================================

export type PhaseId = "A" | "B" | "C" | "D" | "E" | "F";

export interface Phase {
  readonly id: PhaseId;
  readonly label: string;
  readonly grades: readonly number[];
  /**
   * Fase D mencakup seluruh jenjang SMP (kelas 7-9). Fase A-C adalah SD,
   * Fase E-F adalah SMA/SMK. Misi Nusantara saat ini hanya melayani Fase B-D.
   */
  readonly jenjang: "SD" | "SMP" | "SMA";
  readonly verified: boolean;
}

export const PHASES: readonly Phase[] = [
  { id: "A", label: "Fase A", grades: [1, 2], jenjang: "SD", verified: true },
  { id: "B", label: "Fase B", grades: [3, 4], jenjang: "SD", verified: true },
  { id: "C", label: "Fase C", grades: [5, 6], jenjang: "SD", verified: true },
  { id: "D", label: "Fase D", grades: [7, 8, 9], jenjang: "SMP", verified: true },
  { id: "E", label: "Fase E", grades: [10], jenjang: "SMA", verified: false },
  { id: "F", label: "Fase F", grades: [11, 12], jenjang: "SMA", verified: false },
] as const;

// ============================================================
// MATA PELAJARAN
// ============================================================

export type SubjectId =
  | "matematika"
  | "bahasa-indonesia"
  | "bahasa-inggris"
  | "informatika"
  | "ipas"
  | "ipa"
  | "ips"
  | "pendidikan-pancasila"
  | "bahasa-daerah"
  | "seni-budaya"
  | "pjok";

export interface Subject {
  readonly id: SubjectId;
  readonly name: string;
  /** Fase tempat mata pelajaran ini diajarkan menurut kurikulum. */
  readonly phases: readonly PhaseId[];
  /**
   * IPAS adalah mata pelajaran gabungan IPA+IPS yang HANYA berlaku di SD
   * (kelas 3-6, yaitu Fase B dan C). Di SMP, IPA dan IPS kembali dipisah.
   * Mengajarkan "IPAS" pada kelas 7-9 adalah kesalahan kurikulum.
   */
  readonly isIntegratedSdSubject?: boolean;
  readonly verified: boolean;
}

export const SUBJECTS: readonly Subject[] = [
  {
    id: "matematika",
    name: "Matematika",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "bahasa-indonesia",
    name: "Bahasa Indonesia",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "bahasa-inggris",
    name: "Bahasa Inggris",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "informatika",
    name: "Informatika",
    phases: ["D", "E", "F"],
    verified: true,
  },
  {
    id: "ipas",
    name: "Ilmu Pengetahuan Alam dan Sosial (IPAS)",
    phases: ["B", "C"],
    isIntegratedSdSubject: true,
    verified: true,
  },
  {
    id: "ipa",
    name: "Ilmu Pengetahuan Alam (IPA)",
    phases: ["D", "E", "F"],
    verified: true,
  },
  {
    id: "ips",
    name: "Ilmu Pengetahuan Sosial (IPS)",
    phases: ["D", "E", "F"],
    verified: true,
  },
  {
    id: "pendidikan-pancasila",
    name: "Pendidikan Pancasila",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "bahasa-daerah",
    name: "Bahasa Daerah (muatan lokal)",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "seni-budaya",
    name: "Seni dan Budaya",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
  {
    id: "pjok",
    name: "Pendidikan Jasmani, Olahraga, dan Kesehatan",
    phases: ["A", "B", "C", "D", "E", "F"],
    verified: true,
  },
] as const;

// ============================================================
// PROFIL PELAJAR PANCASILA
// ============================================================

export type PancasilaDimensionId =
  | "beriman-bertakwa-berakhlak-mulia"
  | "berkebinekaan-global"
  | "bergotong-royong"
  | "mandiri"
  | "bernalar-kritis"
  | "kreatif";

export interface PancasilaDimension {
  readonly id: PancasilaDimensionId;
  readonly name: string;
  readonly elements: readonly string[];
  readonly verified: boolean;
}

/**
 * Enam dimensi Profil Pelajar Pancasila beserta elemennya, sesuai Keputusan
 * Kepala BSKAP No. 009/KR/2022. Dimensi ini adalah Standar Kompetensi Lulusan
 * (SKL) yang menjadi acuan pengembangan karakter — bukan konten mata pelajaran.
 */
export const PANCASILA_DIMENSIONS: readonly PancasilaDimension[] = [
  {
    id: "beriman-bertakwa-berakhlak-mulia",
    name: "Beriman, bertakwa kepada Tuhan Yang Maha Esa, dan berakhlak mulia",
    elements: [
      "akhlak beragama",
      "akhlak pribadi",
      "akhlak kepada manusia",
      "akhlak kepada alam",
      "akhlak bernegara",
    ],
    verified: true,
  },
  {
    id: "berkebinekaan-global",
    name: "Berkebinekaan global",
    elements: [
      "mengenal dan menghargai budaya",
      "kemampuan komunikasi interkultural",
      "refleksi dan tanggung jawab terhadap pengalaman kebinekaan",
    ],
    verified: true,
  },
  {
    id: "bergotong-royong",
    name: "Bergotong royong",
    elements: ["kolaborasi", "kepedulian", "berbagi"],
    verified: true,
  },
  {
    id: "mandiri",
    name: "Mandiri",
    elements: ["kesadaran akan diri dan situasi yang dihadapi", "regulasi diri"],
    verified: true,
  },
  {
    id: "bernalar-kritis",
    name: "Bernalar kritis",
    elements: [
      "memperoleh dan memproses informasi dan gagasan",
      "menganalisis dan mengevaluasi penalaran",
      "merefleksi pemikiran dan proses berpikir",
      "mengambil keputusan",
    ],
    verified: true,
  },
  {
    id: "kreatif",
    name: "Kreatif",
    elements: [
      "menghasilkan gagasan yang orisinal",
      "menghasilkan karya dan tindakan yang orisinal",
    ],
    verified: true,
  },
] as const;

// ============================================================
// FUNGSI PEMETAAN
// ============================================================

export function getPhaseById(id: PhaseId): Phase | undefined {
  return PHASES.find((phase) => phase.id === id);
}

/**
 * Menentukan fase dari jenjang kelas. Mengembalikan undefined untuk kelas di
 * luar rentang yang dikenal, alih-alih menebak — pemetaan yang salah akan
 * menghasilkan materi pembelajaran yang tidak sesuai kurikulum.
 */
export function getPhaseForGrade(grade: number): Phase | undefined {
  return PHASES.find((phase) => phase.grades.includes(grade));
}

export function getSubjectById(id: SubjectId): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === id);
}

/**
 * Memeriksa apakah sebuah mata pelajaran sah diajarkan pada jenjang kelas
 * tertentu. Ini gerbang utama: mencegah pembuatan materi "IPAS kelas 8" atau
 * mata pelajaran SMA dipetakan ke kelas SD.
 */
export function isSubjectValidForGrade(
  subjectId: SubjectId,
  grade: number
): boolean {
  const subject = getSubjectById(subjectId);
  const phase = getPhaseForGrade(grade);

  if (!subject || !phase) {
    return false;
  }

  return subject.phases.includes(phase.id);
}

/**
 * Mengembalikan seluruh mata pelajaran yang sah untuk sebuah jenjang kelas.
 * Dipakai untuk menyusun pilihan di antarmuka guru, sehingga kombinasi yang
 * tidak sah tidak pernah dapat dipilih.
 */
/** Jenjang kelas yang dilayani aplikasi ini. */
export const JENJANG_MINIMUM = 4;
export const JENJANG_MAKSIMUM = 9;

/**
 * Menormalkan jenjang yang datang dari luar — pilihan pemain, parameter URL,
 * atau baris basis data — menjadi jenjang yang sah.
 *
 * ============================================================
 * MENGAPA HARUS SATU TEMPAT
 * ============================================================
 *
 * Logika ini sebelumnya disalin di tiga tempat: pemilih kelas di antarmuka,
 * server action, dan halaman bermain. Salinan yang berbeda membuat jenjang
 * yang dipilih di satu tempat tidak diakui di tempat lain — dan gejalanya
 * membingungkan, karena tampilannya menunjukkan satu jenjang sementara soalnya
 * diambil dari jenjang yang lain.
 *
 * Nilai yang tidak sah dikembalikan ke `fallback`, bukan ditolak dengan galat.
 * Pemain yang mengetik alamat aneh tetap dapat bermain, dan tidak ada masukan
 * luar yang dapat menyimpangkan sesi.
 */
export function normalizeGrade(value: unknown, fallback: number): number {
  const angka =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;

  if (
    Number.isInteger(angka) &&
    angka >= JENJANG_MINIMUM &&
    angka <= JENJANG_MAKSIMUM
  ) {
    return angka;
  }

  return Number.isInteger(fallback) &&
    fallback >= JENJANG_MINIMUM &&
    fallback <= JENJANG_MAKSIMUM
    ? fallback
    : 7;
}

/**
 * Memeriksa apakah sebuah nilai adalah id mata pelajaran yang dikenal.
 *
 * Dipakai menyaring masukan dari luar sebelum dipakai, sehingga nilai yang
 * tidak dikenal tidak pernah sampai ke pemilihan soal.
 */
export function isKnownSubjectId(value: unknown): value is SubjectId {
  return (
    typeof value === "string" && SUBJECTS.some((subject) => subject.id === value)
  );
}

export function getSubjectsForGrade(grade: number): readonly Subject[] {
  return SUBJECTS.filter((subject) => isSubjectValidForGrade(subject.id, grade));
}

export function getDimensionById(
  id: PancasilaDimensionId
): PancasilaDimension | undefined {
  return PANCASILA_DIMENSIONS.find((dimension) => dimension.id === id);
}
