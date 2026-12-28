/**
 * POLA SOAL MATEMATIKA KELAS 5 — PECAHAN, DESIMAL, DAN PERSEN.
 *
 * Melayani tujuan:
 *   mtk-5-pecahan-desimal — mengoperasikan pecahan, desimal, dan persen
 *
 * MENGAPA TIGA BENTUK BILANGAN INI DISATUKAN:
 * Pecahan, desimal, dan persen adalah TIGA CARA MENULISKAN hal yang sama.
 * 1/2 = 0,5 = 50%. Anak yang menguasai pecahan tetapi tidak dapat mengubahnya
 * menjadi persen belum benar-benar memahami konsepnya — ia hanya hafal satu
 * bentuk penulisan. Karena itu soalnya sengaja memaksa anak berpindah antar
 * bentuk, bukan berlatih satu bentuk saja.
 *
 * INILAH KESALAHAN YANG PALING SERING TERJADI pada jenjang ini, dan setiap
 * pengecoh di berkas ini dibangun dari salah satunya:
 *   - Menjumlahkan desimal tanpa mensejajarkan titik desimalnya.
 *   - Mengalikan persen alih-alih mengalikannya sebagai pecahan (100 bukan 1).
 *   - Mengubah pecahan menjadi desimal dengan membagi pembilang dengan
 *     pembilang, bukan dengan penyebut.
 * Pengecoh yang dibangun dari kesalahan nyata memberi tahu GURU apa yang
 * dipikirkan anak; pengecoh acak hanya memberi tahu bahwa anak salah.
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

/** Membulatkan ke sejumlah angka di belakang koma, tanpa nol yang menganggur. */
function desimal(value: number, places = 2): string {
  const rounded = Number(value.toFixed(places));
  return String(rounded).replace(".", ",");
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

function frac(pembilang: number, penyebut: number): string {
  const g = gcd(pembilang, penyebut);
  return `${pembilang / g}/${penyebut / g}`;
}

// ============================================================
// MENGUBAH BENTUK: PECAHAN ↔ DESIMAL ↔ PERSEN
// ============================================================

const ubahBentuk: QuestionFamily = {
  id: "mtk5-ubah-bentuk",
  subjectId: "matematika",
  grade: 5,
  objectiveId: "mtk-5-pecahan-desimal",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Penyebut yang menghasilkan desimal berakhir pada tingkat mudah; pada
    // tingkat sulit dipakai penyebut yang menuntut pembagian lebih panjang.
    const penyebutPilihan =
      difficulty <= 2 ? [2, 4, 5, 10, 20, 25, 50, 100] : [8, 16, 25, 40, 50, 125, 200];

    const penyebut = rng.pick(penyebutPilihan);
    const pembilang = rng.range(1, penyebut - 1);

    // Tiga arah perubahan, agar anak tidak menghafal satu arah saja.
    const arah = rng.int(3);

    let prompt: string;
    let correct: string;
    let pengecoh: string[];
    let explanation: string;
    let hint: string;

    if (arah === 0) {
      // Pecahan → desimal
      correct = desimal(pembilang / penyebut, 3);
      prompt = `Bentuk desimal dari ${pembilang}/${penyebut} adalah?`;
      // Pengecoh: membagi pembilang dengan pembilang (menghasilkan 1), dan
      // menukar pembilang dengan penyebut.
      pengecoh = [
        desimal(penyebut / pembilang, 3),
        desimal(pembilang / (penyebut * 10), 3),
        `${pembilang},${penyebut}`,
      ];
      explanation =
        `Pecahan berarti PEMBAGIAN: ${pembilang}/${penyebut} sama dengan ` +
        `${pembilang} : ${penyebut} = ${correct}. Penyebutnya yang menjadi ` +
        `pembagi, bukan pembilangnya — kekeliruan yang paling sering terjadi ` +
        `adalah membalik keduanya.`;
      hint = `Bagi pembilang dengan penyebutnya: ${pembilang} : ${penyebut}.`;
    } else if (arah === 1) {
      // Desimal → persen
      const nilai = pembilang / penyebut;
      correct = `${desimal(nilai * 100, 1)}%`;
      prompt = `Bentuk persen dari ${desimal(nilai, 3)} adalah?`;
      // Pengecoh: lupa mengali 100, dan mengali 1000.
      pengecoh = [
        `${desimal(nilai, 3)}%`,
        `${desimal(nilai * 1000, 1)}%`,
        `${desimal(nilai * 10, 1)}%`,
      ];
      explanation =
        `Persen berarti "per seratus". Untuk mengubah desimal menjadi persen, ` +
        `kalikan dengan 100: ${desimal(nilai, 3)} × 100 = ${correct}. ` +
        `Sebaliknya, dari persen ke desimal dibagi 100.`;
      hint = `Persen artinya per seratus, jadi kalikan desimalnya dengan 100.`;
    } else {
      // Persen → pecahan paling sederhana
      const persen = rng.pick([10, 20, 25, 40, 50, 60, 75, 80]);
      const f = frac(persen, 100);
      correct = f;
      prompt = `Bentuk pecahan paling sederhana dari ${persen}% adalah?`;
      const [cp, cpd] = f.split("/").map(Number) as [number, number];
      // Pengecoh: lupa menyederhanakan, dan membalik pecahannya.
      pengecoh = [
        `${persen}/100`,
        `${cpd}/${cp}`,
        frac(persen, 10),
      ];
      explanation =
        `${persen}% berarti ${persen} per 100, yaitu ${persen}/100. ` +
        `Kedua bilangan itu sama-sama dapat dibagi ${gcd(persen, 100)}, ` +
        `sehingga bentuk paling sederhananya ${correct}.`;
      hint = `Tulis sebagai ${persen}/100 lebih dahulu, lalu bagi pembilang dan penyebutnya dengan bilangan yang sama.`;
    }

    const { options, correctId } = choices(rng, correct, pengecoh);

    return {
      question: {
        id: `mtk5-ubah-bentuk-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-5-pecahan-desimal",
        subjectId: "matematika",
        grade: 5,
        explanation,
        hint,
      },
      key: { questionId: `mtk5-ubah-bentuk-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// OPERASI DESIMAL
// ============================================================

const operasiDesimal: QuestionFamily = {
  id: "mtk5-desimal-operasi",
  subjectId: "matematika",
  grade: 5,
  objectiveId: "mtk-5-pecahan-desimal",
  type: "multiple_choice",
  count: 75,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const skala = difficulty <= 2 ? 10 : difficulty <= 4 ? 100 : 1000;

    const a = rng.range(1, skala * (difficulty <= 2 ? 2 : 9)) / skala;
    const b = rng.range(1, skala * (difficulty <= 2 ? 2 : 9)) / skala;

    const operasi = rng.int(difficulty <= 2 ? 2 : 3);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (operasi === 0) {
      correct = a + b;
      prompt = `${desimal(a)} + ${desimal(b)} = ?`;
      // Pengecoh: titik desimal tidak disejajarkan — kekeliruan khas
      // penjumlahan bersusun desimal.
      pengecoh = [
        a + b * 10,
        a + b / 10,
        a + b + 0.1,
      ];
      explanation =
        `Susun bersusun dengan TITIK DESIMAL SEJAJAR, lalu jumlahkan seperti ` +
        `bilangan biasa. ${desimal(a)} + ${desimal(b)} = ${desimal(correct)}. ` +
        `Mensejajarkan titik desimal jauh lebih penting daripada mensejajarkan ` +
        `angka paling kanan.`;
      hint = `Tulis bersusun dan sejajarkan titik desimalnya lebih dahulu.`;
    } else if (operasi === 1) {
      const besar = Math.max(a, b);
      const kecil = Math.min(a, b);
      correct = besar - kecil;
      prompt = `${desimal(besar)} − ${desimal(kecil)} = ?`;
      pengecoh = [besar + kecil, correct + 0.1, besar - kecil / 10];
      explanation =
        `Sejajarkan titik desimalnya, lalu kurangkan. ` +
        `${desimal(besar)} − ${desimal(kecil)} = ${desimal(correct)}.`;
      hint = `Sejajarkan titik desimalnya, baru kurangkan.`;
    } else {
      // Perkalian desimal: kesulitan utama adalah menempatkan titik desimal.
      const faktor = rng.range(2, 9);
      const nilai = rng.range(1, 99) / 10;
      correct = nilai * faktor;
      prompt = `${desimal(nilai)} × ${faktor} = ?`;
      pengecoh = [
        nilai * faktor * 10,
        nilai * faktor / 10,
        Number((nilai * faktor).toFixed(0)) + 0.1,
      ];
      explanation =
        `Kalikan lebih dahulu tanpa memedulikan koma: ${desimal(nilai)} × ` +
        `${faktor} = ${desimal(correct)}. Banyak angka di belakang koma pada ` +
        `hasil SAMA dengan jumlah angka di belakang koma pada bilangan yang ` +
        `dikali. Karena ${desimal(nilai)} punya satu angka di belakang koma, ` +
        `hasilnya juga satu angka.`;
      hint = `Kalikan seperti bilangan biasa, lalu hitung ada berapa angka di belakang koma.`;
    }

    const teksBenar = desimal(correct);
    const { options, correctId } = choices(
      rng,
      teksBenar,
      pengecoh.map((p) => desimal(p))
    );

    return {
      question: {
        id: `mtk5-desimal-operasi-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-5-pecahan-desimal",
        subjectId: "matematika",
        grade: 5,
        explanation,
        hint,
      },
      key: { questionId: `mtk5-desimal-operasi-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// PERSEN DARI SUATU BILANGAN
// ============================================================

const persenDari: QuestionFamily = {
  id: "mtk5-persen",
  subjectId: "matematika",
  grade: 5,
  objectiveId: "mtk-5-pecahan-desimal",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const persen = rng.pick(
      difficulty <= 2
        ? [10, 20, 25, 50]
        : [5, 12, 15, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85]
    );
    // Basis diperlebar: variasi soal persen terutama datang dari PASANGAN
    // persen dan basisnya, bukan dari besar angkanya.
    const basis = rng.pick(
      difficulty <= 2
        ? [100, 200, 300, 400, 500, 600]
        : [120, 140, 160, 180, 220, 240, 260, 320, 360, 420, 450, 480, 640, 800, 900, 1200, 1500, 2000]
    );

    // TIGA ARAH BERPIKIR — menguasai satu arah belum tentu menguasai lainnya.
    //   1. Diketahui persen dan basisnya → cari bagiannya.
    //   2. Diketahui bagian dan persennya → cari basisnya (operasi dibalik).
    //   3. Diketahui bagian dan basisnya → cari persennya.
    const arahUndian = rng.int(3);
    const arah =
      arahUndian === 0 ? "persen-dari" : arahUndian === 1 ? "mencari-basis" : "mencari-persen";

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (arah === "persen-dari") {
      correct = (persen / 100) * basis;
      prompt = `Berapakah ${persen}% dari ${n(basis)}?`;
      // Pengecoh: membagi alih-alih mengalikan, dan lupa membagi 100.
      pengecoh = [
        basis / (persen / 100),
        basis * persen,
        basis - (persen / 100) * basis,
      ];
      explanation =
        `${persen}% berarti ${persen}/100. Jadi ${persen}% dari ${n(basis)} = ` +
        `${persen}/100 × ${n(basis)} = ${desimal(correct, 2)}. ` +
        `Kata "dari" berarti DIKALI, bukan dibagi.`;
      hint = `Ubah persennya menjadi pecahan per seratus, lalu kalikan dengan ${n(basis)}.`;
    } else if (arah === "mencari-basis") {
      correct = basis;
      const bagian = (persen / 100) * basis;
      prompt = `${n(bagian)} adalah ${persen}% dari bilangan berapa?`;
      pengecoh = [
        bagian * (persen / 100),
        bagian / (persen / 100) + basis / 10,
        bagian * persen,
      ];
      explanation =
        `Bila ${persen}% dari sebuah bilangan adalah ${n(bagian)}, maka ` +
        `bilangan itu = ${n(bagian)} : ${persen}/100 = ${n(bagian)} × ` +
        `100/${persen} = ${n(correct)}. Karena yang dicari bilangan ASALNYA, ` +
        `operasinya dibalik menjadi PEMBAGIAN.`;
      hint = `Bagilah bagian yang diketahui dengan persennya (dalam bentuk pecahan).`;
    } else {
      // Arah ketiga: cari persennya. Bagian dan basis dibuat bulat supaya
      // jawabannya persen yang rapi.
      correct = persen;
      const bagian = (persen / 100) * basis;
      prompt = `${n(bagian)} dari ${n(basis)} adalah berapa persen?`;
      // Pengecoh ketiga versi pertama adalah `bagian/basis × 1000 : 10`, yang
      // SELALU sama dengan jawaban benarnya — sehingga tersaring dan hanya
      // tersisa dua pengecoh sah. Diganti dengan kekeliruan yang benar-benar
      // mungkin terjadi: membalik pembagiannya.
      pengecoh = [
        100 - persen,
        persen * 10,
        Number(((basis / bagian) * 100).toFixed(0)),
      ];
      explanation =
        `Persen = bagian : basis × 100 = ${n(bagian)} : ${n(basis)} × 100 = ` +
        `${persen}%. Membandingkan bagian dengan keseluruhannya, lalu ` +
        `menyatakan perbandingan itu per seratus.`;
      hint = `Bagi bagiannya dengan bilangan keseluruhannya, lalu kalikan 100.`;
    }

    const satuan = arah === "mencari-persen" ? "%" : "";
    const { options, correctId } = choices(
      rng,
      `${desimal(correct, 2)}${satuan}`,
      pengecoh.map((p) => `${desimal(p, 2)}${satuan}`)
    );

    return {
      question: {
        id: `mtk5-persen-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-5-pecahan-desimal",
        subjectId: "matematika",
        grade: 5,
        explanation,
        hint,
      },
      key: { questionId: `mtk5-persen-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT — TIDAK DAPAT DITEBAK
// ============================================================

const isianDesimal: QuestionFamily = {
  id: "mtk5-isian",
  subjectId: "matematika",
  grade: 5,
  objectiveId: "mtk-5-pecahan-desimal",
  type: "short_answer",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bentuk = rng.int(3);

    let prompt: string;
    let jawaban: string;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const penyebut = rng.pick(difficulty <= 2 ? [2, 4, 5, 10] : [8, 20, 25, 50]);
      const pembilang = rng.range(1, penyebut - 1);
      const nilai = pembilang / penyebut;
      jawaban = desimal(nilai, 3);
      prompt = `Tulis ${pembilang}/${penyebut} sebagai desimal. Tulis jawabanmu berupa angka saja.`;
      explanation =
        `${pembilang}/${penyebut} = ${pembilang} : ${penyebut} = ${jawaban}. ` +
        `Pembilang dibagi penyebut — bukan sebaliknya.`;
      hint = `Bagi ${pembilang} dengan ${penyebut}.`;
    } else if (bentuk === 1) {
      const persen = rng.pick([10, 20, 25, 40, 50, 75]);
      const basis = rng.pick([80, 120, 200, 240, 400]);
      const hasil = (persen / 100) * basis;
      jawaban = desimal(hasil, 2);
      prompt = `Berapakah ${persen}% dari ${n(basis)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `${persen}% dari ${n(basis)} = ${persen}/100 × ${n(basis)} = ${jawaban}.`;
      hint = `Ubah persen menjadi per seratus, lalu kalikan.`;
    } else {
      const a = rng.range(1, difficulty <= 2 ? 99 : 999) / 10;
      const b = rng.range(1, difficulty <= 2 ? 99 : 999) / 10;
      const hasil = a + b;
      jawaban = desimal(hasil, 2);
      prompt = `Berapakah ${desimal(a)} + ${desimal(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Sejajarkan titik desimalnya, lalu jumlahkan: ${desimal(a)} + ` +
        `${desimal(b)} = ${jawaban}.`;
      hint = `Sejajarkan titik desimalnya lebih dahulu.`;
    }

    return {
      question: {
        id: `mtk5-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-5-pecahan-desimal",
        subjectId: "matematika",
        grade: 5,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk5-isian-${index + 1}`,
        correctOptionId: null,
        // Titik dan koma sama-sama diterima: penilaian mengukur pemahaman
        // bilangan desimal, bukan kebiasaan menulis tanda desimal.
        acceptedAnswers: [jawaban, jawaban.replace(",", "."), jawaban.replace(".", ",")],
      },
    };
  },
};

export const MATEMATIKA_K5_FAMILIES: readonly QuestionFamily[] = [
  ubahBentuk,
  operasiDesimal,
  persenDari,
  isianDesimal,
];
