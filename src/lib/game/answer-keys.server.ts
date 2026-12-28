/**
 * FACADE KUNCI JAWABAN — HANYA UNTUK SERVER.
 *
 * Daftar resmi soal, kunci, dan pembahasan bank berada di
 * `bank/catalog.server.ts`. Berkas ini mempertahankan nama impor lama agar
 * pemanggil yang sudah ada tetap berfungsi.
 * JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN.
 */

export { ANSWER_KEYS, SEED_EXPLANATIONS } from "./legacy-answers.server";
export {
  BUILT_IN_ANSWER_KEYS,
  BUILT_IN_EXPLANATIONS,
  BANK_ANSWER_KEYS,
  findAnswerKey,
  findCorrectAnswerText,
} from "./bank/catalog.server";
