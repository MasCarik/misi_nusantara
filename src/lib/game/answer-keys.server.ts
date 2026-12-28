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

/** Pembahasan untuk soal seed lama yang tetap dipakai sebagai fallback. */
export const SEED_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = {
  "mtk-4-pecahan-1": {
    explanation: "Pecahan senilai didapat dengan mengalikan pembilang dan penyebut dengan bilangan yang sama. Jika 1/2 dikalikan 2/2, hasilnya 2/4.",
    hint: "Kalikan pembilang dan penyebut dengan angka yang sama.",
  },
  "mtk-4-pecahan-2": {
    explanation: "Penyebutnya sama, jadi jumlahkan pembilangnya: 1 + 2 = 3. Penyebut 4 tetap, sehingga hasil paling sederhana adalah 3/4.",
    hint: "Jika penyebut sama, jumlahkan pembilang dan pertahankan penyebut.",
  },
  "mtk-7-bilangan-1": {
    explanation: "Bilangan prima hanya memiliki dua faktor positif: 1 dan dirinya sendiri. Angka 29 tidak habis dibagi bilangan lain selain 1 dan 29.",
    hint: "Periksa apakah bilangan itu habis dibagi 2, 3, atau 5.",
  },
  "bi-4-idepokok-1": {
    explanation: "Kalimat utama memuat inti pembicaraan paragraf. Kalimat penjelas hanya menguraikan atau memberi contoh untuk inti tersebut.",
    hint: "Cari kalimat yang merangkum inti paragraf.",
  },
  "bi-4-idepokok-2": {
    explanation: "Kalimat penjelas memberi rincian, alasan, atau contoh yang mendukung kalimat utama. Karena itu pernyataan tersebut benar.",
    hint: "Kalimat penjelas mendukung gagasan utama dengan rincian.",
  },
  "ipas-4-siklusair-1": {
    explanation: "Panas matahari mengubah air cair menjadi uap. Perubahan dari cair menjadi gas ini disebut penguapan atau evaporasi.",
    hint: "Pikirkan perubahan air saat dipanaskan.",
  },
  "ipas-5-komodo-1": {
    explanation: "Komodo hidup alami di beberapa pulau Nusa Tenggara, terutama Komodo, Rinca, dan Flores. Sebaran alaminya terbatas di wilayah itu.",
    hint: "Hewan ini menjadi nama salah satu pulau di Nusa Tenggara.",
  },
  "ipas-6-batik-1": {
    explanation: "Batik adalah warisan budaya Indonesia yang dibuat dengan teknik perintang warna menggunakan malam atau lilin pada kain.",
    hint: "Kain ini dikenal dengan motif yang dibuat memakai malam.",
  },
  "ipa-7-suhu-1": {
    explanation: "Kelvin adalah satuan suhu dalam Sistem Internasional. Celsius lebih umum dipakai sehari-hari, tetapi bukan satuan dasar SI untuk suhu.",
    hint: "Satuan SI untuk suhu tidak memakai simbol derajat.",
  },
  "ipa-7-suhu-2": {
    explanation: "Pada tekanan 1 atmosfer, air murni mendidih pada 100 derajat Celsius. Tekanan yang berbeda dapat mengubah titik didih.",
    hint: "Ingat titik didih air pada tekanan udara normal.",
  },
  "ipa-8-fotosintesis-1": {
    explanation: "Kloroplas mengandung klorofil yang menangkap energi cahaya. Di organel inilah tumbuhan menjalankan fotosintesis.",
    hint: "Cari organel sel tumbuhan yang mengandung klorofil.",
  },
  "ips-7-asean-2": {
    explanation: "Laos tidak memiliki garis pantai karena wilayahnya dikelilingi daratan negara lain. Kamboja, Myanmar, dan Vietnam memiliki pantai.",
    hint: "Negara ini berada di kawasan daratan Asia Tenggara.",
  },
  "ips-9-globalisasi-1": {
    explanation: "Teknologi dan perdagangan lintas negara memungkinkan usaha kecil menjangkau pembeli di wilayah yang lebih luas, termasuk pasar luar negeri.",
    hint: "Pikirkan peluang usaha untuk menemukan pembeli baru.",
  },
  "ipa-9-listrik-1": {
    explanation: "Kuat arus menunjukkan banyaknya muatan listrik yang mengalir tiap waktu. Satuan SI-nya adalah ampere; volt untuk tegangan dan ohm untuk hambatan.",
    hint: "Satuan ini dinamai dari ilmuwan André-Marie Ampère.",
  },
  "ips-7-asean-1": {
    explanation: "ASEAN berdiri pada 8 Agustus 1967 melalui Deklarasi Bangkok yang ditandatangani lima negara pendiri.",
    hint: "ASEAN berdiri sebelum dekade 1970-an.",
  },
  "ips-8-kerajaan-1": {
    explanation: "Majapahit mencapai puncak kejayaan pada masa Raja Hayam Wuruk, dengan dukungan Patih Gajah Mada dalam pemerintahan dan perluasan pengaruh.",
    hint: "Raja ini memerintah bersama Patih Gajah Mada.",
  },
  "bi-7-teks-1": {
    explanation: "Teks persuasi memakai alasan dan ajakan untuk memengaruhi pembaca agar menerima pendapat atau melakukan sesuatu.",
    hint: "Jenis teks ini berusaha meyakinkan atau mengajak pembaca.",
  },
  "eng-7-greeting-1": {
    explanation: "Pertanyaan “How are you?” menanyakan kabar. Respons yang sesuai menyatakan keadaan, seperti “I am fine, thank you.”",
    hint: "Jawab dengan menyampaikan keadaanmu.",
  },
  "eng-7-greeting-2": {
    explanation: "“Nice to meet you” adalah ungkapan sopan saat berkenalan dengan seseorang untuk pertama kali.",
    hint: "Ungkapan ini digunakan ketika baru berkenalan.",
  },
};
