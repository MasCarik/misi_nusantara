/**
 * PENYUSUN MODUL BANK MATA PELAJARAN.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================
 *
 * Setiap mata pelajaran memerlukan hal yang sama: merakit keluarganya menjadi
 * bank, menyiapkan daftar soal TANPA kunci untuk dikirim ke klien, menyiapkan
 * daftar pembahasan, dan menghitung sebarannya per jenjang.
 *
 * Menyalin semua itu ke setiap berkas mata pelajaran bukan hanya panjang,
 * tetapi BERBAHAYA. Perakitan bank pernah salah menyambungkan kunci jawaban
 * untuk kelas 5–9, dan kekeliruan serupa dapat terulang di setiap salinan
 * baru. Dengan satu penyusun ini, kekeliruan seperti itu hanya mungkin
 * terjadi di SATU tempat.
 *
 * ============================================================
 * PEMISAHAN KUNCI — JANGAN DIABAIKAN
 * ============================================================
 *
 * Yang dihasilkan `soalKlien` TIDAK memuat kunci jawaban dan aman dikirim ke
 * browser. Kuncinya hanya diambil server-side lewat `entri`.
 */

import { assembleBank } from "./assemble";
import type { BankQuestion, BankEntry, QuestionFamily } from "./types";
import type { Question } from "@/lib/game/types";

/**
 * Membentuk ulang soal menjadi bentuk yang AMAN dikirim ke klien.
 *
 * Pembentukan ulang dilakukan eksplisit, bidang per bidang. `BankQuestion`
 * memuat `explanation` dan `hint`, dan keduanya membeberkan jawaban. Menyalin
 * objek apa adanya akan membocorkannya, dan TypeScript TIDAK menangkapnya
 * karena kelebihan properti lolos saat penyalinan.
 */
function soalKlien(question: BankQuestion): Question {
  return {
    id: question.id,
    type: question.type,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options.map((o) => ({ id: o.id, text: o.text })),
    objectiveId: question.objectiveId,
    subjectId: question.subjectId,
    grade: question.grade,
    contextRef: question.contextRef,
  };
}

/** Bank satu mata pelajaran, sudah dirakit. */
export interface BankMapel {
  /** Seluruh soal tanpa kunci — AMAN dikirim ke klien. */
  readonly questions: readonly Question[];
  /** Pembahasan dan petunjuk per soal, untuk ditampilkan setelah menjawab. */
  readonly explanations: Readonly<Record<string, { explanation: string; hint: string }>>;
  /** Bank mentah beserta kuncinya — HANYA untuk server. */
  readonly entries: readonly BankEntry[];
  /** Jumlah soal per tujuan pembelajaran. */
  readonly byObjective: Readonly<Record<string, number>>;
  /** Jumlah soal per tingkat kesulitan. */
  readonly byDifficulty: Readonly<Record<number, number>>;
  /** Jumlah soal per jenjang. */
  readonly byGrade: Readonly<Record<number, number>>;
  /** Jumlah seluruh soal. */
  readonly count: number;
}

/**
 * Merakit satu bank mata pelajaran dari keluarganya.
 *
 * `grades` adalah jenjang yang banknya diisi. Diberikan pemanggil agar
 * jenjang yang belum terisi DINYATAKAN TERBUKA, bukan disembunyikan — dan
 * agar pemeriksaan dapat memastikan tidak ada jenjang yang terlewat.
 */
export function susunBank(
  families: readonly QuestionFamily[],
  grades: readonly number[]
): BankMapel {
  const bank = assembleBank(families);

  const byGrade: Record<number, number> = {};
  for (const grade of grades) {
    byGrade[grade] = bank.entries.filter((e) => e.question.grade === grade).length;
  }

  return {
    questions: bank.entries.map((entry) => soalKlien(entry.question)),
    explanations: Object.fromEntries(
      bank.entries.map((entry) => [
        entry.question.id,
        { explanation: entry.question.explanation, hint: entry.question.hint },
      ])
    ),
    entries: bank.entries,
    byObjective: bank.countByObjective,
    byDifficulty: bank.countByDifficulty,
    byGrade,
    count: bank.entries.length,
  };
}

/** Kunci jawaban seluruh entri, disusun sebagai peta id → kunci. */
export function kunciDari(bank: BankMapel): Readonly<Record<string, BankEntry["key"]>> {
  return Object.fromEntries(bank.entries.map((entry) => [entry.question.id, entry.key]));
}
