/**
 * Kunci jawaban — HANYA UNTUK SERVER.
 *
 * ============================================================
 * JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN ("use client").
 * ============================================================
 *
 * Kunci jawaban sengaja dipisahkan dari bank soal. Bila kunci berada di file
 * yang sama dengan soal, satu impor dari komponen klien akan membawa seluruh
 * kunci ke bundel browser — dan siapa pun dapat membaca seluruh jawaban dari
 * bank soal. Pemisahan ini membuat kesalahan tersebut menjadi impor yang
 * mencolok, bukan kebocoran yang tidak terlihat.
 *
 * `answer-keys.guard.test.ts` memindai seluruh berkas klien dan gagal bila ada
 * yang mengimpor modul ini.
 */

import type { AnswerKey } from "./types";

/**
 * Kunci jawaban — HANYA BOLEH DIBACA SERVER-SIDE.
 *
 * Jangan pernah mengimpor modul ini dari komponen klien ("use client").
 * Untuk mengambil soal tanpa kunci, gunakan `getQuestionsWithoutKeys()`.
 */
export const ANSWER_KEYS: readonly AnswerKey[] = [
  { questionId: "mtk-4-pecahan-1", correctOptionId: "a" },
  {
    questionId: "mtk-4-pecahan-2",
    correctOptionId: null,
    acceptedAnswers: ["3/4", "tiga per empat"],
  },
  { questionId: "mtk-7-bilangan-1", correctOptionId: "b" },
  { questionId: "bi-4-idepokok-1", correctOptionId: "a" },
  { questionId: "bi-4-idepokok-2", correctOptionId: "a" },
  { questionId: "ipas-4-siklusair-1", correctOptionId: "a" },
  { questionId: "ipas-5-komodo-1", correctOptionId: "a" },
  { questionId: "ipas-6-batik-1", correctOptionId: "a" },
  { questionId: "ipa-7-suhu-1", correctOptionId: "a" },
  { questionId: "ipa-7-suhu-2", correctOptionId: "a" },
  { questionId: "ipa-8-fotosintesis-1", correctOptionId: "a" },
  { questionId: "ipa-9-listrik-1", correctOptionId: "a" },
  { questionId: "ips-7-asean-1", correctOptionId: "a" },
  { questionId: "ips-7-asean-2", correctOptionId: "a" },
  { questionId: "ips-9-globalisasi-1", correctOptionId: "a" },
  { questionId: "ips-8-kerajaan-1", correctOptionId: "a" },
  { questionId: "bi-7-teks-1", correctOptionId: "a" },
  { questionId: "eng-7-greeting-1", correctOptionId: "a" },
  { questionId: "eng-7-greeting-2", correctOptionId: "a" },
] as const;
