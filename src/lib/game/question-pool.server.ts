/**
 * SUMBER SOAL — HANYA UNTUK SERVER.
 *
 * ============================================================
 * JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN ("use client").
 * ============================================================
 *
 * Modul ini menyentuh kunci jawaban. Satu impor dari komponen klien akan
 * membawa seluruh kunci ke bundel browser.
 *
 * MENGAPA MODUL INI ADA:
 * Sebelumnya pemilihan soal tersebar di beberapa tempat di `play/actions.ts`,
 * dan masing-masing memutuskan sendiri harus memakai soal dari database atau
 * dari bank bawaan. Cara itu bekerja, tetapi membuat bank soal yang baru
 * dibangun tidak pernah terpakai — setiap tempat harus diubah satu per satu,
 * dan mudah ada yang terlewat.
 *
 * Modul ini menjadikan pemilihan soal SATU keputusan di satu tempat:
 *   1. Soal dari database dipakai lebih dahulu bila ada.
 *   2. Bila database kosong, dipakai bank soal bawaan.
 *   3. Soal lama (SEED_QUESTIONS) tetap disertakan agar misi yang sudah ada
 *      tidak rusak.
 */

import { ANSWER_KEYS, SEED_EXPLANATIONS } from "@/lib/game/answer-keys.server";
import { SEMUA_KUNCI_BANK } from "@/lib/game/bank/answer-keys.server";
import {
  BAHASA_INDONESIA_EXPLANATIONS,
  BAHASA_INDONESIA_QUESTIONS,
} from "@/lib/game/bank/bahasa-indonesia";
import {
  BAHASA_INGGRIS_EXPLANATIONS,
  BAHASA_INGGRIS_QUESTIONS,
} from "@/lib/game/bank/bahasa-inggris";
import {
  IPA_IPAS_EXPLANATIONS,
  IPA_IPAS_QUESTIONS,
} from "@/lib/game/bank/ipa-ipas";
import { IPS_EXPLANATIONS, IPS_QUESTIONS } from "@/lib/game/bank/ips";
import {
  PENDIDIKAN_PANCASILA_EXPLANATIONS,
  PENDIDIKAN_PANCASILA_QUESTIONS,
} from "@/lib/game/bank/pendidikan-pancasila";
import {
  MAPEL_LAIN_EXPLANATIONS,
  MAPEL_LAIN_QUESTIONS,
} from "@/lib/game/bank/mapel-lain";
import {
  MATEMATIKA_EXPLANATIONS,
  MATEMATIKA_QUESTIONS,
} from "@/lib/game/bank/matematika";
import { SEED_QUESTIONS } from "@/lib/game/content";
import type { AnswerKey, Question } from "@/lib/game/types";

/**
 * Seluruh soal bawaan yang tersedia tanpa database.
 *
 * Seluruh bank mata pelajaran digabung dengan soal lama. Soal lama tetap ada
 * karena ia masih dipakai misi yang sudah berjalan, dan sebagian id-nya
 * dirujuk di tempat lain.
 *
 * Kelas 4 diambil terpisah dari modulnya sendiri karena bank kelas 4 sudah
 * dirakit di sana; menggabungkannya lewat `MATEMATIKA_QUESTIONS` akan
 * menduplikasi 985 soal dan memperlambat setiap pemuatan.
 */
export const BUILT_IN_QUESTIONS: readonly Question[] = [
  ...SEED_QUESTIONS,
  ...MATEMATIKA_QUESTIONS,
  ...BAHASA_INDONESIA_QUESTIONS,
  ...BAHASA_INGGRIS_QUESTIONS,
  ...IPA_IPAS_QUESTIONS,
  ...IPS_QUESTIONS,
  ...PENDIDIKAN_PANCASILA_QUESTIONS,
  ...MAPEL_LAIN_QUESTIONS,
];

/**
 * Pembahasan disimpan di server dan hanya dikirim setelah jawaban dinilai.
 * Peta ini juga mencakup soal seed lama yang tidak berasal dari generator bank.
 */
export const BUILT_IN_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = {
  ...MATEMATIKA_EXPLANATIONS,
  ...BAHASA_INDONESIA_EXPLANATIONS,
  ...BAHASA_INGGRIS_EXPLANATIONS,
  ...IPA_IPAS_EXPLANATIONS,
  ...IPS_EXPLANATIONS,
  ...PENDIDIKAN_PANCASILA_EXPLANATIONS,
  ...MAPEL_LAIN_EXPLANATIONS,
  ...SEED_EXPLANATIONS,
};

/**
 * Seluruh kunci jawaban bawaan.
 *
 * Bank digabung dengan kunci lama. Bila ada id yang sama, kunci bank yang
 * dipakai — bank soal adalah sumber yang lebih baru dan lebih terpercaya.
 */
