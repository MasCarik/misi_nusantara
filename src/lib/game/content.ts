/**
 * Bank soal contoh untuk Misi Nusantara.
 *
 * Ini adalah data SEED untuk pengembangan dan demonstrasi, bukan kurikulum
 * lengkap. Setiap soal wajib memetakan ke tujuan pembelajaran dan mata
 * pelajaran yang sah menurut jenjangnya — validitas diperiksa di
 * `content.test.ts` memakai `isSubjectValidForGrade()`.
 *
 * ATURAN: kunci jawaban TIDAK disimpan di sini. Kunci hidup di `ANSWER_KEYS`
 * dan hanya boleh dibaca server-side. Memisahkan keduanya adalah pertahanan
 * utama agar kunci tidak ikut terkirim ke browser.
 */

import type { AnswerKey, Question } from "./types";

export const SEED_QUESTIONS: readonly Question[] = [
  {
    id: "mtk-4-pecahan-1",
    type: "multiple_choice",
    difficulty: 2,
    prompt: "Pecahan mana yang senilai dengan 1/2?",
    options: [
      { id: "a", text: "2/4" },
      { id: "b", text: "1/3" },
      { id: "c", text: "2/3" },
      { id: "d", text: "3/4" },
    ],
    objectiveId: "mtk-4-pecahan",
    subjectId: "matematika",
    grade: 4,
  },
  {
    id: "mtk-4-pecahan-2",
    type: "short_answer",
    difficulty: 3,
    prompt: "Berapa hasil dari 1/4 + 2/4? Tulis dalam bentuk paling sederhana.",
    options: [],
    objectiveId: "mtk-4-pecahan",
    subjectId: "matematika",
    grade: 4,
  },
  {
    id: "mtk-7-bilangan-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt: "Manakah yang merupakan bilangan prima?",
    options: [
      { id: "a", text: "21" },
      { id: "b", text: "29" },
      { id: "c", text: "33" },
      { id: "d", text: "39" },
    ],
    objectiveId: "mtk-7-bilangan-bulat",
    subjectId: "matematika",
    grade: 7,
  },
  {
    id: "bi-4-idepokok-1",
    type: "multiple_choice",
    difficulty: 2,
    prompt:
      "Dalam sebuah paragraf, kalimat yang memuat inti pembicaraan disebut…",
    options: [
      { id: "a", text: "kalimat utama" },
      { id: "b", text: "kalimat penjelas" },
      { id: "c", text: "kalimat perintah" },
      { id: "d", text: "kalimat tanya" },
    ],
    objectiveId: "bi-4-ide-pokok",
    subjectId: "bahasa-indonesia",
    grade: 4,
  },
  {
    id: "bi-4-idepokok-2",
    type: "true_false",
    difficulty: 1,
    prompt: "Kalimat penjelas berfungsi menguraikan kalimat utama.",
    options: [
      { id: "a", text: "Benar" },
      { id: "b", text: "Salah" },
    ],
    objectiveId: "bi-4-ide-pokok",
    subjectId: "bahasa-indonesia",
    grade: 4,
  },
  {
    id: "ipas-4-siklusair-1",
    type: "multiple_choice",
    difficulty: 2,
    prompt:
      "Perubahan air menjadi uap air karena pemanasan matahari disebut…",
    options: [
      { id: "a", text: "penguapan" },
      { id: "b", text: "pengembunan" },
      { id: "c", text: "penyerapan" },
      { id: "d", text: "pembekuan" },
    ],
    objectiveId: "ipas-4-siklus-air",
    subjectId: "ipas",
    grade: 4,
  },
  {
    id: "ipas-5-komodo-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt:
      "Hewan endemik Indonesia yang hanya hidup alami di Nusa Tenggara dan termasuk spesies dilindungi adalah…",
    options: [
      { id: "a", text: "Komodo" },
      { id: "b", text: "Gajah Sumatera" },
      { id: "c", text: "Orangutan" },
      { id: "d", text: "Badak Jawa" },
    ],
    objectiveId: "ipas-5-flora-fauna-nusantara",
    subjectId: "ipas",
    grade: 5,
    contextRef: "species-komodo",
  },
  {
    id: "ipas-6-batik-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt:
      "Kain tradisional Indonesia yang diakui UNESCO sebagai Warisan Budaya Takbenda adalah…",
    options: [
      { id: "a", text: "Batik" },
      { id: "b", text: "Ulos" },
      { id: "c", text: "Songket" },
      { id: "d", text: "Tenun Ikat" },
    ],
    objectiveId: "ipas-6-budaya-nusantara",
    subjectId: "ipas",
    grade: 6,
    contextRef: "cultural-batik",
  },
  {
    id: "ipa-7-suhu-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt: "Satuan Sistem Internasional (SI) untuk suhu adalah…",
    options: [
      { id: "a", text: "Kelvin" },
      { id: "b", text: "Celsius" },
      { id: "c", text: "Fahrenheit" },
      { id: "d", text: "Reamur" },
    ],
    objectiveId: "ipa-7-suhu-kalor",
    subjectId: "ipa",
    grade: 7,
  },
  {
    id: "ipa-7-suhu-2",
    type: "true_false",
    difficulty: 2,
    prompt:
      "Air murni mendidih pada suhu 100 derajat Celsius pada tekanan 1 atmosfer.",
    options: [
      { id: "a", text: "Benar" },
      { id: "b", text: "Salah" },
    ],
    objectiveId: "ipa-7-suhu-kalor",
    subjectId: "ipa",
    grade: 7,
  },
  {
    id: "ipa-8-fotosintesis-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt:
      "Organel tempat berlangsungnya fotosintesis pada sel tumbuhan adalah…",
    options: [
      { id: "a", text: "kloroplas" },
      { id: "b", text: "mitokondria" },
      { id: "c", text: "ribosom" },
      { id: "d", text: "vakuola" },
    ],
    objectiveId: "ipa-8-fotosintesis",
    subjectId: "ipa",
    grade: 8,
  },
  {
    id: "ips-7-asean-2",
    type: "multiple_choice",
    difficulty: 3,
    prompt: "Negara anggota ASEAN yang tidak memiliki garis pantai adalah…",
    options: [
      { id: "a", text: "Laos" },
      { id: "b", text: "Kamboja" },
      { id: "c", text: "Myanmar" },
      { id: "d", text: "Vietnam" },
    ],
    objectiveId: "ips-7-kerja-sama-asean",
    subjectId: "ips",
    grade: 7,
  },
  {
    id: "ips-9-globalisasi-1",
    type: "multiple_choice",
    difficulty: 4,
    prompt:
      "Dampak positif globalisasi bagi pelaku usaha kecil di Indonesia adalah…",
    options: [
      { id: "a", text: "jangkauan pasar yang lebih luas" },
      { id: "b", text: "hilangnya pasar tradisional" },
      { id: "c", text: "melemahnya budaya lokal" },
      { id: "d", text: "ketergantungan pada impor" },
    ],
    objectiveId: "ips-9-globalisasi",
    subjectId: "ips",
    grade: 9,
  },
  {
    id: "ipa-9-listrik-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt: "Satuan kuat arus listrik dalam Sistem Internasional adalah…",
    options: [
      { id: "a", text: "ampere" },
      { id: "b", text: "volt" },
      { id: "c", text: "watt" },
      { id: "d", text: "ohm" },
    ],
    objectiveId: "ipa-9-listrik",
    subjectId: "ipa",
    grade: 9,
  },
  {
    id: "ips-7-asean-1",
    type: "multiple_choice",
    difficulty: 2,
    prompt: "ASEAN didirikan pada tahun…",
    options: [
      { id: "a", text: "1967" },
      { id: "b", text: "1945" },
      { id: "c", text: "1976" },
      { id: "d", text: "1984" },
    ],
    objectiveId: "ips-7-kerja-sama-asean",
    subjectId: "ips",
    grade: 7,
  },
  {
    id: "ips-8-kerajaan-1",
    type: "multiple_choice",
    difficulty: 4,
    prompt:
      "Kerajaan maritim Nusantara yang mencapai puncak kejayaan pada masa Hayam Wuruk adalah…",
    options: [
      { id: "a", text: "Majapahit" },
      { id: "b", text: "Sriwijaya" },
      { id: "c", text: "Mataram Kuno" },
      { id: "d", text: "Demak" },
    ],
    objectiveId: "ips-8-kerajaan-nusantara",
    subjectId: "ips",
    grade: 8,
    contextRef: "historical-majapahit",
  },
  {
    id: "bi-7-teks-1",
    type: "multiple_choice",
    difficulty: 3,
    prompt: "Teks yang berisi ajakan kepada pembaca disebut teks…",
    options: [
      { id: "a", text: "persuasi" },
      { id: "b", text: "narasi" },
      { id: "c", text: "deskripsi" },
      { id: "d", text: "eksposisi" },
    ],
    objectiveId: "bi-7-jenis-teks",
    subjectId: "bahasa-indonesia",
    grade: 7,
  },
  {
    id: "eng-7-greeting-1",
    type: "multiple_choice",
    difficulty: 1,
    prompt: "Choose the correct response: \"Good morning, how are you?\"",
    options: [
      { id: "a", text: "I am fine, thank you." },
      { id: "b", text: "I am a student." },
      { id: "c", text: "My name is Budi." },
      { id: "d", text: "I live in Jakarta." },
    ],
    objectiveId: "eng-7-greetings",
    subjectId: "bahasa-inggris",
    grade: 7,
  },
  {
    id: "eng-7-greeting-2",
    type: "true_false",
    difficulty: 2,
    prompt: "\"Nice to meet you\" is used when meeting someone for the first time.",
    options: [
      { id: "a", text: "True" },
      { id: "b", text: "False" },
    ],
    objectiveId: "eng-7-greetings",
    subjectId: "bahasa-inggris",
    grade: 7,
  },
] as const;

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

/**
 * Mengambil soal berdasarkan id tanpa menyertakan kunci jawaban.
 * Bentuk `Question` memang sudah tidak memuat kunci, jadi fungsi ini
 * mempertahankan kontrak tersebut secara eksplisit.
 */
export function getQuestionsWithoutKeys(
  ids: readonly string[]
): readonly Question[] {
  const byId = new Map(SEED_QUESTIONS.map((q) => [q.id, q]));
  return ids.flatMap((id) => {
    const question = byId.get(id);
    return question ? [question] : [];
  });
}
