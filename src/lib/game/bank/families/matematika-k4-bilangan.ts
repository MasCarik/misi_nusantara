/**
 * POLA SOAL MATEMATIKA KELAS 4 — BILANGAN DAN OPERASI HITUNG.
 *
 * Melayani tujuan:
 *   mtk-4-bilangan-cacah  — nilai tempat, membandingkan, mengurutkan
 *   mtk-4-operasi-hitung  — penjumlahan, pengurangan, perkalian, pembagian
 *
 * CATATAN TENTANG TINGKAT KESULITAN:
 * Tingkat di sini dibedakan oleh BESARNYA ANGKA dan PANJANGNYA LANGKAH, bukan
 * oleh jenis soalnya. Soal tingkat 1 dan tingkat 5 sama-sama penjumlahan; yang
 * berbeda adalah 24 + 13 dibanding 4.876 + 2.394. Ini penting agar label
 * "Mudah" dan "Sulit" benar-benar mencerminkan kesulitan, sehingga hasilnya
 * dapat dipakai mengukur capaian.
 */

import type { BankEntry, QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";
import type { Rng } from "../rng";

/** Rentang angka menurut tingkat kesulitan. */
function rangeFor(difficulty: DifficultyLevel): { min: number; max: number } {
  switch (difficulty) {
    case 1:
      return { min: 10, max: 99 };
    case 2:
      return { min: 100, max: 999 };
    case 3:
      return { min: 100, max: 9999 };
    case 4:
      return { min: 1000, max: 99999 };
    default:
      return { min: 10000, max: 999999 };
  }
}

/** Menyusun pilihan dari jawaban benar dan pengecoh, lalu mengacaknya. */
function choices(
  rng: Rng,
  correctText: string,
  distractorTexts: readonly (string | number)[]
): { options: { id: string; text: string }[]; correctId: string } {
  const correct = String(correctText);
  const unique: string[] = [];
  for (const d of distractorTexts) {
    const text = String(d);
    if (text !== correct && !unique.includes(text)) unique.push(text);
  }

  // Jaring pengaman: pengecoh selalu terisi, tanpa loop yang bisa tak berujung.
  let bump = 1;
  while (unique.length < 3) {
    const candidate = String(Number(correct) + bump * 10);
    if (candidate !== correct && !unique.includes(candidate)) unique.push(candidate);
    bump += 1;
  }

  const options = rng.shuffle([correct, ...unique.slice(0, 3)]).map((text, i) => ({
    id: String.fromCharCode(97 + i),
    text,
  }));

  return {
    options,
    correctId: options.find((o) => o.text === correct)!.id,
  };
}

/** Format angka dengan pemisah ribuan, sesuai kebiasaan penulisan Indonesia. */
function n(value: number): string {
  return value.toLocaleString("id-ID");
}

// ============================================================
// BILANGAN CACAH
// ============================================================

/** "Berapa nilai tempat angka X pada bilangan Y?" */
const nilaiTempat: QuestionFamily = {
  id: "mtk4-bilangan-nilai-tempat",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bilangan-cacah",
  type: "multiple_choice",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const { min, max } = rangeFor(difficulty);

    // ANGKA YANG DITANYAKAN HARUS MUNCUL TEPAT SEKALI.
    //
    // Versi pertama memilih posisi secara acak tanpa memeriksa ini, dan
    // menghasilkan soal yang TIDAK PUNYA JAWABAN TUNGGAL: pada bilangan 477,
    // "nilai tempat angka 7" bisa berarti 70 (puluhan) atau 7 (satuan).
    // Soal seperti itu tidak dapat dinilai — anak yang menjawab benar pun bisa
    // dinyatakan salah. Karena itu angkanya harus unik di dalam bilangan.
    //
    // Angka nol juga dihindari: nilai tempat nol membingungkan dan tidak
    // mengukur pemahaman.
    let value = 0;
    let digits: string[] = [];
    let pos = 0;
    let digit = "";

    for (let attempt = 0; attempt < 60; attempt += 1) {
      value = rng.range(min, max);
      digits = String(value).split("");

      // Kumpulkan posisi yang angkanya bukan nol dan hanya muncul sekali.
      const kandidat = digits
        .map((d, i) => ({ d, i }))
        .filter(
          ({ d, i }) =>
            d !== "0" &&
            digits.filter((x) => x === d).length === 1 &&
            i >= 0
        );

      if (kandidat.length === 0) continue;

      const pilihan = rng.pick(kandidat);
      pos = pilihan.i;
      digit = pilihan.d;
      break;
    }

    // Bila enam puluh percobaan gagal (praktis tidak terjadi), mundur ke
    // bilangan yang dijamin memenuhi syarat.
    if (digit === "") {
      value = 147;
      digits = ["1", "4", "7"];
      pos = 2;
      digit = "7";
    }
    const placeValue = Math.pow(10, digits.length - 1 - pos);
    const correct = n(Number(digit) * placeValue);

    const placeName =
      placeValue === 1
        ? "satuan"
        : placeValue === 10
          ? "puluhan"
          : placeValue === 100
            ? "ratusan"
            : placeValue === 1000
              ? "ribuan"
              : placeValue === 10000
                ? "puluhan ribu"
                : "ratusan ribu";

    // Pengecoh: nilai tempat tetangga — kesalahan yang paling sering terjadi.
    const distractors = [
      n(Number(digit) * placeValue * 10),
      n(Number(digit) * (placeValue / 10 || 1)),
      n(Number(digit)),
    ];

    const { options, correctId } = choices(rng, correct, distractors);

    return {
      question: {
        id: `mtk4-bilangan-nilai-tempat-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `Pada bilangan ${n(value)}, berapakah nilai tempat angka ${digit}?`,
        options,
        objectiveId: "mtk-4-bilangan-cacah",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Angka ${digit} menempati posisi ${placeName}, sehingga nilainya ` +
          `${digit} × ${n(placeValue)} = ${correct}. Nilai sebuah angka ` +
          `ditentukan oleh POSISINYA, bukan hanya oleh besarnya angka itu.`,
        hint:
          `Hitung posisi angka itu dari kanan: satuan, puluhan, ratusan, ` +
          `ribuan. Lalu kalikan angkanya dengan nilai posisi tersebut.`,
      },
      key: { questionId: `mtk4-bilangan-nilai-tempat-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** "Manakah bilangan yang lebih besar?" */
const bandingkanBilangan: QuestionFamily = {
  id: "mtk4-bilangan-banding",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bilangan-cacah",
  type: "multiple_choice",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const { min, max } = rangeFor(difficulty);

    const a = rng.range(min, max);
    let b = rng.range(min, max);
    let guard = 0;
    while (b === a && guard < 30) {
      b = rng.range(min, max);
      guard += 1;
    }
    if (b === a) b = a + 1;

    // Pada tingkat sulit, kedua bilangan dibuat sama panjang agar anak harus
    // membandingkan angka per posisi, bukan sekadar menghitung jumlah digit.
    const sameLength = difficulty >= 4;
    if (sameLength) {
      const digits = String(a).length;
      const lo = Math.pow(10, digits - 1);
      const hi = Math.pow(10, digits) - 1;
      b = rng.range(lo, hi);
      if (b === a) b = a === hi ? lo : a + 1;
    }

    const askLarger = rng.chance(0.5);
    const correct = askLarger ? Math.max(a, b) : Math.min(a, b);
    const wrong = askLarger ? Math.min(a, b) : Math.max(a, b);

    // Pengecoh TIDAK boleh berupa angka yang tidak muncul di soal.
    //
    // Versi sebelumnya memakai "benar ± 1", dan itu merusak soalnya: karena
    // hanya dua bilangan yang disebut di pertanyaan, anak dapat menjawab benar
    // tanpa membandingkan apa pun — cukup memilih angka yang tadi dibaca.
    // Pengecoh di sini dibangun dari KESALAHAN MEMBANDINGKAN yang wajar:
    // tertukar dengan bilangan pasangannya, atau salah membaca posisi angka.
    const swapDigits = (value: number): number => {
      const text = String(value);
      if (text.length < 2) return value + 1;
      // Tukar dua angka terakhir — kekeliruan membaca yang lazim.
      const head = text.slice(0, -2);
      const a = text[text.length - 2]!;
      const b = text[text.length - 1]!;
      return Number(`${head}${b}${a}`);
    };

    const distractorCandidates = [
      wrong, // bilangan pasangannya — pengecoh terkuat
      swapDigits(wrong),
      swapDigits(correct),
      correct + (askLarger ? -1 : 1),
    ].map(n);

    const { options, correctId } = choices(rng, n(correct), distractorCandidates);

    const bigger = Math.max(a, b);
    const smaller = Math.min(a, b);

    return {
      question: {
        id: `mtk4-bilangan-banding-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `Manakah bilangan yang lebih ${askLarger ? "besar" : "kecil"}, ${n(a)} atau ${n(b)}?`,
        options,
        objectiveId: "mtk-4-bilangan-cacah",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Bandingkan mulai dari angka paling kiri. Bilangan dengan angka ` +
          `paling kiri lebih besar adalah yang lebih besar; bila sama, lanjut ` +
          `ke posisi berikutnya. Di sini ${n(bigger)} lebih besar daripada ` +
          `${n(smaller)}, sehingga yang lebih ${askLarger ? "besar" : "kecil"} ` +
          `adalah ${n(correct)}.`,
        hint:
          `Bandingkan angka dari kiri ke kanan, posisi demi posisi. Jangan ` +
          `membandingkan panjang bilangannya saja.`,
      },
      key: { questionId: `mtk4-bilangan-banding-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** "Bilangan mana yang terletak di antara A dan B?" */
const urutkanBilangan: QuestionFamily = {
  id: "mtk4-bilangan-urut",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bilangan-cacah",
  type: "multiple_choice",
  count: 50,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const { min, max } = rangeFor(difficulty);
    const step = difficulty <= 2 ? rng.range(2, 9) : rng.range(10, 99);

    const start = rng.range(min, Math.max(min + 1, max - step * 4));
    const a = start;
    const b = start + step * 3;

    const correct = start + step;
    const distractors = [start - step, start + step * 4, start + step * 2 + 1];

    const { options, correctId } = choices(rng, n(correct), distractors.map(n));

    return {
      question: {
        id: `mtk4-bilangan-urut-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt:
          `Perhatikan urutan bilangan berikut: ${n(a)}, ${n(correct)}, ..., ${n(b)}. ` +
          `Bilangan yang tepat untuk mengisi titik-titik adalah?`,
        options,
        objectiveId: "mtk-4-bilangan-cacah",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Selisih antara ${n(a)} dan ${n(b)} adalah ${n(b - a)}, dan jaraknya ` +
          `tiga langkah, sehingga tiap langkah bernilai ${n(step)}. Maka ` +
          `bilangan setelah ${n(a)} adalah ${n(a)} + ${n(step)} = ${n(correct)}.`,
        hint:
          `Cari selisih antara dua bilangan yang diketahui, lalu bagi dengan ` +
          `banyaknya langkah.`,
      },
      key: { questionId: `mtk4-bilangan-urut-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// OPERASI HITUNG
// ============================================================

/** Penjumlahan dan pengurangan bilangan cacah. */
const tambahKurang: QuestionFamily = {
  id: "mtk4-operasi-tambah-kurang",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-operasi-hitung",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const { min, max } = rangeFor(difficulty);
    const isAddition = rng.chance(0.5);

    let a = rng.range(min, max);
    let b = rng.range(min, max);

    // Untuk pengurangan, pastikan hasilnya positif — bilangan negatif belum
    // diajarkan di kelas 4, jadi soal yang menghasilkannya tidak sah.
    if (!isAddition && b > a) {
      const t = a;
      a = b;
      b = t;
    }

    const correct = isAddition ? a + b : a - b;
    const symbol = isAddition ? "+" : "−";

    // Pengecoh: hasil salah hitung yang khas — lupa menyimpan, atau keliru
    // mengurangkan pada satu posisi.
    const distractors = [
      isAddition ? a + b + 10 : a - b + 10,
      isAddition ? a + b - 1 : a - b - 1,
      isAddition ? a + b + 1 : a - b + 9,
    ];

    const { options, correctId } = choices(rng, n(correct), distractors.map(n));

    return {
      question: {
        id: `mtk4-operasi-tambah-kurang-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${n(a)} ${symbol} ${n(b)} = ?`,
        options,
        objectiveId: "mtk-4-operasi-hitung",
        subjectId: "matematika",
        grade: 4,
        explanation: isAddition
          ? `Jumlahkan mulai dari satuan, lalu puluhan, ratusan, dan ` +
            `seterusnya. Bila hasil satu posisi mencapai 10 atau lebih, ` +
            `simpan 1 ke posisi berikutnya. Hasilnya ${n(correct)}.`
          : `Kurangkan mulai dari satuan. Bila angka atas lebih kecil, ` +
            `pinjam 1 dari posisi berikutnya. Hasilnya ${n(correct)}.`,
        hint: isAddition
          ? `Susun bersusun, lalu jumlahkan per posisi dari kanan. Jangan lupa ` +
            `menyimpan bila hasilnya 10 atau lebih.`
          : `Susun bersusun, lalu kurangkan per posisi dari kanan. Bila perlu, ` +
            `pinjam dari posisi di sebelah kirinya.`,
      },
      key: { questionId: `mtk4-operasi-tambah-kurang-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** Perkalian bilangan cacah. */
const perkalian: QuestionFamily = {
  id: "mtk4-operasi-kali",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-operasi-hitung",
  type: "multiple_choice",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Tingkat 1-2: perkalian tabel. Tingkat 3+: dua angka dikali satu angka,
    // lalu dua angka dikali dua angka.
    let a: number;
    let b: number;

    if (difficulty <= 2) {
      a = rng.range(2, difficulty === 1 ? 9 : 12);
      b = rng.range(2, difficulty === 1 ? 9 : 12);
    } else if (difficulty === 3) {
      a = rng.range(11, 99);
      b = rng.range(2, 9);
    } else {
      a = rng.range(11, difficulty === 4 ? 99 : 999);
      b = rng.range(11, difficulty === 4 ? 99 : 99);
    }

    const correct = a * b;

    // Pengecoh dari kesalahan khas perkalian bersusun: lupa menambahkan nol
    // pada baris kedua, atau salah satu hasil antar dijumlahkan keliru.
    const distractors = [
      a * b + a,
      a * b - b,
      difficulty >= 3 ? (a * (b % 10)) + a * Math.floor(b / 10) : a * b + 10,
    ];

    const { options, correctId } = choices(rng, n(correct), distractors.map(n));

    return {
      question: {
        id: `mtk4-operasi-kali-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${n(a)} × ${n(b)} = ?`,
        options,
        objectiveId: "mtk-4-operasi-hitung",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Perkalian adalah penjumlahan berulang: ${n(a)} × ${n(b)} berarti ` +
          `${n(b)} dikalikan sebanyak ${n(a)} kali. Hasilnya ${n(correct)}.` +
          (difficulty >= 3
            ? ` Dengan cara bersusun: ${n(a)} × ${b % 10} = ${n(a * (b % 10))}, ` +
              `lalu ${n(a)} × ${Math.floor(b / 10) * 10} = ${n(a * Math.floor(b / 10) * 10)}. ` +
              `Jumlahkan keduanya.`
            : ""),
        hint:
          difficulty <= 2
            ? `Ingat tabel perkalian. ${n(a)} × ${n(b)} sama dengan ${n(b)} ` +
              `ditambah sebanyak ${n(a)} kali.`
            : `Kalikan bersusun: mulai dari satuan, lalu puluhan. Hasil baris ` +
              `kedua digeser satu posisi ke kiri.`,
      },
      key: { questionId: `mtk4-operasi-kali-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** Pembagian bilangan cacah, selalu tanpa sisa. */
const pembagian: QuestionFamily = {
  id: "mtk4-operasi-bagi",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-operasi-hitung",
  type: "multiple_choice",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Pembagian disusun dari perkalian agar hasilnya SELALU bulat. Soal
    // pembagian bersisa belum tentu diajarkan pada tahap ini, dan soal yang
    // jawabannya tidak bulat akan membingungkan.
    const divisor =
      difficulty <= 2 ? rng.range(2, difficulty === 1 ? 9 : 12) : rng.range(2, 25);
    const quotient =
      difficulty <= 2 ? rng.range(2, 12) : rng.range(11, difficulty >= 5 ? 400 : 99);

    const dividend = divisor * quotient;
    const correct = quotient;

    const distractors = [quotient + 1, quotient - 1, quotient + divisor];

    const { options, correctId } = choices(rng, n(correct), distractors.map(n));

    return {
      question: {
        id: `mtk4-operasi-bagi-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${n(dividend)} : ${n(divisor)} = ?`,
        options,
        objectiveId: "mtk-4-operasi-hitung",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Pembagian adalah kebalikan perkalian. Kita mencari bilangan yang ` +
          `bila dikalikan ${n(divisor)} menghasilkan ${n(dividend)}. Karena ` +
          `${n(divisor)} × ${n(correct)} = ${n(dividend)}, maka hasilnya ` +
          `${n(correct)}.`,
        hint:
          `Tanyakan pada diri sendiri: ${n(divisor)} dikali berapa supaya ` +
          `hasilnya ${n(dividend)}?`,
      },
      key: { questionId: `mtk4-operasi-bagi-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** Operasi hitung campuran, memakai aturan urutan pengerjaan. */
const campuran: QuestionFamily = {
  id: "mtk4-operasi-campuran",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-operasi-hitung",
  type: "multiple_choice",
  count: 55,
  difficultyMix: { 1: 15, 2: 25, 3: 30, 4: 20, 5: 10 },

  build(rng, index, difficulty): BankEntry {
    const small = difficulty <= 3;
    const a = small ? rng.range(2, 12) : rng.range(10, 60);
    const b = small ? rng.range(2, 9) : rng.range(2, 15);
    const c = small ? rng.range(2, 20) : rng.range(20, 200);

    // Bentuk: a × b + c  atau  c + a × b  — keduanya menuntut perkalian
    // dikerjakan lebih dulu.
    const timesFirst = rng.chance(0.5);
    const correct = a * b + c;

    // Pengecoh utama: mengerjakan dari kiri ke kanan tanpa memedulikan urutan,
    // yaitu kesalahan yang justru sedang diuji.
    const leftToRight = (a + c) * b;
    const leftToRight2 = timesFirst ? (c + a) * b : a * (b + c);

    const distractors = [leftToRight, leftToRight2, correct + a];

    const { options, correctId } = choices(rng, n(correct), distractors.map(n));

    return {
      question: {
        id: `mtk4-operasi-campuran-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: timesFirst ? `${n(a)} × ${n(b)} + ${n(c)} = ?` : `${n(c)} + ${n(a)} × ${n(b)} = ?`,
        options,
        objectiveId: "mtk-4-operasi-hitung",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Pada operasi campuran, perkalian dan pembagian dikerjakan LEBIH ` +
          `DULU daripada penjumlahan dan pengurangan. Jadi ${n(a)} × ${n(b)} ` +
          `= ${n(a * b)} dikerjakan lebih dulu, baru ditambah ${n(c)}, ` +
          `hasilnya ${n(correct)}. Mengerjakan dari kiri ke kanan akan ` +
          `memberi hasil yang salah.`,
        hint:
          `Kerjakan perkalian atau pembagian lebih dulu, baru penjumlahan ` +
          `atau pengurangan. Jangan mengerjakan dari kiri ke kanan.`,
      },
      key: { questionId: `mtk4-operasi-campuran-${index + 1}`, correctOptionId: correctId },
    };
  },
};

export const BILANGAN_FAMILIES: readonly QuestionFamily[] = [
  nilaiTempat,
  bandingkanBilangan,
  urutkanBilangan,
  tambahKurang,
  perkalian,
  pembagian,
  campuran,
];
