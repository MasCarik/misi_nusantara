/**
 * BANK SOAL BAHASA DAERAH, SENI BUDAYA, DAN PJOK — TITIK MASUK TERPADU.
 *
 * Ketiga mata pelajaran ini digabung dalam satu modul karena masing-masing
 * baru terisi sebagian jenjangnya, dan memisahkannya menjadi tiga berkas
 * hampir kembar hanya menambah berkas tanpa menambah kejelasan.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `MAPEL_LAIN_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke
 * klien. Kuncinya HANYA diambil server-side.
 */

import { susunBank } from "./susun-mapel";
import { MAPEL_LAIN_FAMILIES } from "./families/mapel-lain";
import { PJOK_K4_FAMILIES } from "./families/pjok";
import {
  PJOK_K5_FAMILIES,
  PJOK_K6_FAMILIES,
  PJOK_K7_FAMILIES,
  PJOK_K8_FAMILIES,
  PJOK_K9_FAMILIES,
} from "./families/pjok-lanjutan";
import { PJOK_TAMBAHAN_FAMILIES } from "./families/pjok-tambahan";
import { SESSION_COVERAGE_FAMILIES } from "./families/session-coverage";
import { MAPEL_SUMBER_LANJUTAN_FAMILIES } from "./families/mapel-sumber-lanjutan";

/**
 * Seluruh keluarga soal Bahasa Daerah, Seni Budaya, dan PJOK.
 *
 * PJOK kini datang dari berkasnya sendiri yang memakai mesin kartu fakta,
 * sehingga jumlah soalnya sebanding dengan Matematika. Ia diletakkan SETELAH
 * keluarga lama supaya id soal yang sudah ada tidak bergeser — riwayat
 * percobaan anak menunjuk id, dan menggesernya akan membuat catatan lama
 * menunjuk soal yang berbeda.
 */
export const MAPEL_LAIN_FAMILIES_ALL = [
  ...MAPEL_LAIN_FAMILIES,
  ...PJOK_K4_FAMILIES,
  ...PJOK_K5_FAMILIES,
  ...PJOK_K6_FAMILIES,
  ...PJOK_K7_FAMILIES,
  ...PJOK_K8_FAMILIES,
  ...PJOK_K9_FAMILIES,
  ...PJOK_TAMBAHAN_FAMILIES,
  ...SESSION_COVERAGE_FAMILIES.filter((family) =>
    family.subjectId === "bahasa-daerah" || family.subjectId === "seni-budaya"
  ),
  ...MAPEL_SUMBER_LANJUTAN_FAMILIES.filter((family) =>
    family.subjectId === "bahasa-daerah" || family.subjectId === "seni-budaya" || family.subjectId === "pjok"
  ),
] as const;

/** Jenjang yang banknya sudah terisi, per mata pelajaran. */
export const BAHASA_DAERAH_GRADES = [4, 5, 6, 7, 8, 9] as const;
export const SENI_BUDAYA_GRADES = [4, 5, 6, 7, 8, 9] as const;
export const PJOK_GRADES = [4, 5, 6, 7, 8, 9] as const;

const BANK = susunBank(MAPEL_LAIN_FAMILIES_ALL, [
  ...BAHASA_DAERAH_GRADES,
  ...SENI_BUDAYA_GRADES,
  ...PJOK_GRADES,
]);

/** Seluruh soal, tanpa kunci jawaban. */
export const MAPEL_LAIN_QUESTIONS = BANK.questions;

/** Pembahasan dan petunjuk per soal. */
export const MAPEL_LAIN_EXPLANATIONS = BANK.explanations;

/** Bank mentah beserta kuncinya — HANYA untuk server. */
export const MAPEL_LAIN_BANK_ENTRIES = BANK.entries;

/** Jumlah soal seluruh bank. */
export const MAPEL_LAIN_COUNT = BANK.count;

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findMapelLainQuestion(id: string) {
  return MAPEL_LAIN_QUESTIONS.find((q) => q.id === id);
}
