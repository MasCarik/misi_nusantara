/**
 * BANK SOAL MATEMATIKA KELAS 4–9 — TITIK MASUK TERPADU.
 *
 * Kelas 4 punya berkasnya sendiri (`matematika-k4.ts`) karena ia cetak biru
 * pertama. Berkas ini menggabungkan kelas 4 itu dengan kelas 5, 6, 8, dan 9
 * menjadi satu bank yang dapat dipilih per jenjang.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `MATEMATIKA_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke klien.
 * `MATEMATIKA_ANSWER_KEYS` memuat kunci dan HANYA BOLEH dibaca server-side.
 *
 * Jangan pernah mengimpor `answer-keys` dari komponen klien ("use client").
 * Satu impor yang keliru akan membawa ribuan kunci jawaban ke bundel browser,
 * dan siapa pun dapat membacanya. `bank-server.guard.test.ts` memindai berkas
 * klien dan gagal bila hal itu terjadi.
 */

import { assembleBank } from "./assemble";
import {
  MATEMATIKA_K4_BANK_ENTRIES,
  MATEMATIKA_K4_FAMILIES,
  MATEMATIKA_K4_QUESTIONS,
  MATEMATIKA_K4_EXPLANATIONS,
} from "./matematika-k4";
import { MATEMATIKA_K5_FAMILIES } from "./families/matematika-k5";
import { MATEMATIKA_K6_FAMILIES } from "./families/matematika-k6";
import { MATEMATIKA_K7_FAMILIES } from "./families/matematika-k7";
import { MATEMATIKA_K8_FAMILIES } from "./families/matematika-k8";
import { MATEMATIKA_K9_FAMILIES } from "./families/matematika-k9";
import { MATEMATIKA_400_SUPPLEMENT_FAMILIES } from "./families/matematika-400-supplement";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";
import type { BankQuestion, BankEntry } from "./types";
import type { Question } from "@/lib/game/types";

/** Seluruh keluarga soal Matematika kelas 4–9. */
export const MATEMATIKA_FAMILIES = [
  ...MATEMATIKA_K4_FAMILIES,
  ...MATEMATIKA_K5_FAMILIES,
  ...MATEMATIKA_K6_FAMILIES,
  ...MATEMATIKA_K7_FAMILIES,
  ...MATEMATIKA_K8_FAMILIES,
  ...MATEMATIKA_K9_FAMILIES,
  ...MATEMATIKA_400_SUPPLEMENT_FAMILIES,
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "matematika"),
] as const;

/** Jenjang yang banknya sudah terisi. */
export const MATEMATIKA_GRADES = [4, 5, 6, 7, 8, 9] as const;
export type MatematikaGrade = (typeof MATEMATIKA_GRADES)[number];

const BANK = assembleBank(MATEMATIKA_FAMILIES);

/** Jumlah soal seluruh bank Matematika. */
export const MATEMATIKA_COUNT = BANK.entries.length;

/** Sebaran soal per tujuan pembelajaran. */
export const MATEMATIKA_BY_OBJECTIVE = BANK.countByObjective;

/** Sebaran soal per tingkat kesulitan. */
export const MATEMATIKA_BY_DIFFICULTY = BANK.countByDifficulty;

/**
 * Jumlah soal per jenjang.
 *
 * Dipakai untuk memberi tahu pemain berapa banyak soal yang tersedia di
 * jenjang yang dipilihnya — dan untuk memperingatkan bila sebuah jenjang
 * belum cukup terisi.
 */
export const MATEMATIKA_COUNT_BY_GRADE: Readonly<Record<number, number>> = (() => {
  const hasil: Record<number, number> = {};
  for (const grade of MATEMATIKA_GRADES) {
    hasil[grade] = BANK.entries.filter((e) => e.question.grade === grade).length;
  }
  return hasil;
})();

/**
 * Soal tanpa kunci jawaban — AMAN dikirim ke klien.
 *
 * Pembentukan ulang eksplisit, bidang per bidang. `BankQuestion` memuat
 * `explanation` dan `hint`, dan keduanya membeberkan jawaban. Menyalin objek
 * apa adanya akan membocorkannya, dan TypeScript tidak menangkapnya karena
 * kelebihan properti lolos saat penyalinan. Lihat catatan lengkap di
 * `matematika-k4.ts`.
 */
function toClientQuestion(question: BankQuestion): Question {
  return {
    id: question.id,
    type: question.type,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options.map((o) => ({ id: o.id, text: o.text })),
    objectiveId: question.objectiveId,
    subjectId: question.subjectId,
    grade: question.grade,
  };
}

/** Bank kelas 5–9 tanpa kelas 4 (kelas 4 sudah punya modulnya sendiri). */
const BANK_TANPA_K4: readonly BankEntry[] = BANK.entries.filter(
  (e) => e.question.grade !== 4
);

/** Seluruh entri Matematika, termasuk soal dan kunci, untuk katalog server. */
export const MATEMATIKA_BANK_ENTRIES: readonly BankEntry[] = [
  ...MATEMATIKA_K4_BANK_ENTRIES,
  ...BANK_TANPA_K4,
];

/**
 * Seluruh soal Matematika kelas 4–9, tanpa kunci jawaban.
 *
 * Kelas 4 diambil dari modulnya sendiri agar tidak dirakit dua kali — bank
 * kelas 4 sudah dirakit saat modulnya dimuat, dan merakitnya lagi hanya
 * membuang waktu serta berisiko menghasilkan urutan yang berbeda.
 */
export const MATEMATIKA_QUESTIONS: readonly Question[] = [
  ...MATEMATIKA_K4_QUESTIONS,
  ...BANK_TANPA_K4.map((entry) => toClientQuestion(entry.question)),
];

/** Pembahasan dan petunjuk per soal, untuk kelas 5–9. */
const EXPLANATIONS_TANPA_K4: Readonly<
  Record<string, { explanation: string; hint: string }>
> = Object.fromEntries(
  BANK_TANPA_K4.map((entry) => [
    entry.question.id,
    { explanation: entry.question.explanation, hint: entry.question.hint },
  ])
);

/** Pembahasan seluruh soal Matematika kelas 4–9. */
export const MATEMATIKA_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = { ...MATEMATIKA_K4_EXPLANATIONS, ...EXPLANATIONS_TANPA_K4 };

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findMatematikaQuestion(id: string): Question | undefined {
  return MATEMATIKA_QUESTIONS.find((q) => q.id === id);
}

/** Pembahasan satu soal. */
export function matematikaExplanation(
  id: string
): { explanation: string; hint: string } | undefined {
  return MATEMATIKA_EXPLANATIONS[id];
}

/** Soal satu jenjang saja, tanpa kunci. */
export function matematikaQuestionsForGrade(grade: number): readonly Question[] {
  return MATEMATIKA_QUESTIONS.filter((q) => q.grade === grade);
}

export type { BankQuestion };
