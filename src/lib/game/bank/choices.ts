/**
 * PENYUSUN PILIHAN JAWABAN — dipakai seluruh bank soal.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA, DAN MENGAPA CADANGANNYA BERBEDA PER JENIS JAWABAN
 * ============================================================
 *
 * Setiap keluarga soal memerlukan empat pilihan: satu jawaban benar dan tiga
 * pengecoh. Pengecoh yang baik dibangun dari KEKELIRUAN YANG MUNGKIN TERJADI
 * ("mengalikan eksponen alih-alih menjumlahkan"), bukan dari angka acak —
 * itulah yang membuat sebuah soal mengukur pemahaman.
 *
 * Tetapi pola soal dapat keliru menyusun pengecohnya: kadang salah satu
 * pengecoh KEBETULAN sama dengan jawaban benarnya, sehingga tersaring dan
 * jumlah pilihan menjadi kurang. Karena itu diperlukan cadangan.
 *
 * CADANGAN UNTUK JAWABAN ANGKA aman: "12" dapat dinaikkan menjadi "13", "14",
 * "15" dan pilihan itu tetap masuk akal bagi anak yang sedang menghitung.
 *
 * CADANGAN UNTUK JAWABAN TEKS TIDAK PERNAH AMAN. Versi pertama cadangan ini
 * memisahkan bagian bukan-angka dari jawabannya lalu menempelkan angka di
 * belakang — cara itu menghasilkan pilihan seperti "persuasi4" atau "⁴8".
 * Bagi anak, pilihan seperti itu tidak berarti apa pun, dan langsung tampak
 * sebagai soal yang rusak. Lebih buruk lagi: ia MENJADI pengecoh, sehingga
 * soal yang seharusnya menguji pemahaman berubah menjadi soal yang dapat
 * dijawab dengan menebak mana pilihan yang tidak jelas sampahnya.
 *
 * Karena itu untuk jawaban teks, berkas ini MENOLAK menyusun cadangan dan
 * MELEMPAR KESALAHAN. Keluarga soal yang pengecohnya kurang harus gagal saat
 * bank dirakit — bukan menghasilkan soal cacat yang baru ketahuan setelah
 * dibaca anak.
 */

import type { Rng } from "./rng";

/** Satu pilihan jawaban sebagaimana tampil di layar. */
export interface Pilihan {
  readonly id: string;
  readonly text: string;
}

/**
 * Angka di dalam sebuah jawaban, beserta satuan di sekitarnya.
 *
 * Jawaban bank soal sering berbentuk "10%", "25 cm", atau "3 km" — angkanya
 * jelas dapat dihitung, tetapi ada satuan yang menempel. Cadangan yang baik
 * menaikkan ANGKANYA dan membiarkan satuannya: "10%" menjadi "11%", bukan
 * "10%4".
 *
 * Yang TIDAK dianggap satuan adalah pangkat: pada "7⁴", bagian belakangnya
 * adalah eksponen, dan menaikkannya sebagai angka akan menghasilkan sampah.
 * Pangkat ditangani `choicesPangkat` secara terpisah.
 *
 * Mengembalikan null bila tidak ada angka di dalamnya — mis. "persuasi".
 */
function bedahAngka(teks: string): { angka: number; awalan: string; akhiran: string } | null {
  const bersih = teks.replace(/−/g, "-").trim();
  // Awalan/akhiran hanya boleh berisi hal yang bukan angka dan bukan pangkat.
  const cocok = bersih.match(/^([^\d⁰¹²³⁴⁵⁶⁷⁸⁹]*)(-?[\d.,]+)([^\d⁰¹²³⁴⁵⁶⁷⁸⁹]*)$/);
  if (!cocok) return null;

  const angkaTeks = cocok[2]!.replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(angkaTeks)) return null;

  return { angka: Number(angkaTeks), awalan: cocok[1]!, akhiran: cocok[3]! };
}

/** Menyusun pilihan jawaban beserta id kuncinya. */
function rakit(
  rng: Rng,
  correct: string,
  pengecoh: readonly string[]
): { options: Pilihan[]; correctId: string } {
  const options = rng
    .shuffle([correct, ...pengecoh])
    .map((text, i) => ({ id: String.fromCharCode(97 + i), text }));
  return { options, correctId: options.find((o) => o.text === correct)!.id };
}

