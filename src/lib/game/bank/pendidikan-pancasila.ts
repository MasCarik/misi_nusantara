/**
 * BANK SOAL PENDIDIKAN PANCASILA — TITIK MASUK TERPADU.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `PENDIDIKAN_PANCASILA_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN
 * dikirim ke klien. Kuncinya HANYA diambil server-side.
 */

import { susunBank } from "./susun-mapel";
import { PENDIDIKAN_PANCASILA_FAMILIES } from "./families/pendidikan-pancasila";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";

/** Seluruh keluarga soal Pendidikan Pancasila. */
export const PENDIDIKAN_PANCASILA_FAMILIES_ALL = [
  ...PENDIDIKAN_PANCASILA_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) => family.subjectId === "pendidikan-pancasila"),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "pendidikan-pancasila"),
] as const;

/** Jenjang yang banknya sudah terisi. */
export const PENDIDIKAN_PANCASILA_GRADES = [4, 5, 6, 7, 8, 9] as const;

const BANK = susunBank(PENDIDIKAN_PANCASILA_FAMILIES_ALL, PENDIDIKAN_PANCASILA_GRADES);

/** Seluruh soal, tanpa kunci jawaban. */
export const PENDIDIKAN_PANCASILA_QUESTIONS = BANK.questions;

/** Pembahasan dan petunjuk per soal. */
export const PENDIDIKAN_PANCASILA_EXPLANATIONS = BANK.explanations;

/** Bank mentah beserta kuncinya — HANYA untuk server. */
export const PENDIDIKAN_PANCASILA_BANK_ENTRIES = BANK.entries;

/** Jumlah soal seluruh bank. */
export const PENDIDIKAN_PANCASILA_COUNT = BANK.count;

/** Jumlah soal per jenjang. */
export const PENDIDIKAN_PANCASILA_COUNT_BY_GRADE = BANK.byGrade;

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findPendidikanPancasilaQuestion(id: string) {
  return PENDIDIKAN_PANCASILA_QUESTIONS.find((q) => q.id === id);
}
