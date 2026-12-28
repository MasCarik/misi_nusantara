/**
 * POLA SOAL MATEMATIKA KELAS 7 — BILANGAN BULAT, PECAHAN, ALJABAR DASAR.
 *
 * Melayani tujuan:
 *   mtk-7-bilangan-bulat-negatif — operasi bilangan bulat dan pecahan
 *   mtk-7-aljabar-dasar         — bentuk aljabar dan penyederhanaannya
 *
 * MENGAPA KELAS 7 MENJADI JEMBATAN YANG PENTING:
 * Di SD, jawaban selalu berupa angka. Di SMP, jawaban dapat berupa BENTUK yang
 * memuat huruf. Peralihan inilah yang paling banyak membuat anak tertinggal:
 * mereka masih mencari "hasil akhir" berupa angka, padahal yang diminta sudah
 * berupa bentuk aljabar. Pengecoh di sini dibangun dari kebiasaan itu.
 */

import type { BankEntry, QuestionFamily } from "../types";
import { choices } from "../choices";

function n(value: number): string {
  // `(-0).toLocaleString("id-ID")` menghasilkan "-0", sedangkan
  // `String(-0)` menghasilkan "0". Perbedaan itu memunculkan pilihan jawaban
  // berbunyi "-0" pada soal yang jawabannya nol — pilihan yang tidak berarti
  // apa pun, dan bila jawaban benarnya "0", keduanya menjadi kembar.
  if (value === 0) return "0";
  return value.toLocaleString("id-ID");
}