const BUILT_IN_KEYS: Readonly<Record<string, AnswerKey>> = (() => {
  const merged: Record<string, AnswerKey> = {};
  // Soal lama didaftarkan lebih dahulu, lalu seluruh bank soal menimpanya.
  // Bank soal adalah sumber yang lebih baru dan lebih terpercaya.
  for (const key of ANSWER_KEYS) merged[key.questionId] = key;
  Object.assign(merged, SEMUA_KUNCI_BANK);
  return merged;
})();

/** Mencari kunci jawaban sebuah soal, dari sumber mana pun. */
export function findAnswerKey(questionId: string): AnswerKey | undefined {
  return BUILT_IN_KEYS[questionId];
}

/** Mencari soal berdasarkan id, dari sumber mana pun. */
export function findBuiltInQuestion(questionId: string): Question | undefined {
  return BUILT_IN_QUESTIONS.find((q) => q.id === questionId);
}

/** Mengambil pembahasan hanya dari sisi server. */
export function findBuiltInExplanation(questionId: string) {
  return BUILT_IN_EXPLANATIONS[questionId];
}

/** Jawaban benar dalam bentuk teks untuk ditampilkan setelah penilaian. */
export function findCorrectAnswerText(questionId: string): string | null {
  const question = findBuiltInQuestion(questionId);
  const key = findAnswerKey(questionId);
  if (!question || !key) return null;

  if (key.correctOptionId) {
    return question.options.find((option) => option.id === key.correctOptionId)?.text ?? null;
  }

  return key.acceptedAnswers?.[0] ?? null;
}

/**
 * Memilih kumpulan soal yang akan dipakai satu sesi permainan.
 *
 * ============================================================
 * TANGGA FALLBACK — DAN MENGAPA IA PERLU
 * ============================================================
 *
 * Kode lama memilih soal dengan aturan "pakai soal database bila ada, kalau
 * tidak pakai SELURUH soal bawaan". Akibatnya, anak kelas 4 yang memilih
 * Bahasa Inggris — mapel yang memang sah untuk kelas 4, tetapi belum punya
 * soal — disuguhi soal Bahasa Inggris KELAS 7. Soal itu tidak salah secara
 * bahasa, tetapi jauh di luar jenjangnya.
 *
 * Menyaring dengan benar lalu mengembalikan kosong juga bukan jawaban: kolam
 * kosong berarti permainan tidak dapat dimainkan sama sekali. Karena itu
 * dipakai tangga, dari yang paling tepat ke yang paling longgar:
 *
 *   1. Soal database — sumber yang dapat diperbarui tanpa merilis ulang.
 *   2. Bawaan yang cocok JENJANG dan MAPEL — pilihan terbaik.
 *   3. Bawaan yang cocok JENJANG saja — tingkatnya tetap benar, mapelnya
 *      meleset. Jauh lebih baik daripada meleset jenjangnya.
 *   4. Bawaan yang cocok MAPEL saja — mapelnya benar, tingkatnya meleset.
 *   5. Seluruh bawaan — jaring pengaman terakhir, tidak pernah kosong.
 *
 * Jenjang didahulukan daripada mapel pada langkah 3 dan 4 karena soal yang
 * terlalu sulit atau terlalu mudah membuat anak berhenti mencoba, sedangkan
 * mapel yang meleset masih dapat dikerjakan.
 */
export function selectQuestionPool(
  dbQuestions: readonly Question[],
  filter: { grade?: number; subjectId?: string } = {}
): readonly Question[] {
  if (dbQuestions.length > 0) {
    return dbQuestions;
  }

  const { grade, subjectId } = filter;

  const cocokJenjangMapel = BUILT_IN_QUESTIONS.filter(
    (q) =>
      (grade === undefined || q.grade === grade) &&
      (subjectId === undefined || q.subjectId === subjectId)
  );
  if (cocokJenjangMapel.length > 0) return cocokJenjangMapel;

  const cocokJenjang = BUILT_IN_QUESTIONS.filter(
    (q) => grade === undefined || q.grade === grade
  );
  if (cocokJenjang.length > 0) return cocokJenjang;

  const cocokMapel = BUILT_IN_QUESTIONS.filter(
    (q) => subjectId === undefined || q.subjectId === subjectId
  );
  if (cocokMapel.length > 0) return cocokMapel;

  // Tidak pernah kosong. Kolam kosong akan membuat permainan tidak dapat
  // dimainkan, dan itu lebih buruk daripada soal yang kurang tepat.
  return BUILT_IN_QUESTIONS;
}