/**
 * Menyusun empat pilihan jawaban dari pengecoh yang diberikan.
 *
 * Pengecoh yang sama dengan jawaban benar, atau yang kembar satu sama lain,
 * dibuang lebih dahulu. Bila setelah penyaringan tersisa kurang dari tiga,
 * perilakunya bergantung pada jenis jawabannya:
 *
 *   - Jawaban ANGKA: pilihan cadangan dibuat dengan menaikkan nilainya.
 *   - Jawaban TEKS:  kesalahan dilempar, karena tidak ada cadangan yang wajar.
 */
export function choices(
  rng: Rng,
  correctValue: string | number,
  distractorTexts: readonly (string | number)[]
): { options: Pilihan[]; correctId: string } {
  const correct = String(correctValue);
  const unique: string[] = [];
  for (const d of distractorTexts) {
    const text = String(d);
    if (text !== correct && !unique.includes(text)) unique.push(text);
  }

  if (unique.length >= 3) return rakit(rng, correct, unique.slice(0, 3));

  const bedah = bedahAngka(correct);

  if (bedah === null) {
    throw new Error(
      `Jawaban "${correct}" tidak memuat angka, sehingga pilihan cadangan ` +
        `tidak dapat dibuat. Hanya tersedia ${unique.length} pengecoh yang ` +
        `sah, padahal diperlukan 3. Tambahkan pengecoh yang benar-benar ` +
        `berbeda — pilihan seperti "${correct}4" tidak berarti apa pun bagi anak.`
    );
  }

  // Cadangan untuk jawaban angka. Nilainya dinaikkan satu per satu sementara
  // satuannya dibiarkan, sehingga pilihannya tetap masuk akal.
  for (let bump = 1; bump <= 20 && unique.length < 3; bump += 1) {
    const kandidat = `${bedah.awalan}${(bedah.angka + bump).toLocaleString("id-ID")}${bedah.akhiran}`;
    if (kandidat !== correct && !unique.includes(kandidat)) unique.push(kandidat);
  }

  // Jawaban angka yang ekstrem tetap dapat kehabisan cadangan; itu pertanda
  // polanya kurang bervariasi, dan harus berisik, bukan didiamkan.
  if (unique.length < 3) {
    throw new Error(
      `Jawaban "${correct}" hanya menghasilkan ${unique.length} pengecoh yang ` +
        `sah, padahal diperlukan 3. Polanya perlu pengecoh yang lebih beragam.`
    );
  }

  return rakit(rng, correct, unique.slice(0, 3));
}

/**
 * Menyusun pilihan jawaban bila pengecohnya HARUS berbentuk pangkat.
 *
 * Soal bilangan berpangkat menuntut pilihannya juga berbentuk pangkat ("7⁴"),
 * bukan hasil hitungnya. Cadangan angka biasa akan menghasilkan pilihan
 * seperti "⁴8" — sisa dari menempelkan angka di belakang lambang pangkat.
 * Karena itu yang dinaikkan di sini adalah EKSPONENNYA.
 */
const SUPERSCRIPT_TERBACA: Readonly<Record<string, number>> = {
  "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4,
  "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9,
};

const SUPERSCRIPT_TULIS: Readonly<Record<string, string>> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
};

function pangkat(basis: string, eksponen: number): string {
  return `${basis}${String(eksponen)
    .split("")
    .map((c) => SUPERSCRIPT_TULIS[c] ?? c)
    .join("")}`;
}

export function choicesPangkat(
  rng: Rng,
  correctValue: string | number,
  distractorTexts: readonly (string | number)[]
): { options: Pilihan[]; correctId: string } {
  const correct = String(correctValue);
  const unique: string[] = [];
  for (const d of distractorTexts) {
    const text = String(d);
    if (text !== correct && !unique.includes(text)) unique.push(text);
  }

  if (unique.length >= 3) return rakit(rng, correct, unique.slice(0, 3));

  const cocok = correct.match(/^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
  if (!cocok) {
    throw new Error(
      `Jawaban "${correct}" bukan bentuk pangkat, sehingga cadangan pangkat ` +
        `tidak dapat dibuat. Hanya tersedia ${unique.length} pengecoh sah.`
    );
  }

  const basis = cocok[1]!;
  const eksponen = Number(
    [...cocok[2]!].map((c) => SUPERSCRIPT_TERBACA[c] ?? 0).join("")
  );
  for (let bump = 1; bump <= 20 && unique.length < 3; bump += 1) {
    const kandidat = pangkat(basis, eksponen + bump);
    if (kandidat !== correct && !unique.includes(kandidat)) unique.push(kandidat);
  }

  if (unique.length < 3) {
    throw new Error(
      `Jawaban "${correct}" hanya menghasilkan ${unique.length} pengecoh pangkat.`
    );
  }

  return rakit(rng, correct, unique.slice(0, 3));
}
