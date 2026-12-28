/**
 * POLA SOAL MATEMATIKA KELAS 8 — ALJABAR, PYTHAGORAS, STATISTIKA.
 *
 * Melayani tujuan:
 *   mtk-8-persamaan-linear  — persamaan dan pertidaksamaan linear satu variabel
 *   mtk-8-teorema-pythagoras — teorema Pythagoras
 *   mtk-8-statistika        — ukuran pemusatan data
 *
 * MENGAPA ALJABAR MENJADI BATAS BARU BAGI BANYAK ANAK:
 * Sampai kelas 7, jawaban selalu berupa ANGKA. Mulai kelas 8, jawaban dapat
 * berupa BENTUK yang memuat huruf (mis. "3x + 6"). Anak yang sudah terbiasa
 * mencari angka merasa "belum selesai" ketika jawabannya masih memuat x, lalu
 * memaksakan diri mencari nilai x yang memang tidak diminta. Pengecoh di sini
 * dibangun dari kebiasaan itu.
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


/** Menyusun bentuk aljabar sederhana seperti "3x + 6" atau "2x − 4". */
function aljabar(koefisien: number, konstanta: number, variabel = "x"): string {
  const bagianX = koefisien === 1 ? variabel : koefisien === -1 ? `−${variabel}` : `${koefisien}${variabel}`;
  if (konstanta === 0) return bagianX;
  return konstanta > 0 ? `${bagianX} + ${konstanta}` : `${bagianX} − ${Math.abs(konstanta)}`;
}

// ============================================================
// PERSAMAAN LINEAR
// ============================================================

