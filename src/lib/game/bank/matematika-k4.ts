/**
 * BANK SOAL MATEMATIKA KELAS 4 — TITIK MASUK.
 *
 * Berkas ini merakit seluruh keluarga soal Matematika kelas 4 menjadi satu bank
 * yang siap dipakai. Inilah cetak biru yang, bila mutunya sudah disetujui,
 * akan direplikasi ke mata pelajaran dan jenjang lain.
 *
 * ============================================================
 * PEMISAHAN KUNCI JAWABAN — JANGAN DIABAIKAN
 * ============================================================
 *
 * `MATEMATIKA_K4_QUESTIONS` TIDAK memuat kunci jawaban dan AMAN dikirim ke
 * klien. `MATEMATIKA_K4_ANSWER_KEYS` memuat kunci dan HANYA BOLEH dibaca
 * server-side.
 *
 * Jangan pernah mengimpor `answer-keys` dari komponen klien ("use client").
 * Satu impor yang keliru akan membawa seluruh 985 kunci jawaban ke bundel
 * browser, dan siapa pun dapat membacanya. `bank-server.guard.test.ts`
 * memindai berkas klien dan gagal bila hal itu terjadi.
 */

import { assembleBank } from "./assemble";
import { PECAHAN_FAMILIES } from "./families/matematika-k4-pecahan";
import { BILANGAN_FAMILIES } from "./families/matematika-k4-bilangan";
import { GEOMETRI_FAMILIES } from "./families/matematika-k4-geometri";
import type { BankQuestion } from "./types";
import type { Question } from "@/lib/game/types";

/** Seluruh keluarga soal Matematika kelas 4. */
export const MATEMATIKA_K4_FAMILIES = [
  ...PECAHAN_FAMILIES,
  ...BILANGAN_FAMILIES,
  ...GEOMETRI_FAMILIES,
] as const;

/**
 * Bank yang sudah dirakit.
 *
 * Dirakit sekali saat modul dimuat, bukan setiap kali dipanggil. Perakitan
 * bersifat deterministik, jadi hasilnya selalu sama — menghitungnya berulang
 * hanya membuang waktu.
 */
const BANK = assembleBank(MATEMATIKA_K4_FAMILIES);

/** Soal, kunci, dan pembahasan kelas 4 untuk katalog server pusat. */
export const MATEMATIKA_K4_BANK_ENTRIES = BANK.entries;

/** Jumlah soal dalam bank. */
export const MATEMATIKA_K4_COUNT = BANK.entries.length;

/** Sebaran soal per tujuan pembelajaran — dasar penilaian capaian. */
export const MATEMATIKA_K4_BY_OBJECTIVE = BANK.countByObjective;

/** Sebaran soal per tingkat kesulitan. */
export const MATEMATIKA_K4_BY_DIFFICULTY = BANK.countByDifficulty;

/**
 * Soal tanpa kunci jawaban — AMAN dikirim ke klien.
 *
 * ============================================================
 * PEMBENTUKAN ULANG EKSPLISIT — JANGAN DIGANTI JADI `map(e => e.question)`
 * ============================================================
 *
 * `BankQuestion` MEMUAT `explanation` dan `hint`, dan keduanya membeberkan
 * jawaban — pembahasan berbunyi misalnya "hasilnya 40 m", yaitu jawabannya
 * sendiri. Bila soal dikirim apa adanya, seluruh kunci bank ini dapat dipanen
 * dari muatan jaringan, dan bank soal yang dibangun untuk mengukur capaian
 * menjadi tidak berarti.
 *
 * Versi pertama berkas ini memang melakukan kesalahan tersebut, dan TypeScript
 * TIDAK menangkapnya: tipe `Question` tidak memuat `explanation`, tetapi
 * kelebihan properti tetap lolos saat objek disalin (bukan ditulis sebagai
 * literal). Yang menangkapnya adalah pemeriksaan keamanan di
 * `answer-keys.guard.test.ts`.
 *
 * Karena itu setiap bidang ditulis satu per satu. Cara ini membuat bidang baru
 * pada `BankQuestion` TIDAK ikut terkirim secara otomatis — menambah bidang
 * berarti harus sengaja menambahkannya di sini.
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

export const MATEMATIKA_K4_QUESTIONS: readonly Question[] =
  BANK.entries.map((entry) => toClientQuestion(entry.question));

/**
 * Pembahasan dan petunjuk per soal.
 *
 * Dipisahkan dari soal karena pembahasan MEMUAT jawaban di dalam penjelasannya
 * ("hasilnya 48 m"). Ia hanya boleh ditampilkan SETELAH soal dinilai, dan
 * karena itu tidak boleh ikut dalam muatan soal yang dikirim sebelum anak
 * menjawab.
 */
export const MATEMATIKA_K4_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = Object.fromEntries(
  BANK.entries.map((entry) => [
    entry.question.id,
    {
      explanation: entry.question.explanation,
      hint: entry.question.hint,
    },
  ])
);

/** Mencari satu soal berdasarkan id, tanpa kunci. */
export function findBankQuestion(id: string): Question | undefined {
  return MATEMATIKA_K4_QUESTIONS.find((q) => q.id === id);
}

/** Pembahasan satu soal. */
export function bankExplanation(
  id: string
): { explanation: string; hint: string } | undefined {
  return MATEMATIKA_K4_EXPLANATIONS[id];
}

/** Tipe soal mentah, untuk keperluan audit dan pengujian. */
export type { BankQuestion };
