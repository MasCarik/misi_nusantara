/**
 * KUNCI JAWABAN BANK SOAL — HANYA UNTUK SERVER.
 *
 * ============================================================
 * JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN ("use client").
 * ============================================================
 *
 * Modul ini memuat SELURUH kunci jawaban bank soal. Bila satu komponen klien
 * mengimpornya, seluruh kunci akan ikut ke bundel browser dan dapat dibaca
 * siapa pun — dan bank soal ini, yang dibangun untuk mengukur capaian, menjadi
 * tidak berarti sama sekali.
 *
 * Pemisahan ini disengaja: soal hidup di `matematika-k4.ts` (aman dikirim ke
 * klien), kunci hidup di sini (server saja). Kesalahan mengimpor menjadi
 * mencolok, bukan kebocoran yang tidak terlihat.
 *
 * `bank-server.guard.test.ts` memindai seluruh berkas klien dan gagal bila ada
 * yang mengimpor modul ini.
 */

import { assembleBank } from "./assemble";
import { MATEMATIKA_FAMILIES } from "./matematika";
import { BAHASA_INDONESIA_BANK_ENTRIES } from "./bahasa-indonesia";
import { BAHASA_INGGRIS_BANK_ENTRIES } from "./bahasa-inggris";
import { IPA_IPAS_BANK_ENTRIES } from "./ipa-ipas";
import { IPS_BANK_ENTRIES } from "./ips";
import { PENDIDIKAN_PANCASILA_BANK_ENTRIES } from "./pendidikan-pancasila";
import { MAPEL_LAIN_BANK_ENTRIES } from "./mapel-lain";
import type { AnswerKey } from "@/lib/game/types";

const BANK = assembleBank(MATEMATIKA_FAMILIES);

/**
 * Seluruh kunci jawaban bank soal, SELURUH JENJANG.
 *
 * Disusun sebagai peta id → kunci agar pencarian saat penilaian berlangsung
 * berjalan dalam waktu tetap, bukan menelusuri seluruh bank setiap kali anak
 * menjawab.
 *
 * ============================================================
 * PERNAH HANYA KELAS 4 — DAN AKIBATNYA 1.415 SOAL TIDAK DAPAT DINILAI
 * ============================================================
 *
 * Versi pertama berkas ini merakit `MATEMATIKA_K4_FAMILIES` saja. Ketika kelas
 * 5 sampai 9 ditambahkan, soal-soalnya disambungkan ke `question-pool.server.ts`
 * tetapi KUNCINYA tidak pernah ikut didaftarkan di sini.
 *
 * Akibatnya bukan kesalahan yang terlihat: soal kelas 5–9 tetap tampil dan
 * tetap dapat dijawab anak, tetapi setiap jawaban dinilai "tidak ada kunci".
 * Soal yang tidak dapat dinilai lebih buruk daripada soal yang tidak ada —
 * anak mengerjakannya dengan sungguh-sungguh, lalu tidak diberi tahu apa pun.
 *
 * Menyambungkan kunci di SATU tempat ini, bukan di tiap tempat pemakaian,
 * membuat kekeliruan seperti itu mustahil terulang untuk mata pelajaran
 * berikutnya: menambah keluarga soal ke `matematika.ts` otomatis menambah
 * kuncinya di sini.
 */
export const MATEMATIKA_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    BANK.entries.map((entry) => [entry.question.id, entry.key])
  );

/**
 * Nama lama, dipertahankan agar pemanggil yang sudah ada tidak rusak.
 *
 * @deprecated Gunakan `MATEMATIKA_ANSWER_KEYS`, yang mencakup seluruh jenjang.
 */
export const MATEMATIKA_K4_ANSWER_KEYS = MATEMATIKA_ANSWER_KEYS;

/**
 * Kunci jawaban bank Bahasa Indonesia.
 *
 * Diambil dari `BAHASA_INDONESIA_BANK_ENTRIES`, yang sudah dirakit modulnya.
 * Merakit ulang di sini akan membuang waktu dan berisiko menghasilkan urutan
 * berbeda dari yang dipakai penyusun soal.
 */
export const BAHASA_INDONESIA_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    BAHASA_INDONESIA_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/** Kunci jawaban bank Bahasa Inggris. */
export const BAHASA_INGGRIS_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    BAHASA_INGGRIS_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/** Kunci jawaban bank IPA dan IPAS. */
export const IPA_IPAS_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    IPA_IPAS_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/** Kunci jawaban bank IPS. */
export const IPS_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    IPS_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/** Kunci jawaban bank Pendidikan Pancasila. */
export const PENDIDIKAN_PANCASILA_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    PENDIDIKAN_PANCASILA_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/** Kunci jawaban bank Bahasa Daerah, Seni Budaya, dan PJOK. */
export const MAPEL_LAIN_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    MAPEL_LAIN_BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

/**
 * Seluruh kunci jawaban bank, dari semua mata pelajaran.
 *
 * Disusun dengan menelusuri setiap sumber satu per satu. Cara ini sengaja
 * dipilih alih-alih peta bertingkat, supaya menambahkan mata pelajaran baru
 * hanya perlu menambah SATU baris di sini — dan baris itu tidak mungkin
 * terlewat tanpa terlihat.
 */
export const SEMUA_KUNCI_BANK: Readonly<Record<string, AnswerKey>> = {
  ...MATEMATIKA_ANSWER_KEYS,
  ...BAHASA_INDONESIA_ANSWER_KEYS,
  ...BAHASA_INGGRIS_ANSWER_KEYS,
  ...IPA_IPAS_ANSWER_KEYS,
  ...IPS_ANSWER_KEYS,
  ...PENDIDIKAN_PANCASILA_ANSWER_KEYS,
  ...MAPEL_LAIN_ANSWER_KEYS,
};

/** Mengambil kunci satu soal, dari mata pelajaran mana pun. */
export function bankAnswerKey(questionId: string): AnswerKey | undefined {
  return SEMUA_KUNCI_BANK[questionId];
}

/**
 * Menggabungkan kunci bank dengan kunci bank soal lama.
 *
 * Bank soal lama (`answer-keys.server.ts`) tetap dipakai oleh soal bawaan yang
 * jumlahnya sedikit. Menggabungkannya di sini berarti penilaian tidak perlu
 * tahu dari mana sebuah soal berasal — ia cukup mencari kuncinya.
 */
export function mergeAnswerKeys(
  ...sources: readonly Readonly<Record<string, AnswerKey>>[]
): Readonly<Record<string, AnswerKey>> {
  return Object.assign({}, ...sources);
}
