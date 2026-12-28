/**
 * POLA SOAL MATEMATIKA KELAS 6 — BILANGAN BULAT, OPERASI CAMPURAN, BANGUN RUANG.
 *
 * Melayani tujuan:
 *   mtk-6-bilangan-bulat  — operasi hitung bilangan bulat
 *   mtk-6-operasi-campuran — urutan operasi hitung
 *   mtk-6-bangun-ruang    — volume bangun ruang
 *
 * MENGAPA BILANGAN BULAT NEGATIF PENTING DI JENJANG INI:
 * Sampai kelas 5, anak hanya berurusan dengan bilangan yang lebih besar berarti
 * lebih banyak. Mulai kelas 6, aturan itu tidak lagi berlaku: −8 lebih kecil
 * daripada −3 meskipun angka 8 lebih besar daripada 3. Peralihan cara berpikir
 * inilah yang paling sering gagal, dan setiap pengecoh di sini dibangun dari
 * kegagalan itu.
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

/**
 * Menulis bilangan desimal dengan KOMA, sesuai kaidah penulisan Indonesia.
 *
 * Wajib dipakai di seluruh teks yang dibaca anak — termasuk pembahasan.
 * Versi pertama soal kerucut menuliskan pilihan jawaban sebagai "392,86"
 * (koma) tetapi pembahasannya sebagai "392.86" (titik). Dua penulisan berbeda
 * untuk bilangan yang sama membingungkan, dan pada pelajaran yang justru
 * tentang aturan penulisan bilangan, itu mengajarkan hal yang salah.
 */
