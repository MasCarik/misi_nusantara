/**
 * BANK SOAL BAHASA INDONESIA — TITIK MASUK TERPADU.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `BAHASA_INDONESIA_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke
 * klien. `BAHASA_INDONESIA_ANSWER_KEYS` memuat kunci dan HANYA BOLEH dibaca
 * server-side.
 *
 * Jangan pernah mengimpor `answer-keys` dari komponen klien ("use client").
 * Satu impor yang keliru akan membawa seluruh kunci jawaban ke bundel browser.
 *
 * ============================================================
 * CATATAN TENTANG JENJANG YANG BELUM TERISI
 * ============================================================
 *
 * Kelas 4 sampai 9 seluruhnya sudah terisi. Bila kelak ada jenjang yang
 * ditambahkan tanpa banknya, nyatakan terbuka di `BAHASA_INDONESIA_GRADES`
 * alih-alih menyembunyikannya — menyembunyikannya membuat pemain mengira
 * aplikasinya rusak, padahal bahannya saja yang belum siap.
 */

import { assembleBank } from "./assemble";
import { BAHASA_INDONESIA_K4_K6_FAMILIES } from "./families/bahasa-indonesia-k4-k6";
import { BAHASA_INDONESIA_K7_K9_FAMILIES } from "./families/bahasa-indonesia-k7-k9";
import { BAHASA_INDONESIA_K4_ANTONIM_FAMILIES } from "./families/bahasa-indonesia-k4-antonim";
import { BAHASA_INDONESIA_K4_KETERAMPILAN_FAMILIES } from "./families/bahasa-indonesia-k4-keterampilan";
import { BAHASA_INDONESIA_K5_K9_KETERAMPILAN_FAMILIES } from "./families/bahasa-indonesia-k5-k9-keterampilan";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";
import type { BankQuestion, BankEntry } from "./types";
import type { Question } from "@/lib/game/types";

/** Seluruh keluarga soal Bahasa Indonesia. */
export const BAHASA_INDONESIA_FAMILIES = [
  ...BAHASA_INDONESIA_K4_K6_FAMILIES,
  ...BAHASA_INDONESIA_K7_K9_FAMILIES,
  ...BAHASA_INDONESIA_K4_ANTONIM_FAMILIES,
  ...BAHASA_INDONESIA_K4_KETERAMPILAN_FAMILIES,
  ...BAHASA_INDONESIA_K5_K9_KETERAMPILAN_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) => family.subjectId === "bahasa-indonesia"),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "bahasa-indonesia"),
] as const;

/** Jenjang yang banknya sudah terisi. */
export const BAHASA_INDONESIA_GRADES = [4, 5, 6, 7, 8, 9] as const;

const BANK = assembleBank(BAHASA_INDONESIA_FAMILIES);

/** Jumlah soal seluruh bank Bahasa Indonesia. */
export const BAHASA_INDONESIA_COUNT = BANK.entries.length;

/** Sebaran soal per tujuan pembelajaran. */
export const BAHASA_INDONESIA_BY_OBJECTIVE = BANK.countByObjective;

/** Sebaran soal per tingkat kesulitan. */
export const BAHASA_INDONESIA_BY_DIFFICULTY = BANK.countByDifficulty;

/** Jumlah soal per jenjang. */
export const BAHASA_INDONESIA_COUNT_BY_GRADE: Readonly<Record<number, number>> =
  (() => {
    const hasil: Record<number, number> = {};
    for (const grade of BAHASA_INDONESIA_GRADES) {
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
 * kelebihan properti lolos saat penyalinan.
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

/** Seluruh soal Bahasa Indonesia, tanpa kunci jawaban. */
export const BAHASA_INDONESIA_QUESTIONS: readonly Question[] = BANK.entries.map(
  (entry) => toClientQuestion(entry.question)
);

/** Pembahasan dan petunjuk per soal. */
export const BAHASA_INDONESIA_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = Object.fromEntries(
  BANK.entries.map((entry) => [
    entry.question.id,
    { explanation: entry.question.explanation, hint: entry.question.hint },
  ])
);

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findBahasaIndonesiaQuestion(id: string): Question | undefined {
  return BAHASA_INDONESIA_QUESTIONS.find((q) => q.id === id);
}

/** Soal satu jenjang saja, tanpa kunci. */
export function bahasaIndonesiaQuestionsForGrade(
  grade: number
): readonly Question[] {
  return BAHASA_INDONESIA_QUESTIONS.filter((q) => q.grade === grade);
}

/** Bank mentah, untuk keperluan audit dan pengambilan kunci. */
export const BAHASA_INDONESIA_BANK_ENTRIES: readonly BankEntry[] = BANK.entries;

export type { BankQuestion };
