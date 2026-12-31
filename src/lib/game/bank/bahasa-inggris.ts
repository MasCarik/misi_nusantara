/**
 * BANK SOAL BAHASA INGGRIS — TITIK MASUK TERPADU.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `BAHASA_INGGRIS_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke
 * klien. `BAHASA_INGGRIS_ANSWER_KEYS` memuat kunci dan HANYA BOLEH dibaca
 * server-side.
 */

import { assembleBank } from "./assemble";
import { BAHASA_INGGRIS_FAMILIES } from "./families/bahasa-inggris";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";
import type { BankQuestion, BankEntry } from "./types";
import type { Question } from "@/lib/game/types";

/** Seluruh keluarga soal Bahasa Inggris. */
export const BAHASA_INGGRIS_FAMILIES_ALL = [
  ...BAHASA_INGGRIS_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) => family.subjectId === "bahasa-inggris"),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "bahasa-inggris"),
] as const;

/** Jenjang yang banknya sudah terisi. */
export const BAHASA_INGGRIS_GRADES = [4, 5, 6, 7, 8, 9] as const;

const BANK = assembleBank(BAHASA_INGGRIS_FAMILIES_ALL);

/** Jumlah soal seluruh bank Bahasa Inggris. */
export const BAHASA_INGGRIS_COUNT = BANK.entries.length;

/** Sebaran soal per tujuan pembelajaran. */
export const BAHASA_INGGRIS_BY_OBJECTIVE = BANK.countByObjective;

/** Sebaran soal per tingkat kesulitan. */
export const BAHASA_INGGRIS_BY_DIFFICULTY = BANK.countByDifficulty;

/** Jumlah soal per jenjang. */
export const BAHASA_INGGRIS_COUNT_BY_GRADE: Readonly<Record<number, number>> =
  (() => {
    const hasil: Record<number, number> = {};
    for (const grade of BAHASA_INGGRIS_GRADES) {
      hasil[grade] = BANK.entries.filter((e) => e.question.grade === grade).length;
    }
    return hasil;
  })();

/**
 * Soal tanpa kunci jawaban — AMAN dikirim ke klien.
 *
 * Pembentukan ulang eksplisit, bidang per bidang. `BankQuestion` memuat
 * `explanation` dan `hint`, dan keduanya membeberkan jawaban.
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

/** Seluruh soal Bahasa Inggris, tanpa kunci jawaban. */
export const BAHASA_INGGRIS_QUESTIONS: readonly Question[] = BANK.entries.map(
  (entry) => toClientQuestion(entry.question)
);

/** Pembahasan dan petunjuk per soal. */
export const BAHASA_INGGRIS_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = Object.fromEntries(
  BANK.entries.map((entry) => [
    entry.question.id,
    { explanation: entry.question.explanation, hint: entry.question.hint },
  ])
);

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findBahasaInggrisQuestion(id: string): Question | undefined {
  return BAHASA_INGGRIS_QUESTIONS.find((q) => q.id === id);
}

/** Bank mentah, untuk keperluan audit dan pengambilan kunci. */
export const BAHASA_INGGRIS_BANK_ENTRIES: readonly BankEntry[] = BANK.entries;

export type { BankQuestion };