function des(value: number): string {
  if (value === 0) return "0";
  return value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

/** Menulis bilangan negatif dengan tanda minus yang terbaca. */
function bil(value: number): string {
  if (value === 0) return "0";
  return value < 0 ? `−${n(Math.abs(value))}` : n(value);
}


// ============================================================
// BILANGAN BULAT
// ============================================================

const bilanganBulat: QuestionFamily = {
  id: "mtk6-bilangan-bulat",
  subjectId: "matematika",
  grade: 6,
  objectiveId: "mtk-6-bilangan-bulat",
  type: "multiple_choice",
  count: 80,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 20 : difficulty <= 4 ? 60 : 150;
    const a = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
    const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);

    const bentuk = rng.int(3);
    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      correct = a + b;
      prompt = `${bil(a)} + ${bil(b)} = ?`;
      // Pengecoh: menjumlahkan angkanya lalu memakai tanda yang salah —
      // kekeliruan paling khas pada penjumlahan bilangan bulat.
      pengecoh = [
        Math.abs(a) + Math.abs(b) === Math.abs(correct)
          ? -correct
          : Math.abs(a) + Math.abs(b),
        Math.abs(a) - Math.abs(b),
        -a - b,
      ];
      explanation =
        `Menjumlahkan bilangan bulat berarti bergerak pada garis bilangan: ` +
        `dari ${bil(a)}, bergerak ${b >= 0 ? "ke kanan" : "ke kiri"} sejauh ` +
        `${Math.abs(b)} langkah, sehingga berhenti di ${bil(correct)}. ` +
        `Tanda hasilnya ditentukan oleh arah gerak, bukan oleh angka yang ` +
        `lebih besar.`;
      hint = `Bayangkan garis bilangan: mulai dari ${bil(a)}, lalu bergerak ${b >= 0 ? "ke kanan" : "ke kiri"} ${Math.abs(b)} langkah.`;
    } else if (bentuk === 1) {
      correct = a - b;
      prompt = `${bil(a)} − ${bil(b)} = ?`;
      pengecoh = [a + b, Math.abs(a) - Math.abs(b), -correct];
      explanation =
        `Mengurangi sama dengan menambah lawannya: ${bil(a)} − (${bil(b)}) = ` +
        `${bil(a)} + (${bil(-b)}) = ${bil(correct)}. Mengurangi bilangan ` +
        `negatif berarti bergerak KE KANAN pada garis bilangan.`;
      hint = `Mengurangi ${bil(b)} sama dengan menambah ${bil(-b)}.`;
    } else {
      correct = a * b;
      prompt = `${bil(a)} × ${bil(b)} = ?`;
      // Pengecoh: salah tanda — inilah kesalahan yang paling sering terjadi.
      pengecoh = [-correct, Math.abs(a) * Math.abs(b) + 1, Math.abs(a) + Math.abs(b)];
      const negatif = a < 0 !== b < 0;
      explanation =
        `Kalikan angkanya lebih dahulu: ${n(Math.abs(a))} × ${n(Math.abs(b))} = ` +
        `${n(Math.abs(correct))}. Lalu tentukan tandanya: ` +
        `${negatif ? "karena tandanya BERBEDA, hasilnya negatif" : "karena tandanya SAMA, hasilnya positif"}, ` +
        `sehingga hasilnya ${bil(correct)}.`;
      hint = `Kalikan angkanya dulu, baru tentukan tandanya: tanda berbeda menghasilkan negatif.`;
    }

    const { options, correctId } = choices(rng, bil(correct), pengecoh.map(bil));

    return {
      question: {
        id: `mtk6-bilangan-bulat-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-6-bilangan-bulat",
        subjectId: "matematika",
        grade: 6,
        explanation,
        hint,
      },
      key: { questionId: `mtk6-bilangan-bulat-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// OPERASI CAMPURAN — URUTAN PENGERJAAN
// ============================================================

const operasiCampuran: QuestionFamily = {
  id: "mtk6-operasi-campuran",
  subjectId: "matematika",
  grade: 6,
  objectiveId: "mtk-6-operasi-campuran",
  type: "multiple_choice",
  count: 75,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 12 : difficulty <= 4 ? 25 : 40;
    const a = rng.range(2, batas);
    const b = rng.range(2, batas);
    const c = rng.range(2, batas);

    // Tiga bentuk urutan operasi. Masing-masing punya pengecoh yang berasal
    // dari MENGERJAKAN DARI KIRI KE KANAN — kekeliruan yang paling sering.
    const bentuk = rng.int(difficulty <= 2 ? 2 : 3);
    let prompt: string;
    let correct: number;
    let kiriKeKanan: number;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      prompt = `${a} + ${b} × ${c} = ?`;
      correct = a + b * c;
      kiriKeKanan = (a + b) * c;
      explanation =
        `Perkalian dikerjakan SEBELUM penjumlahan. Jadi hitung ${b} × ${c} = ` +
        `${b * c} lebih dahulu, baru ${a} + ${b * c} = ${correct}. ` +
        `Mengerjakan dari kiri ke kanan memberi ${kiriKeKanan} — itu keliru ` +
        `karena urutan operasi bukan urutan penulisan.`;
      hint = `Kerjakan perkaliannya lebih dahulu, baru penjumlahannya.`;
    } else if (bentuk === 1) {
      prompt = `${a} × (${b} + ${c}) = ?`;
      correct = a * (b + c);
      kiriKeKanan = a * b + c;
      explanation =
        `Tanda kurung dikerjakan PALING DAHULU. Jadi ${b} + ${c} = ${b + c} ` +
        `lebih dahulu, baru ${a} × ${b + c} = ${correct}. Kurung sengaja ` +
        `dipakai untuk mengubah urutan yang biasa berlaku.`;
      hint = `Kerjakan yang di dalam kurung lebih dahulu.`;
    } else {
      prompt = `(${a} + ${b}) × ${c} − ${a} = ?`;
      correct = (a + b) * c - a;
      kiriKeKanan = (a + b) * c;
      explanation =
        `Kerjakan bertahap sesuai urutan: kurung lebih dahulu (${a} + ${b} = ` +
        `${a + b}), lalu perkalian (${a + b} × ${c} = ${(a + b) * c}), ` +
        `terakhir pengurangan (${(a + b) * c} − ${a} = ${correct}). ` +
        `Pengurangan yang terakhir mudah terlewat.`;
      hint = `Kurung dulu, lalu perkalian, terakhir pengurangan.`;
    }

    const pengecoh = [kiriKeKanan, correct + a, correct - b];
    const { options, correctId } = choices(rng, n(correct), pengecoh.map(n));

    return {
      question: {
        id: `mtk6-operasi-campuran-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-6-operasi-campuran",
        subjectId: "matematika",
        grade: 6,
        explanation,
        hint,
      },
      key: { questionId: `mtk6-operasi-campuran-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// BANGUN RUANG — VOLUME
// ============================================================

const bangunRuang: QuestionFamily = {
  id: "mtk6-bangun-ruang",
  subjectId: "matematika",
  grade: 6,
  objectiveId: "mtk-6-bangun-ruang",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 10 : difficulty <= 4 ? 20 : 35;
    const bentuk = rng.int(3);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const s = rng.range(2, batas);
      correct = s ** 3;
      prompt = `Sebuah kubus memiliki panjang rusuk ${s} cm. Berapakah volumenya?`;
      // Pengecoh: memakai rumus luas permukaan dan lupa mengubik.
      pengecoh = [s * s, 6 * s * s, s * s * 2];
      explanation =
        `Volume kubus = rusuk × rusuk × rusuk = ${s} × ${s} × ${s} = ` +
        `${n(correct)} cm³. Perhatikan satuannya cm³ (sentimeter KUBIK) — ` +
        `satuan inilah yang membedakan volume dari luas. ${s * s} adalah ` +
        `luas satu sisinya, bukan volumenya.`;
      hint = `Volume kubus = rusuk × rusuk × rusuk.`;
    } else if (bentuk === 1) {
      const p = rng.range(2, batas);
      const l = rng.range(2, batas);
      const t = rng.range(2, batas);
      correct = p * l * t;
      prompt = `Sebuah balok berukuran panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm. Berapakah volumenya?`;
      pengecoh = [p + l + t, 2 * (p * l + p * t + l * t), p * l];
      explanation =
        `Volume balok = panjang × lebar × tinggi = ${p} × ${l} × ${t} = ` +
        `${n(correct)} cm³. ${p + l + t} adalah jumlah rusuknya, dan ` +
        `${p * l} hanya luas alasnya — keduanya bukan volume.`;
      hint = `Kalikan panjang, lebar, dan tingginya.`;
    } else {
      const r = rng.range(2, difficulty <= 2 ? 7 : 14);
      const phi = rng.chance(0.5) ? 22 / 7 : 3.14;
      const tinggi = r * 3;
      const phiTeks = phi === 22 / 7 ? "22/7" : "3,14";

      // PERHITUNGAN INI PERNAH SALAH, DAN PEMBAHASANNYA IKUT SALAH.
      //
      // Versi pertama menulis `(1/3) * phi * r * r * r` — memakai r sebagai
      // tinggi, padahal tingginya 3r. Akibatnya jawabannya sepertiga dari yang
      // seharusnya, DAN pembahasannya menyatakan persamaan yang keliru:
      // tertulis "1/3 × 22/7 × 5² × 15 = 130,95", padahal hasil sebenarnya
      // 392,86. Anak yang membaca pembahasan itu belajar hal yang salah, dan
      // itu lebih buruk daripada tidak ada pembahasan sama sekali.
      //
      // Rumus: V = 1/3 × π × r² × t. Karena t = 3r, hasilnya = π × r³.
      correct = Number(((1 / 3) * phi * r * r * tinggi).toFixed(2));

      prompt =
        `Sebuah kerucut memiliki jari-jari ${r} cm dan tinggi ${tinggi} cm. ` +
        `Berapakah volumenya? (π = ${phiTeks})`;

      // Pengecoh: lupa membagi tiga (menghasilkan volume TABUNG), dan lupa
      // mengalikan tinggi sama sekali.
      pengecoh = [
        Number((phi * r * r * tinggi).toFixed(2)),
        Number((phi * r * r).toFixed(2)),
        Number(((1 / 3) * phi * r * r).toFixed(2)),
      ];
      explanation =
        `Volume kerucut = 1/3 × π × r² × t = 1/3 × ${phiTeks} × ${r}² × ` +
        `${tinggi} = ${des(correct)} cm³. Faktor 1/3 itulah yang membedakan kerucut ` +
        `dari tabung — kerucut hanya sepertiga tabung yang alas dan tingginya ` +
        `sama. Melupakannya membuat hasilnya tiga kali terlalu besar.`;
      hint = `Volume kerucut adalah sepertiga volume tabung dengan alas dan tinggi yang sama.`;
    }

    const teks = (v: number) => v.toLocaleString("id-ID");
    const { options, correctId } = choices(rng, teks(correct), pengecoh.map(teks));

    return {
      question: {
        id: `mtk6-bangun-ruang-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-6-bangun-ruang",
        subjectId: "matematika",
        grade: 6,
        explanation,
        hint,
      },
      key: { questionId: `mtk6-bangun-ruang-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT
// ============================================================

const isianBulat: QuestionFamily = {
  id: "mtk6-isian",
  subjectId: "matematika",
  grade: 6,
  objectiveId: "mtk-6-bilangan-bulat",
  type: "short_answer",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const batas = difficulty <= 2 ? 20 : difficulty <= 4 ? 60 : 120;
    const bentuk = rng.int(2);

    let prompt: string;
    let jawaban: number;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const a = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      const b = rng.range(1, batas) * (rng.chance(0.5) ? -1 : 1);
      jawaban = a + b;
      prompt = `Berapakah ${bil(a)} + ${bil(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Dari ${bil(a)} bergerak ${b >= 0 ? "ke kanan" : "ke kiri"} ` +
        `${Math.abs(b)} langkah, berhenti di ${bil(jawaban)}.`;
      hint = `Gunakan garis bilangan.`;
    } else {
      const s = rng.range(2, difficulty <= 2 ? 9 : 20);
      jawaban = s ** 3;
      prompt = `Berapakah volume kubus dengan rusuk ${s} cm? Tulis jawabanmu berupa angka saja (dalam cm³).`;
      explanation = `Volume kubus = ${s} × ${s} × ${s} = ${n(jawaban)} cm³.`;
      hint = `Kalikan rusuknya tiga kali.`;
    }

    return {
      question: {
        id: `mtk6-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-6-bilangan-bulat",
        subjectId: "matematika",
        grade: 6,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk6-isian-${index + 1}`,
        correctOptionId: null,
        acceptedAnswers: [String(jawaban), n(jawaban), String(jawaban).replace("-", "−")],
      },
    };
  },
};

export const MATEMATIKA_K6_FAMILIES: readonly QuestionFamily[] = [
  bilanganBulat,
  operasiCampuran,
  bangunRuang,
  isianBulat,
];
