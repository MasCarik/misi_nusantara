/**
 * BANK SOAL IPS — TITIK MASUK TERPADU.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `IPS_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke klien.
 * Kuncinya HANYA diambil server-side lewat `answer-keys.server.ts`.
 */

import { susunBank } from "./susun-mapel";
import { IPS_FAMILIES } from "./families/ips";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";

/** Seluruh keluarga soal IPS. */
export const IPS_FAMILIES_ALL = [
  ...IPS_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) => family.subjectId === "ips"),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "ips"),
] as const;

/** Jenjang yang banknya sudah terisi. */
export const IPS_GRADES = [7, 8, 9] as const;

const BANK = susunBank(IPS_FAMILIES_ALL, IPS_GRADES);

/** Seluruh soal IPS, tanpa kunci jawaban. */
export const IPS_QUESTIONS = BANK.questions;

/** Pembahasan dan petunjuk per soal. */
export const IPS_EXPLANATIONS = BANK.explanations;

/** Bank mentah beserta kuncinya — HANYA untuk server. */
export const IPS_BANK_ENTRIES = BANK.entries;

/** Jumlah soal seluruh bank IPS. */
export const IPS_COUNT = BANK.count;

/** Jumlah soal per jenjang. */
export const IPS_COUNT_BY_GRADE = BANK.byGrade;

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findIpsQuestion(id: string) {
  return IPS_QUESTIONS.find((q) => q.id === id);
}