const persamaanLinear: QuestionFamily = {
  id: "mtk8-persamaan-linear",
  subjectId: "matematika",
  grade: 8,
  objectiveId: "mtk-8-persamaan-linear",
  type: "multiple_choice",
  count: 80,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 9 : difficulty <= 4 ? 15 : 25;
    const a = rng.range(2, batas);
    const x = rng.range(1, batas) * (rng.chance(0.3) ? -1 : 1);
    const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);

    // Dua bentuk: yang sederhana, dan yang menuntut memindahkan suku.
    const bentuk = rng.int(difficulty <= 2 ? 2 : 3);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const ruasKanan = a * x + b;
      correct = x;
      prompt = `Tentukan nilai x dari persamaan ${aljabar(a, b)} = ${n(ruasKanan)}.`;
      // Pengecoh: lupa membagi koefisien setelah memindahkan konstanta.
      pengecoh = [ruasKanan - b, ruasKanan + b, -x];
      explanation =
        `Kurangi kedua ruas dengan ${n(b)}: ${aljabar(a, b)} − ${n(b)} = ` +
        `${n(ruasKanan)} − ${n(b)}, sehingga ${aljabar(a, 0)} = ${n(ruasKanan - b)}. ` +
        `Lalu bagi kedua ruas dengan ${a}: x = ${n(ruasKanan - b)} : ${a} = ` +
        `${n(correct)}. Kedua ruas harus diperlakukan SAMA — itulah makna ` +
        `"persamaan".`;
      hint = `Kurangi kedua ruas dengan ${n(b)}, lalu bagi dengan ${a}.`;
    } else if (bentuk === 1) {
      const c = rng.range(1, batas) * (rng.chance(0.4) ? -1 : 1);
      const d = rng.range(1, batas);
      correct = x;
      prompt =
        `Tentukan nilai x dari persamaan ${aljabar(a, b)} = ` +
        `${aljabar(c, d)}.`;
      // Pengecoh: memindahkan suku tanpa mengubah tanda.
      pengecoh = [b - d, d - b, x + 1];
      explanation =
        `Kumpulkan suku x di satu ruas: ${aljabar(a, b)} − ${aljabar(c, 0)} = ` +
        `${aljabar(c, d)} − ${aljabar(c, 0)}, sehingga ${aljabar(a - c, b)} = ` +
        `${n(d)}. Kemudian kurangi ${n(b)} dari kedua ruas: ` +
        `${aljabar(a - c, 0)} = ${n(d - b)}. Maka x = ${n(d - b)} : ${a - c} = ` +
        `${n(correct)}. Setiap suku yang PINDAH RUAS harus BERUBAH TANDA.`;
      hint = `Kumpulkan suku x di ruas kiri, dan angka di ruas kanan. Setiap suku yang pindah ruas berubah tanda.`;
    } else {
      // Pertidaksamaan — aturan tandanya berbeda, dan itu jebakan utamanya.
      const ruasKanan = a * x + b;
      correct = x;
      prompt =
        `Tentukan nilai x yang memenuhi pertidaksamaan ${aljabar(a, b)} < ` +
        `${n(ruasKanan)}.`;
      pengecoh = [ruasKanan - b, -x, x + 1];
      explanation =
        `Cara mengerjakannya sama dengan persamaan: ${aljabar(a, b)} < ` +
        `${n(ruasKanan)} menjadi ${aljabar(a, 0)} < ${n(ruasKanan - b)}, ` +
        `sehingga x < ${n(correct)}. PERBEDAAN PENTING: bila kedua ruas ` +
        `dibagi atau dikali bilangan NEGATIF, arah tandanya harus DIBALIK. ` +
        `Di soal ini pembaginya ${a} (positif), jadi tandanya tetap.`;
      hint = `Kerjakan seperti persamaan biasa, tetapi ingat: membagi dengan bilangan negatif membalik arah tanda.`;
    }

    const { options, correctId } = choices(rng, n(correct), pengecoh.map(n));

    return {
      question: {
        id: `mtk8-persamaan-linear-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-8-persamaan-linear",
        subjectId: "matematika",
        grade: 8,
        explanation,
        hint,
      },
      key: { questionId: `mtk8-persamaan-linear-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// TEOREMA PYTHAGORAS
// ============================================================

const pythagoras: QuestionFamily = {
  id: "mtk8-pythagoras",
  subjectId: "matematika",
  grade: 8,
  objectiveId: "mtk-8-teorema-pythagoras",
  type: "multiple_choice",
  count: 75,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Tripel Pythagoras yang menghasilkan bilangan bulat rapi pada tingkat
    // mudah; pada tingkat sulit dipakai kelipatan yang lebih besar.
    // Tripel Pythagoras DASAR, lalu dikalikan dengan sebuah faktor. Cara ini
    // memberi variasi jauh lebih banyak daripada mendaftar tripel satu per
    // satu — dan kelipatan tripel tetap sah sebagai segitiga siku-siku.
    const tripelDasar: readonly [number, number, number][] =
      difficulty <= 2
        ? [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25]]
        : [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [12, 35, 37], [9, 40, 41]];
    const dasar = rng.pick(tripelDasar);
    const faktor = rng.pick(difficulty <= 2 ? [1, 1, 2, 3] : [1, 2, 3, 4, 5]);
    const [a, b, c] = [dasar[0] * faktor, dasar[1] * faktor, dasar[2] * faktor];

    // Tiga arah: mencari sisi miring, dan mencari salah satu sisi tegak.
    // Mencari sisi tegak jauh lebih sulit karena operasinya menjadi pengurangan.
    const arah = rng.int(3);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (arah === 0) {
      correct = c;
      prompt =
        `Sebuah segitiga siku-siku memiliki panjang sisi tegak ${a} cm dan ` +
        `${b} cm. Berapakah panjang sisi miringnya?`;
      // Pengecoh: menjumlahkan sisi secara langsung (bukan kuadratnya).
      pengecoh = [a + b, b - a, a * b];
      explanation =
        `Teorema Pythagoras: sisi miring² = ${a}² + ${b}² = ${a * a} + ${b * b} ` +
        `= ${a * a + b * b}. Maka sisi miring = √${a * a + b * b} = ${c} cm. ` +
        `Perhatikan bahwa ${a} + ${b} = ${a + b}, BUKAN ${c} — sisi miring ` +
        `tidak pernah sama dengan jumlah kedua sisi tegaknya.`;
      hint = `Kuadratkan kedua sisi tegaknya, jumlahkan, lalu ambil akarnya.`;
    } else if (arah === 1) {
      correct = a;
      prompt =
        `Sebuah segitiga siku-siku memiliki sisi miring ${c} cm dan salah satu ` +
        `sisi tegaknya ${b} cm. Berapakah panjang sisi tegak yang lain?`;
      // Pengecoh: MENJUMLAHKAN alih-alih mengurangkan — kekeliruan khas
      // ketika yang dicari bukan sisi miring.
      pengecoh = [c + b, c - b, Math.round(Math.sqrt(c * c + b * b))];
      explanation =
        `Karena yang dicari sisi TEGAK (bukan sisi miring), rumusnya menjadi ` +
        `PENGURANGAN: sisi tegak² = ${c}² − ${b}² = ${c * c} − ${b * b} = ` +
        `${c * c - b * b}. Maka sisi tegak = √${c * c - b * b} = ${a} cm. ` +
        `Menjumlahkan akan memberi ${c + b}, yang lebih panjang daripada sisi ` +
        `miringnya sendiri — mustahil bagi segitiga siku-siku.`;
      hint = `Karena sisi miringnya yang diketahui, kurangkan kuadratnya — jangan dijumlahkan.`;
    } else {
      correct = c;
      // Beberapa konteks nyata yang membentuk segitiga siku-siku. Soal cerita
      // menuntut anak MENGENALI sendiri bahwa bangunnya siku-siku — bagian
      // yang paling sering terlewat, dan tidak terukur oleh soal rumus
      // telanjang.
      const konteks = rng.pick([
        {
          cerita:
            `Sebuah tangga bersandar pada dinding. Kaki tangga berjarak ${a} m ` +
            `dari dinding, dan ujung atasnya mencapai ketinggian ${b} m. ` +
            `Berapakah panjang tangga itu?`,
          satuan: "m",
          miring: "tangga",
        },
        {
          cerita:
            `Sebuah layang-layang diterbangkan dengan benang sepanjang lurus. ` +
            `Jarak anak ke titik tepat di bawah layang-layang ${a} m, dan ` +
            `layang-layang berada ${b} m di atas titik itu. Berapakah panjang ` +
            `benangnya?`,
          satuan: "m",
          miring: "benang",
        },
        {
          cerita:
            `Sebuah lapangan berbentuk persegi panjang berukuran ${a} m × ` +
            `${b} m. Berapakah panjang diagonalnya?`,
          satuan: "m",
          miring: "diagonal",
        },
        {
          cerita:
            `Sebuah kapal berlayar ${a} km ke utara, lalu ${b} km ke timur. ` +
            `Berapakah jarak kapal itu sekarang dari titik awalnya?`,
          satuan: "km",
          miring: "jarak",
        },
      ]);

      prompt = konteks.cerita;
      pengecoh = [a + b, b - a, a * b];
      explanation =
        `Situasi ini membentuk segitiga siku-siku, dengan ${konteks.miring} ` +
        `sebagai sisi miringnya. Panjangnya = √(${a}² + ${b}²) = ` +
        `√${a * a + b * b} = ${c} ${konteks.satuan}. Soal cerita seperti ini ` +
        `menuntut anak mengenali sendiri bahwa bangunnya siku-siku — itulah ` +
        `bagian yang paling sering terlewat.`;
      hint = `Gambarlah segitiganya. ${konteks.miring} adalah sisi miringnya.`;
    }

    const { options, correctId } = choices(rng, n(correct), pengecoh.map(n));

    return {
      question: {
        id: `mtk8-pythagoras-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-8-teorema-pythagoras",
        subjectId: "matematika",
        grade: 8,
        explanation,
        hint,
      },
      key: { questionId: `mtk8-pythagoras-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// STATISTIKA — UKURAN PEMUSATAN
// ============================================================

const statistika: QuestionFamily = {
  id: "mtk8-statistika",
  subjectId: "matematika",
  grade: 8,
  objectiveId: "mtk-8-statistika",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const banyak = difficulty <= 2 ? 5 : rng.range(6, 9);
    const data: number[] = [];
    for (let i = 0; i < banyak; i += 1) {
      data.push(rng.range(2, difficulty <= 2 ? 20 : 60));
    }

    // Ukuran pemusatan diundi, TETAPI data disesuaikan agar ukuran yang
    // ditanyakan punya nilai yang rapi. Tanpa penyesuaian itu, rata-rata
    // sering menghasilkan pecahan berulang yang membingungkan.
    const ukuran = rng.int(3);
    const terurut = [...data].sort((x, y) => x - y);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (ukuran === 0) {
      // Rata-rata: sesuaikan satu datum agar jumlahnya habis dibagi.
      let jumlah = data.reduce((s, v) => s + v, 0);
      const sisa = jumlah % banyak;
      if (sisa !== 0) {
        data[banyak - 1] = data[banyak - 1]! + (banyak - sisa);
        jumlah = data.reduce((s, v) => s + v, 0);
      }
      correct = jumlah / banyak;
      prompt =
        `Perhatikan data berikut: ${data.join(", ")}. Berapakah rata-ratanya?`;
      // Pengecoh: mengambil nilai tengah data, dan membagi dengan banyak data
      // yang salah (kurang satu).
      const tengah = [...data].sort((x, y) => x - y)[Math.floor(banyak / 2)]!;
      pengecoh = [tengah, Number((jumlah / (banyak - 1)).toFixed(2)), Math.max(...data) - Math.min(...data)];
      explanation =
        `Rata-rata = jumlah seluruh data : banyak data = ${jumlah} : ${banyak} = ` +
        `${des(correct)}. Rata-rata belum tentu sama dengan salah satu data — ` +
        `ia nilai yang mewakili keseluruhannya. ${tengah} adalah nilai TENGAH ` +
        `(median), yang merupakan ukuran yang berbeda.`;
      hint = `Jumlahkan semua datanya, lalu bagi dengan banyaknya data.`;
    } else if (ukuran === 1) {
      correct = terurut[Math.floor(banyak / 2)]!;
      prompt =
        `Perhatikan data berikut: ${data.join(", ")}. Berapakah mediannya?`;
      const rata = data.reduce((s, v) => s + v, 0) / banyak;
      pengecoh = [
        Number(rata.toFixed(2)),
        terurut[0]!,
        terurut[banyak - 1]!,
      ];
      explanation =
        `Median adalah nilai TENGAH setelah data DIURUTKAN: ` +
        `${terurut.join(", ")}. Karena datanya ${banyak} buah, nilai tengahnya ` +
        `berada di urutan ke-${Math.floor(banyak / 2) + 1}, yaitu ${correct}. ` +
        `Mengurutkan lebih dahulu adalah langkah yang paling sering dilewatkan.`;
      hint = `Urutkan datanya lebih dahulu, baru ambil nilai tengahnya.`;
    } else {
      const frekuensi = new Map<number, number>();
      for (const v of data) frekuensi.set(v, (frekuensi.get(v) ?? 0) + 1);

      // Pastikan ada satu nilai yang muncul lebih sering daripada yang lain;
      // bila tidak, tambahkan pengulangan.
      let maxFrek = Math.max(...frekuensi.values());
      if (maxFrek === 1) {
        data.push(data[0]!, data[0]!);
        frekuensi.set(data[0]!, 3);
        maxFrek = 3;
      }

      const modus = [...frekuensi.entries()]
        .filter(([, f]) => f === maxFrek)
        .map(([v]) => v)
        .sort((x, y) => x - y)[0]!;

      correct = modus;
      prompt =
        `Perhatikan data berikut: ${data.join(", ")}. Berapakah modusnya?`;
      const rata = data.reduce((s, v) => s + v, 0) / data.length;
      pengecoh = [
        Number(rata.toFixed(2)),
        [...data].sort((x, y) => x - y)[Math.floor(data.length / 2)]!,
        maxFrek,
      ];
      explanation =
        `Modus adalah nilai yang paling SERING muncul. Pada data ini, ${modus} ` +
        `muncul ${maxFrek} kali — lebih sering daripada nilai lainnya. Modus ` +
        `tidak ada hubungannya dengan besar-kecilnya nilai; ia soal kekerapan.`;
      hint = `Hitung berapa kali setiap nilai muncul, lalu cari yang paling sering.`;
    }

    const { options, correctId } = choices(rng, des(correct), pengecoh.map(des));

    return {
      question: {
        id: `mtk8-statistika-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-8-statistika",
        subjectId: "matematika",
        grade: 8,
        explanation,
        hint,
      },
      key: { questionId: `mtk8-statistika-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT
// ============================================================

const isianAljabar: QuestionFamily = {
  id: "mtk8-isian",
  subjectId: "matematika",
  grade: 8,
  objectiveId: "mtk-8-persamaan-linear",
  type: "short_answer",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 9 : difficulty <= 4 ? 15 : 25;
    const bentuk = rng.int(2);

    let prompt: string;
    let jawaban: number;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const a = rng.range(2, batas);
      const x = rng.range(1, batas) * (rng.chance(0.3) ? -1 : 1);
      const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      const kanan = a * x + b;
      jawaban = x;
      prompt = `Tentukan nilai x dari ${aljabar(a, b)} = ${n(kanan)}. Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Kurangi ${n(b)} dari kedua ruas: ${aljabar(a, 0)} = ${n(kanan - b)}. ` +
        `Bagi dengan ${a}: x = ${n(jawaban)}.`;
      hint = `Kurangi konstanta di kedua ruas, lalu bagi dengan koefisien x.`;
    } else {
      const a = rng.range(2, difficulty <= 2 ? 6 : 12);
      const b = rng.range(2, difficulty <= 2 ? 6 : 12);
      jawaban = Math.round(Math.sqrt(a * a + b * b) * 100) / 100;
      prompt =
        `Sebuah segitiga siku-siku memiliki sisi tegak ${a} cm dan ${b} cm. ` +
        `Berapakah panjang sisi miringnya? Tulis jawabanmu berupa angka saja ` +
        `(dalam cm, dua angka di belakang koma bila perlu).`;
      explanation =
        `Sisi miring = √(${a}² + ${b}²) = √${a * a + b * b} = ${des(jawaban)} cm.`;
      hint = `Gunakan teorema Pythagoras: kuadratkan, jumlahkan, lalu ambil akarnya.`;
    }

    return {
      question: {
        id: `mtk8-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-8-persamaan-linear",
        subjectId: "matematika",
        grade: 8,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk8-isian-${index + 1}`,
        correctOptionId: null,
        acceptedAnswers: [
          String(jawaban),
          des(jawaban),
          String(jawaban).replace(".", ","),
          String(jawaban).replace("-", "−"),
        ],
      },
    };
  },
};

export const MATEMATIKA_K8_FAMILIES: readonly QuestionFamily[] = [
  persamaanLinear,
  pythagoras,
  statistika,
  isianAljabar,
];
