/**
 * BANK SOAL IPA DAN IPAS — TITIK MASUK TERPADU.
 *
 * IPA dan IPAS digabung dalam satu modul karena keduanya mata pelajaran
 * sains, dan keluarganya disusun berdampingan di `families/ipa-ipas.ts`.
 * Yang membedakan hanya jenjang: IPAS untuk SD (kelas 4–6), IPA untuk SMP
 * (kelas 7–9) — sesuai kurikulum, yang memisahkan keduanya setelah SD.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `IPA_IPAS_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke klien.
 * Kuncinya HANYA diambil server-side lewat `answer-keys.server.ts`.
 */

import { susunBank } from "./susun-mapel";
import { IPA_IPAS_FAMILIES } from "./families/ipa-ipas";
import { IPA_SUMBER_FAMILIES } from "./families/ipa-sumber";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";

/** Seluruh keluarga soal IPA dan IPAS. */
export const IPA_IPAS_FAMILIES_ALL = [
  ...IPA_IPAS_FAMILIES,
  ...IPA_SUMBER_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) => family.subjectId === "ipa" || family.subjectId === "ipas"),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) => family.subjectId === "ipas"),
] as const;

/** Jenjang yang banknya sudah terisi, dipisah menurut mata pelajarannya. */
export const IPAS_GRADES = [4, 5, 6] as const;
export const IPA_GRADES = [7, 8, 9] as const;

const BANK = susunBank(IPA_IPAS_FAMILIES_ALL, [...IPAS_GRADES, ...IPA_GRADES]);

/** Seluruh soal IPA dan IPAS, tanpa kunci jawaban. */
export const IPA_IPAS_QUESTIONS = BANK.questions;

/** Pembahasan dan petunjuk per soal. */
export const IPA_IPAS_EXPLANATIONS = BANK.explanations;

/** Bank mentah beserta kuncinya — HANYA untuk server. */
export const IPA_IPAS_BANK_ENTRIES = BANK.entries;

/** Jumlah soal seluruh bank IPA dan IPAS. */
export const IPA_IPAS_COUNT = BANK.count;

/** Jumlah soal per jenjang. */
export const IPA_IPAS_COUNT_BY_GRADE = BANK.byGrade;

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findIpaIpasQuestion(id: string) {
  return IPA_IPAS_QUESTIONS.find((q) => q.id === id);
}
