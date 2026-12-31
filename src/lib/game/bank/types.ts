/**
 * TIPE BANK SOAL.
 *
 * Bank soal berbeda dari sekadar kumpulan soal: ia harus dapat dipakai untuk
 * MENILAI CAPAIAN. Itu menuntut tiga hal yang tidak dibutuhkan kumpulan soal
 * biasa, dan ketiganya diwakili di berkas ini:
 *
 * 1. SETIAP SOAL PUNYA PEMBAHASAN.
 *    Tanpa pembahasan, nilai hanya memberi tahu bahwa anak salah — bukan apa
 *    yang belum ia pahami. Pembahasan inilah bahan ajar sesungguhnya, dan
 *    inilah yang membedakan bank soal dari lembar jawaban.
 *
 * 2. SETIAP SOAL TERIKAT KE TUJUAN PEMBELAJARAN.
 *    Capaian tidak diukur per mata pelajaran (terlalu kasar), melainkan per
 *    tujuan: "anak belum bisa menyederhanakan pecahan senilai". Itu menuntut
 *    setiap soal memetakan ke satu tujuan yang spesifik.
 *
 * 3. TINGKAT KESULITAN BERJENJANG.
 *    Untuk mengukur capaian, soal harus menaik. Anak yang menguasai tingkat 3
 *    perlu diberi tingkat 4, bukan lebih banyak tingkat 3.
 *
 * PEMISAHAN KUNCI:
 * `BankQuestion` TIDAK memuat kunci jawaban. Kunci hidup di `BankAnswerKey`
 * yang terpisah, sehingga satu impor yang keliru tidak membawa seluruh kunci
 * ke bundel browser. Ini mengikuti pola yang sudah dipakai di types.ts.
 */

import type { DifficultyLevel, QuestionType } from "@/lib/game/types";

/** Label tingkat kesulitan yang ditampilkan ke pengguna. */
export const DIFFICULTY_LABELS: Readonly<Record<DifficultyLevel, string>> = {
  1: "Mudah",
  2: "Mudah",
  3: "Sedang",
  4: "Sulit",
  5: "Sulit",
};

/**
 * Satu butir soal lengkap dengan pembahasannya.
 *
 * `explanation` wajib — bukan opsional. Soal tanpa pembahasan tidak dapat
 * dipakai untuk mengajar, dan menjadikannya opsional berarti cepat atau lambat
 * akan ada soal yang lolos tanpanya.
 */
export interface BankQuestion {
  readonly id: string;
  readonly type: QuestionType;
  readonly difficulty: DifficultyLevel;
  readonly prompt: string;
  readonly options: readonly { readonly id: string; readonly text: string }[];
  readonly objectiveId: string;
  readonly subjectId: string;
  readonly grade: number;
  readonly contextRef?: string;

  /**
   * Pembahasan: mengapa jawaban itu benar, dan mengapa pilihan lain keliru.
   *
   * Ditulis untuk anak, bukan untuk guru. Mengikuti aturan yang sama dengan
   * umpan balik: menyebut KONSEP, tidak sekadar menyatakan ulang jawabannya.
   */
  readonly explanation: string;

  /**
   * Petunjuk singkat yang muncul bila anak menjawab salah.
   *
   * Berbeda dari `explanation` yang membeberkan jawaban, `hint` mengarahkan
   * tanpa membocorkan — anak masih harus berpikir. Dipakai pada percobaan
   * pertama sebelum jawaban diungkap.
   */
  readonly hint: string;

  /** Editorial status and source record; editor checks are distinct from human approval. */
  readonly editorialReview?: EditorialReviewRecord;
}

export type EditorialReviewStatus = "pending_review" | "editor_checked" | "needs_revision" | "approved";

/** Human reviewer fields are attestations; editorCheckedAt records a separate editorial pass. */
export interface EditorialReviewRecord {
  readonly status: EditorialReviewStatus;
  readonly sourceReference?: string;
  /** Date of an explicitly recorded editorial pass; this is not a human attestation. */
  readonly editorCheckedAt?: string;
  readonly reviewerId?: string;
  readonly reviewedAt?: string;
  readonly notes?: string;
}

/** Kunci jawaban, disimpan terpisah dari soal. */
export interface BankAnswerKey {
  readonly questionId: string;
  readonly correctOptionId: string | null;
  readonly acceptedAnswers?: readonly string[];
}

/** Satu butir soal beserta kuncinya — hanya boleh dibaca server-side. */
export interface BankEntry {
  readonly question: BankQuestion;
  readonly key: BankAnswerKey;
}

/**
 * Cetak biru satu keluarga soal.
 *
 * Keluarga soal adalah sekumpulan soal yang dibuat dari satu pola, misalnya
 * "penjumlahan dua bilangan dua angka". Generator memanggil `build` berkali-kali
 * dengan parameter berbeda untuk menghasilkan banyak soal dari satu pola.
 *
 * Inilah sebabnya bank dapat mencapai ribuan soal: yang ditulis manusia adalah
 * POLANYA, dan generator yang menghasilkan variasinya.
 */
export interface QuestionFamily {
  /** Kode unik keluarga, mis. "mtk4-pecahan-senilai". */
  readonly id: string;
  readonly subjectId: string;
  readonly grade: number;
  readonly objectiveId: string;
  readonly type: QuestionType;
  /** Berapa soal yang harus dihasilkan keluarga ini. */
  readonly count: number;
  /**
   * Sebaran tingkat kesulitan.
   *
   * Dinyatakan sebagai bobot, bukan jumlah pasti, agar tiap keluarga dapat
   * menyatakan "lebih banyak soal mudah daripada sulit" tanpa harus
   * menghitung jumlah per tingkat secara manual.
   */
  readonly difficultyMix: Readonly<Record<DifficultyLevel, number>>;
  /**
   * Membangun satu soal dari benih.
   *
   * Menerima `rng`, nomor urut, dan TINGKAT KESULITAN yang harus dibuat.
   * Tingkat diberikan ke pola, bukan ditetapkan setelahnya, karena soal sulit
   * menuntut angka yang lebih besar — pola harus tahu tingkatnya saat menyusun
   * soal, bukan sekadar dilabeli belakangan.
   *
   * Harus murni terhadap `rng`: masukan yang sama menghasilkan soal yang sama.
   */
  readonly build: (
    rng: import("./rng").Rng,
    index: number,
    difficulty: DifficultyLevel
  ) => BankEntry;
}