function des(value: number): string {
  if (value === 0) return "0";
  return value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

function bil(value: number): string {
  if (value === 0) return "0";
  return value < 0 ? `−${n(Math.abs(value))}` : n(value);
}


function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

/** Menyusun bentuk aljabar seperti "3x + 6" atau "2x − 4". */
function aljabar(koefisien: number, konstanta: number, variabel = "x"): string {
  const bagianX =
    koefisien === 0
      ? ""
      : koefisien === 1
        ? variabel
        : koefisien === -1
          ? `−${variabel}`
          : `${koefisien}${variabel}`;
  if (konstanta === 0) return bagianX || "0";
  if (!bagianX) return String(konstanta);
  return konstanta > 0 ? `${bagianX} + ${konstanta}` : `${bagianX} − ${Math.abs(konstanta)}`;
}

// ============================================================
// BILANGAN BULAT DAN PECAHAN
// ============================================================

const bilanganBulat: QuestionFamily = {
  id: "mtk7-bilangan-bulat",
  subjectId: "matematika",
  grade: 7,
  objectiveId: "mtk-7-bilangan-bulat-negatif",
  type: "multiple_choice",
  count: 80,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 15 : difficulty <= 4 ? 40 : 90;
    const a = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
    const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);

    const bentuk = rng.int(4);
    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      correct = a - b;
      prompt = `${bil(a)} − ${bil(b)} = ?`;
      // Pengecoh: mengurangi tanpa mengubah tanda — kekeliruan paling khas.
      pengecoh = [a + b, Math.abs(a) - Math.abs(b), -correct];
      explanation =
        `Mengurangi ${bil(b)} sama dengan MENAMBAH lawannya, yaitu ${bil(-b)}. ` +
        `Jadi ${bil(a)} − (${bil(b)}) = ${bil(a)} + (${bil(-b)}) = ${bil(correct)}. ` +
        `Mengurangi bilangan negatif berarti bergerak KE KANAN pada garis ` +
        `bilangan — hasilnya justru bertambah.`;
      hint = `Mengurangi sama dengan menambah lawannya: ${bil(a)} + ${bil(-b)}.`;
    } else if (bentuk === 1) {
      correct = a * b;
      prompt = `${bil(a)} × ${bil(b)} = ?`;
      pengecoh = [-correct, Math.abs(a) * Math.abs(b) + 1, Math.abs(a) + Math.abs(b)];
      const bedaTanda = a < 0 !== b < 0;
      explanation =
        `Kalikan angkanya lebih dahulu: ${n(Math.abs(a))} × ${n(Math.abs(b))} = ` +
        `${n(Math.abs(correct))}. Lalu tentukan tandanya: ` +
        `${bedaTanda ? "tanda BERBEDA menghasilkan NEGATIF" : "tanda SAMA menghasilkan POSITIF"}, ` +
        `sehingga hasilnya ${bil(correct)}.`;
      hint = `Kalikan angkanya dulu, baru tentukan tandanya.`;
    } else if (bentuk === 2) {
      // Pembagian bilangan bulat. Kedua tanda diundi agar anak berlatih
      // KEDUA aturan tanda, bukan hanya satu.
      const p = rng.range(1, difficulty <= 2 ? 6 : 9);
      const q = rng.range(2, difficulty <= 2 ? 6 : 9);
      const pembilang = p * q;
      const tandaPembilang = rng.chance(0.5) ? -1 : 1;
      const tandaPenyebut = rng.chance(0.5) ? -1 : 1;
      correct = p * tandaPembilang * tandaPenyebut;
      const pembilangTeks = bil(pembilang * tandaPembilang);
      const penyebutTeks = bil(q * tandaPenyebut);

      prompt = `${pembilangTeks} : ${penyebutTeks} = ?`;
      pengecoh = [-correct, p + q, pembilang - q];

      const bedaTanda = tandaPembilang !== tandaPenyebut;
      explanation =
        `Bagi angkanya lebih dahulu: ${n(pembilang)} : ${n(q)} = ${p}. ` +
        `Pembagian mengikuti aturan tanda yang SAMA dengan perkalian: ` +
        `${bedaTanda ? "tanda BERBEDA menghasilkan NEGATIF" : "tanda SAMA menghasilkan POSITIF"}, ` +
        `sehingga hasilnya ${bil(correct)}.`;
      hint = `Bagi angkanya, lalu tentukan tandanya seperti pada perkalian.`;
    } else {
      const penyebut = rng.pick([2, 3, 4, 5, 6, 8]);
      const p1 = rng.range(1, penyebut - 1);
      const p2 = rng.range(1, penyebut - 1);
      const jumlah = p1 + p2;
      correct = jumlah;
      prompt = `${p1}/${penyebut} + ${p2}/${penyebut} = ? (tulis pembilangnya saja)`;
      pengecoh = [jumlah + penyebut, p1 * p2, penyebut];
      explanation =
        `Penyebutnya SUDAH SAMA, jadi cukup jumlahkan pembilangnya: ` +
        `${p1} + ${p2} = ${jumlah}, sehingga hasilnya ${jumlah}/${penyebut}` +
        `${jumlah > penyebut ? ` atau ${jumlah - penyebut} ${penyebut}/${penyebut}` : ""}. ` +
        `Penyebut TIDAK dijumlahkan — itu kekeliruan yang paling sering.`;
      hint = `Penyebutnya sama, jadi jumlahkan pembilangnya saja.`;
    }

    const { options, correctId } = choices(rng, bil(correct), pengecoh.map(bil));

    return {
      question: {
        id: `mtk7-bilangan-bulat-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-7-bilangan-bulat-negatif",
        subjectId: "matematika",
        grade: 7,
        explanation,
        hint,
      },
      key: { questionId: `mtk7-bilangan-bulat-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ALJABAR DASAR
// ============================================================

const aljabarDasar: QuestionFamily = {
  id: "mtk7-aljabar",
  subjectId: "matematika",
  grade: 7,
  objectiveId: "mtk-7-aljabar-dasar",
  type: "multiple_choice",
  count: 75,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 9 : difficulty <= 4 ? 15 : 25;
    const bentuk = rng.int(3);

    let prompt: string;
    let correct: string;
    let pengecoh: string[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      // Menyederhanakan dengan menggabungkan suku sejenis.
      const a1 = rng.range(2, batas);
      const a2 = rng.range(2, batas);
      const c1 = rng.range(1, batas);
      const c2 = rng.range(1, batas);
      correct = aljabar(a1 + a2, c1 + c2);
      prompt = `${aljabar(a1, c1)} + ${aljabar(a2, c2)} = ?`;
      // Pengecoh: menjumlahkan suku yang TIDAK sejenis (x dengan konstanta).
      pengecoh = [
        aljabar(a1 + a2 + c1 + c2, 0),
        aljabar(a1 * a2, c1 * c2),
        aljabar(a1 + a2, c1 - c2),
      ];
      explanation =
        `Gabungkan SUKU SEJENIS: yang memuat x dijumlahkan dengan yang memuat x ` +
        `(${a1}x + ${a2}x = ${a1 + a2}x), dan konstantanya dengan konstanta ` +
        `(${c1} + ${c2} = ${c1 + c2}). Hasilnya ${correct}. ` +
        `Suku x dan konstanta TIDAK dapat digabung — ${a1 + a2}x berarti ` +
        `${a1 + a2} buah x, sedangkan ${c1 + c2} adalah bilangan biasa.`;
      hint = `Gabungkan yang memuat x dengan yang memuat x, dan angka dengan angka.`;
    } else if (bentuk === 1) {
      // Sifat distributif.
      const k = rng.range(2, batas);
      const a = rng.range(1, batas);
      const c = rng.range(1, batas) * (rng.chance(0.4) ? -1 : 1);
      correct = aljabar(k * a, k * c);
      prompt = `${k}(${aljabar(a, c)}) = ?`;
      // Pengecoh: hanya mengalikan suku pertama — kekeliruan distributif khas.
      pengecoh = [
        aljabar(k * a, c),
        aljabar(k + a, k + c),
        aljabar(k * a, k * c + k),
      ];
      explanation =
        `Sifat distributif: ${k} dikalikan ke SETIAP suku di dalam kurung, ` +
        `bukan hanya yang pertama. ${k} × ${a}x = ${k * a}x, dan ` +
        `${k} × ${c} = ${k * c}. Hasilnya ${correct}. Mengalikan hanya suku ` +
        `pertama memberi ${aljabar(k * a, c)} — itu keliru.`;
      hint = `Kalikan ${k} ke setiap suku di dalam kurung, termasuk konstantanya.`;
    } else {
      // Substitusi nilai ke bentuk aljabar.
      const a = rng.range(2, batas);
      const c = rng.range(1, batas) * (rng.chance(0.4) ? -1 : 1);
      const x = rng.range(1, batas) * (rng.chance(0.3) ? -1 : 1);
      const nilai = a * x + c;
      correct = n(nilai);
      prompt = `Berapakah nilai ${aljabar(a, c)} bila x = ${bil(x)}?`;
      pengecoh = [
        n(a * x - c),
        n(a + x + c),
        n(-nilai),
      ];
      explanation =
        `Substitusikan x = ${bil(x)} ke ${aljabar(a, c)}: ` +
        `${a} × (${bil(x)}) + (${c}) = ${bil(a * x)} + ${bil(c)} = ${n(nilai)}. ` +
        `Perhatikan tanda bilangan negatif saat disubstitusikan — itulah bagian ` +
        `yang paling sering keliru.`;
      hint = `Ganti setiap x dengan ${bil(x)}, lalu hitung dengan aturan bilangan bulat.`;
    }

    const { options, correctId } = choices(rng, correct, pengecoh);

    return {
      question: {
        id: `mtk7-aljabar-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-7-aljabar-dasar",
        subjectId: "matematika",
        grade: 7,
        explanation,
        hint,
      },
      key: { questionId: `mtk7-aljabar-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// PERBANDINGAN DAN SKALA
// ============================================================

const perbandingan: QuestionFamily = {
  id: "mtk7-perbandingan",
  subjectId: "matematika",
  grade: 7,
  objectiveId: "mtk-7-perbandingan",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bentuk = rng.int(2);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      // Perbandingan senilai: mencari nilai yang belum diketahui.
      const faktor = rng.pick(difficulty <= 2 ? [2, 3, 4] : [2, 3, 4, 5, 6]);
      const a = rng.range(2, difficulty <= 2 ? 9 : 20);
      const b = rng.range(2, difficulty <= 2 ? 9 : 20);
      correct = b * faktor;
      prompt =
        `Perbandingan a : b = ${a} : ${b}. Bila nilai a menjadi ${a * faktor}, ` +
        `berapakah nilai b?`;
      // Pengecoh: menambahkan selisih alih-alih mengalikan perbandingan.
      pengecoh = [b + (a * faktor - a), a * faktor, b + faktor];
      explanation =
        `Pada perbandingan senilai, bila satu besaran dikali ${faktor}, besaran ` +
        `lainnya juga dikali ${faktor}. Jadi b = ${b} × ${faktor} = ${correct}. ` +
        `Menambahkan selisihnya (${b + (a * faktor - a)}) keliru — ` +
        `perbandingan bekerja dengan PERKALIAN, bukan penjumlahan.`;
      hint = `Cari faktornya lebih dahulu: ${a * faktor} : ${a}.`;
    } else {
      // Membagi jumlah menurut perbandingan.
      const r1 = rng.range(1, difficulty <= 2 ? 5 : 9);
      const r2 = rng.range(1, difficulty <= 2 ? 5 : 9);
      const satuan = rng.range(3, difficulty <= 2 ? 10 : 25);
      const total = (r1 + r2) * satuan;
      correct = r1 * satuan;
      prompt =
        `Sejumlah ${n(total)} dibagi dua bagian dengan perbandingan ` +
        `${r1} : ${r2}. Berapakah bagian yang PERTAMA?`;
      // Pengecoh: membagi rata, dan menukar kedua bagian.
      pengecoh = [total / 2, r2 * satuan, total / (r1 + r2)];
      explanation =
        `Jumlahkan angka perbandingannya lebih dahulu: ${r1} + ${r2} = ${r1 + r2}. ` +
        `Satu bagian perbandingan bernilai ${n(total)} : ${r1 + r2} = ` +
        `${n(satuan)}. Jadi bagian pertama = ${r1} × ${n(satuan)} = ${n(correct)}, ` +
        `dan bagian kedua = ${r2} × ${n(satuan)} = ${n(r2 * satuan)}. ` +
        `Membagi rata (${n(total / 2)}) hanya benar bila perbandingannya 1 : 1.`;
      hint = `Cari nilai satu bagian perbandingan lebih dahulu: total dibagi jumlah angka perbandingannya.`;
    }

    const { options, correctId } = choices(rng, des(correct), pengecoh.map(des));

    return {
      question: {
        id: `mtk7-perbandingan-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-7-perbandingan",
        subjectId: "matematika",
        grade: 7,
        explanation,
        hint,
      },
      key: { questionId: `mtk7-perbandingan-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT
// ============================================================

const isianBulat7: QuestionFamily = {
  id: "mtk7-isian",
  subjectId: "matematika",
  grade: 7,
  objectiveId: "mtk-7-bilangan-bulat-negatif",
  type: "short_answer",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 15 : difficulty <= 4 ? 40 : 90;
    const bentuk = rng.int(2);

    let prompt: string;
    let jawaban: number;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const a = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      jawaban = a - b;
      prompt = `Berapakah ${bil(a)} − ${bil(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Mengurangi ${bil(b)} sama dengan menambah ${bil(-b)}: ` +
        `${bil(a)} + ${bil(-b)} = ${bil(jawaban)}.`;
      hint = `Ubah pengurangan menjadi penjumlahan dengan lawannya.`;
    } else {
      const a = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      jawaban = a * b;
      prompt = `Berapakah ${bil(a)} × ${bil(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Kalikan angkanya: ${n(Math.abs(a))} × ${n(Math.abs(b))} = ` +
        `${n(Math.abs(jawaban))}. Karena tandanya ` +
        `${a < 0 !== b < 0 ? "berbeda, hasilnya negatif" : "sama, hasilnya positif"}, ` +
        `jawabannya ${bil(jawaban)}.`;
      hint = `Kalikan angkanya, lalu tentukan tandanya.`;
    }

    return {
      question: {
        id: `mtk7-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-7-bilangan-bulat-negatif",
        subjectId: "matematika",
        grade: 7,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk7-isian-${index + 1}`,
        correctOptionId: null,
        acceptedAnswers: [
          String(jawaban),
          n(jawaban),
          String(jawaban).replace("-", "−"),
          bil(jawaban),
        ],
      },
    };
  },
};

/** Pembagi bersama terbesar — dipakai keluarga pecahan bila diperlukan. */
export { gcd };

export const MATEMATIKA_K7_FAMILIES: readonly QuestionFamily[] = [
  bilanganBulat,
  aljabarDasar,
  perbandingan,
  isianBulat7,
];
