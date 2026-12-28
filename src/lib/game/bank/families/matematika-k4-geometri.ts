/**
 * POLA SOAL MATEMATIKA KELAS 4 — GEOMETRI, KPK/FPB, DAN TIPE SOAL LAIN.
 *
 * Melayani tujuan:
 *   mtk-4-bangun-datar   — sifat bangun datar, keliling, luas
 *   mtk-4-kpk-fpb        — kelipatan persekutuan dan faktor persekutuan
 *   mtk-4-bilangan-cacah — kelipatan dan faktor (tipe benar/salah)
 *   mtk-4-operasi-hitung — hitungan (tipe isian singkat)
 *
 * MENGAPA ADA TIPE SOAL BERBEDA:
 * Pilihan ganda mudah dinilai tetapi dapat dijawab dengan menebak — dengan
 * empat pilihan, menebak memberi 25% benar. Untuk mengukur capaian, campuran
 * tipe soal diperlukan:
 * - Pilihan ganda: menguji pengenalan dan penalaran.
 * - Benar/salah: menguji apakah anak dapat menilai pernyataan; menebak hanya
 *   memberi 50%, dan pernyataan yang dirancang cermat menuntut pemahaman.
 * - Isian singkat: TIDAK dapat ditebak sama sekali. Anak harus menghasilkan
 *   jawabannya sendiri, sehingga tipe ini paling kuat mengukur penguasaan.
 */

import type { BankEntry, QuestionFamily } from "../types";
import type { Rng } from "../rng";

function n(value: number): string {
  return value.toLocaleString("id-ID");
}

function choices(
  rng: Rng,
  correctValue: string | number,
  distractorTexts: readonly (string | number)[]
): { options: { id: string; text: string }[]; correctId: string } {
  const correctText = String(correctValue);
  const correct = String(correctText);
  const unique: string[] = [];
  for (const d of distractorTexts) {
    const text = String(d);
    if (text !== correct && !unique.includes(text)) unique.push(text);
  }
  let bump = 1;
  while (unique.length < 3) {
    const candidate = String(Number(correct) + bump);
    if (candidate !== correct && !unique.includes(candidate)) unique.push(candidate);
    bump += 1;
  }

  const options = rng.shuffle([correct, ...unique.slice(0, 3)]).map((text, i) => ({
    id: String.fromCharCode(97 + i),
    text,
  }));
  return { options, correctId: options.find((o) => o.text === correct)!.id };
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

/** Tipe soal benar/salah selalu memakai dua pilihan yang sama. */
function trueFalse(correctIsTrue: boolean): {
  options: { id: string; text: string }[];
  correctId: string;
} {
  return {
    options: [
      { id: "a", text: "Benar" },
      { id: "b", text: "Salah" },
    ],
    correctId: correctIsTrue ? "a" : "b",
  };
}

// ============================================================
// BANGUN DATAR
// ============================================================

const BANGUN: readonly {
  readonly nama: string;
  readonly sisi: number;
  readonly sifat: string;
  readonly empatSudutSikuSiku: boolean;
}[] = [
  { nama: "persegi", sisi: 4, sifat: "keempat sisinya sama panjang", empatSudutSikuSiku: true },
  { nama: "persegi panjang", sisi: 4, sifat: "sisi-sisi yang berhadapan sama panjang", empatSudutSikuSiku: true },
  { nama: "segitiga sama sisi", sisi: 3, sifat: "ketiga sisinya sama panjang", empatSudutSikuSiku: false },
  { nama: "segitiga siku-siku", sisi: 3, sifat: "salah satu sudutnya 90 derajat", empatSudutSikuSiku: false },
  { nama: "jajar genjang", sisi: 4, sifat: "sisi berhadapan sejajar dan sama panjang", empatSudutSikuSiku: false },
  { nama: "trapesium", sisi: 4, sifat: "memiliki tepat sepasang sisi sejajar", empatSudutSikuSiku: false },
];

/** Keliling bangun datar. */
const keliling: QuestionFamily = {
  id: "mtk4-bangun-keliling",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bangun-datar",
  type: "multiple_choice",
  count: 55,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Rentang sisi diperlebar dan soal diberi konteks berbeda-beda.
    //
    // Versi pertama hanya memakai 11 nilai sisi pada tingkat mudah, sehingga
    // keluarga ini cuma menghasilkan 18 soal unik dari 55 yang diminta.
    // Pelajarannya: variasi sebuah pola tidak hanya datang dari ANGKANYA,
    // tetapi juga dari KONTEKS dan KALIMAT soalnya. Menambah konteks jauh lebih
    // berguna daripada sekadar memperbesar angka — soal yang berbeda konteks
    // menuntut anak memahami situasinya, bukan sekadar menghitung.
    const scale = difficulty <= 2 ? rng.range(2, 40) : rng.range(10, difficulty >= 5 ? 300 : 90);

    // Bentuk soal berganti menurut tingkat: persegi (paling sederhana),
    // lalu persegi panjang, lalu segitiga yang menuntut penjumlahan tiga sisi.
    const bentuk = difficulty <= 2 ? "persegi" : difficulty <= 4 ? "persegi-panjang" : "segitiga";

    let prompt: string;
    let correct: number;
    let langkah: string;

    // Konteks membuat soal terasa nyata sekaligus melipatgandakan variasi.
    const konteks = rng.pick([
      "Sebuah",
      "Sebuah",
      "Sebuah",
    ]);
    const benda = rng.pick([
      "kebun", "sawah", "kolam", "papan tulis", "ubin lantai", "taman",
      "kertas gambar", "lapangan", "petak ladang", "bingkai foto",
    ]);
    const satuan = rng.pick(["cm", "m"]);

    if (bentuk === "persegi") {
      correct = 4 * scale;
      prompt =
        `${konteks} ${benda} berbentuk persegi memiliki panjang sisi ` +
        `${n(scale)} ${satuan}. Berapakah kelilingnya?`;
      langkah =
        `Keliling persegi = 4 × sisi = 4 × ${n(scale)} = ${n(correct)} ${satuan}.`;
    } else if (bentuk === "persegi-panjang") {
      const lebar = Math.max(2, Math.floor(scale / 2));
      correct = 2 * (scale + lebar);
      prompt =
        `${konteks} ${benda} berbentuk persegi panjang memiliki panjang ` +
        `${n(scale)} ${satuan} dan lebar ${n(lebar)} ${satuan}. Berapakah ` +
        `kelilingnya?`;
      langkah =
        `Keliling persegi panjang = 2 × (panjang + lebar) = ` +
        `2 × (${n(scale)} + ${n(lebar)}) = ${n(correct)} ${satuan}.`;
    } else {
      const b = Math.max(2, Math.floor(scale / 2));
      const c = Math.max(3, Math.floor(scale / 3));
      correct = scale + b + c;
      prompt =
        `${konteks} ${benda} berbentuk segitiga memiliki panjang sisi ` +
        `${n(scale)} ${satuan}, ${n(b)} ${satuan}, dan ${n(c)} ${satuan}. ` +
        `Berapakah kelilingnya?`;
      langkah =
        `Keliling segitiga = jumlah ketiga sisinya = ${n(scale)} + ${n(b)} + ` +
        `${n(c)} = ${n(correct)} ${satuan}.`;
    }

    // Pengecoh dari kesalahan rumus yang lazim: memakai rumus luas, atau lupa
    // mengalikan dua.
    const distractors = [scale * scale, correct / 2, correct + scale];

    const { options, correctId } = choices(rng, correct, distractors.map(n));

    return {
      question: {
        id: `mtk4-bangun-keliling-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-4-bangun-datar",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `${langkah} Keliling adalah panjang seluruh tepi bangun, jadi ` +
          `caranya MENJUMLAHKAN semua sisinya — bukan mengalikan sisi untuk ` +
          `mendapat luas.`,
        hint:
          `Keliling berarti panjang tepinya. Jumlahkan semua sisinya, dan ` +
          `hati-hati jangan memakai rumus luas.`,
      },
      key: { questionId: `mtk4-bangun-keliling-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** Luas bangun datar. */
const luas: QuestionFamily = {
  id: "mtk4-bangun-luas",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bangun-datar",
  type: "multiple_choice",
  count: 55,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const p = difficulty <= 2 ? rng.range(2, 12) : rng.range(8, difficulty >= 5 ? 120 : 40);
    const l = difficulty <= 2 ? rng.range(2, 9) : rng.range(5, difficulty >= 5 ? 80 : 30);

    const isPersegi = difficulty <= 2 && rng.chance(0.5);

    let prompt: string;
    let correct: number;
    let langkah: string;

    if (isPersegi) {
      correct = p * p;
      prompt = `Sebuah persegi memiliki panjang sisi ${n(p)} cm. Berapakah luasnya?`;
      langkah = `Luas persegi = sisi × sisi = ${n(p)} × ${n(p)} = ${n(correct)} cm².`;
    } else {
      correct = p * l;
      prompt =
        `Sebuah persegi panjang memiliki panjang ${n(p)} cm dan lebar ` +
        `${n(l)} cm. Berapakah luasnya?`;
      langkah =
        `Luas persegi panjang = panjang × lebar = ${n(p)} × ${n(l)} = ` +
        `${n(correct)} cm².`;
    }

    // Pengecoh: memakai rumus keliling — kekeliruan paling sering antara luas
    // dan keliling.
    const distractors = [
      isPersegi ? 4 * p : 2 * (p + l),
      correct / 2,
      isPersegi ? p * 2 : p + l,
    ];

    const { options, correctId } = choices(rng, correct, distractors.map(n));

    return {
      question: {
        id: `mtk4-bangun-luas-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-4-bangun-datar",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `${langkah} Luas adalah besar daerah yang ditutupi bangun, sehingga ` +
          `satuannya sentimeter PERSEGI (cm²) — berbeda dari keliling yang ` +
          `satuannya sentimeter biasa.`,
        hint:
          `Luas berarti besar daerahnya, bukan panjang tepinya. Untuk persegi ` +
          `panjang, kalikan panjang dengan lebar.`,
      },
      key: { questionId: `mtk4-bangun-luas-${index + 1}`, correctOptionId: correctId },
    };
  },
};

/** Sifat bangun datar, disajikan sebagai pernyataan benar/salah. */
const sifatBangun: QuestionFamily = {
  id: "mtk4-bangun-sifat",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bangun-datar",
  type: "true_false",
  count: 40,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bangun = rng.pick(BANGUN);
    const other = rng.pick(BANGUN.filter((b) => b.nama !== bangun.nama));

    // Separuh soal menyatakan sifat yang BENAR, separuhnya sengaja
    // dipertukarkan dengan bangun lain sehingga menjadi SALAH. Tanpa
    // keseimbangan ini, anak dapat menjawab "Benar" terus dan tetap tinggi.
    const isTrue = rng.chance(0.5);
    const sumber = isTrue ? bangun : other;

    const namaBangun = `${bangun.nama.charAt(0).toUpperCase()}${bangun.nama.slice(1)}`;
    const namaSumber = `${sumber.nama.charAt(0).toUpperCase()}${sumber.nama.slice(1)}`;

    // TIGA BENTUK PERNYATAAN.
    //
    // Diperlukan karena 6 bangun hanya memberi 12 kombinasi dasar — jauh dari
    // 40 soal yang diminta, dan memaksakan jumlahnya akan menghasilkan soal
    // kembar. Tiap bentuk menuntut cara berpikir yang sedikit berbeda:
    // bentuk 1 menilai ciri, bentuk 2 menghitung sisi, bentuk 3 mengenali
    // sudut. Ketiganya tetap menguji konsep bangun datar yang sama.
    const bentuk = rng.int(3);

    let prompt: string;
    let explanation: string;

    if (bentuk === 0) {
      prompt = `${namaBangun} memiliki ciri ${sumber.sifat}.`;
      explanation = isTrue
        ? `Pernyataan itu benar. ${namaBangun} memang ${bangun.sifat}, dan ciri itulah yang membedakannya dari bangun lain.`
        : `Pernyataan itu salah. Ciri "${sumber.sifat}" adalah ciri ${namaSumber}, bukan ${bangun.nama}. ${namaBangun} justru ${bangun.sifat}.`;
    } else if (bentuk === 1) {
      // Bentuk 2: jumlah sisi. Bilangan yang dipakai bergeser satu bila
      // pernyataannya harus salah.
      const jumlahBenar = bangun.sisi;
      const jumlahDisebut = isTrue ? jumlahBenar : jumlahBenar + 1;
      prompt = `${namaBangun} memiliki ${jumlahDisebut} sisi.`;
      explanation = isTrue
        ? `Pernyataan itu benar. ${namaBangun} memang memiliki ${jumlahBenar} sisi.`
        : `Pernyataan itu salah. ${namaBangun} memiliki ${jumlahBenar} sisi, bukan ${jumlahDisebut}. Menghitung sisi berarti menghitung seluruh ruas garis yang membentuk tepinya.`;
    } else {
      // Bentuk 3: jumlah sudut siku-siku. Teks ciri sisi tidak bisa dipakai
      // untuk menebak sudut; nyatakan sifat ini secara eksplisit per bangun.
      // Klaim empat sudut siku-siku hanya berlaku untuk persegi dan persegi
      // panjang, sehingga tidak ambigu untuk trapesium atau jajar genjang.
      const menyatakanPunya = isTrue
        ? bangun.empatSudutSikuSiku
        : !bangun.empatSudutSikuSiku;
      prompt = menyatakanPunya
        ? `${namaBangun} memiliki empat sudut siku-siku.`
        : `${namaBangun} tidak memiliki empat sudut siku-siku.`;
      const faktaSudut = bangun.empatSudutSikuSiku
        ? `${namaBangun} memiliki empat sudut siku-siku.`
        : `${namaBangun} tidak memiliki empat sudut siku-siku.`;
      explanation = isTrue
        ? `Pernyataan itu benar. ${faktaSudut}`
        : `Pernyataan itu salah. ${faktaSudut}`;
    }

    const { options, correctId } = trueFalse(isTrue);

    return {
      question: {
        id: `mtk4-bangun-sifat-${index + 1}`,
        type: "true_false",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-4-bangun-datar",
        subjectId: "matematika",
        grade: 4,
        explanation,
        hint:
          `Ingat kembali ciri tiap bangun: jumlah sisi, panjang sisi, dan ` +
          `besar sudutnya. Ciri yang disebut itu milik bangun yang mana?`,
      },
      key: { questionId: `mtk4-bangun-sifat-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KPK DAN FPB
// ============================================================

const kpkFpb: QuestionFamily = {
  id: "mtk4-kpk-fpb",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-kpk-fpb",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 20, 2: 30, 3: 28, 4: 14, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const maxBase = difficulty <= 2 ? 12 : difficulty <= 4 ? 30 : 60;

    const a = rng.range(2, maxBase);
    let b = rng.range(2, maxBase);
    let guard = 0;
    while (b === a && guard < 30) {
      b = rng.range(2, maxBase);
      guard += 1;
    }
    if (b === a) b = a + 1;

    const isKpk = rng.chance(0.5);
    const g = gcd(a, b);
    const correct = isKpk ? (a * b) / g : g;

    // Pengecoh: TERTUKAR antara KPK dan FPB — kekeliruan yang paling sering
    // terjadi, dan menunjukkan apakah anak benar-benar membedakan keduanya.
    const swapped = isKpk ? g : (a * b) / g;
    const distractors = [swapped, correct + 1, a * b];

    const { options, correctId } = choices(rng, correct, distractors.map(n));

    const singkatan = isKpk ? "KPK" : "FPB";
    const kepanjangan = isKpk
      ? "Kelipatan Persekutuan Terkecil"
      : "Faktor Persekutuan Terbesar";

    return {
      question: {
        id: `mtk4-kpk-fpb-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${singkatan} dari ${n(a)} dan ${n(b)} adalah?`,
        options,
        objectiveId: "mtk-4-kpk-fpb",
        subjectId: "matematika",
        grade: 4,
        explanation: isKpk
          ? `${kepanjangan} adalah bilangan TERKECIL yang habis dibagi oleh ` +
            `kedua bilangan. Karena ${n(a)} × ${n(b)} = ${n(a * b)} dan faktor ` +
            `persekutuan terbesarnya ${n(g)}, maka KPK = ${n(a * b)} : ${n(g)} ` +
            `= ${n(correct)}. KPK selalu lebih besar atau sama dengan kedua ` +
            `bilangan itu.`
          : `${kepanjangan} adalah bilangan TERBESAR yang dapat membagi habis ` +
            `kedua bilangan. Bilangan terbesar yang membagi habis ${n(a)} dan ` +
            `${n(b)} adalah ${n(correct)}. FPB selalu lebih kecil atau sama ` +
            `dengan bilangan terkecil di antara keduanya.`,
        hint: isKpk
          ? `KPK adalah kelipatan bersama yang paling kecil — hasilnya lebih ` +
            `besar dari kedua bilangan itu.`
          : `FPB adalah pembagi bersama yang paling besar — hasilnya lebih ` +
            `kecil dari kedua bilangan itu.`,
      },
      key: { questionId: `mtk4-kpk-fpb-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KELIPATAN DAN FAKTOR (benar/salah)
// ============================================================

const kelipatanFaktor: QuestionFamily = {
  id: "mtk4-bilangan-kelipatan",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-bilangan-cacah",
  type: "true_false",
  count: 45,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const base = rng.range(2, difficulty <= 2 ? 9 : 15);

    // Separuh pernyataan dibuat BENAR dengan memakai kelipatan sungguhan,
    // separuh dibuat SALAH dengan menggeser satu angka. Keseimbangan ini
    // penting agar anak tidak bisa menjawab "Benar" terus.
    const isTrue = rng.chance(0.5);
    const multiplier = rng.range(2, difficulty <= 2 ? 9 : 20);
    const value = isTrue ? base * multiplier : base * multiplier + 1;

    const { options, correctId } = trueFalse(isTrue);

    return {
      question: {
        id: `mtk4-bilangan-kelipatan-${index + 1}`,
        type: "true_false",
        difficulty,
        prompt: `${n(value)} adalah kelipatan dari ${n(base)}.`,
        options,
        objectiveId: "mtk-4-bilangan-cacah",
        subjectId: "matematika",
        grade: 4,
        explanation: isTrue
          ? `Pernyataan itu benar. ${n(value)} : ${n(base)} = ${n(multiplier)} ` +
            `dengan hasil bulat, jadi ${n(value)} memang kelipatan ${n(base)}. ` +
            `Sebuah bilangan disebut kelipatan bila habis dibagi bilangan itu.`
          : `Pernyataan itu salah. ${n(value)} : ${n(base)} tidak menghasilkan ` +
            `bilangan bulat. Kelipatan ${n(base)} yang berdekatan adalah ` +
            `${n(base * multiplier)} dan ${n(base * (multiplier + 1))}. ` +
            `Sebuah bilangan hanya disebut kelipatan bila habis dibagi.`,
        hint:
          `Bagi bilangan itu dengan ${n(base)}. Bila hasilnya bulat tanpa ` +
          `sisa, ia kelipatan. Bila ada sisa, ia bukan kelipatan.`,
      },
      key: { questionId: `mtk4-bilangan-kelipatan-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT — TIDAK DAPAT DITEBAK
// ============================================================

/**
 * Soal isian singkat.
 *
 * Tipe ini paling kuat mengukur penguasaan karena anak harus MENGHASILKAN
 * jawabannya, bukan memilih dari empat kemungkinan. Pilihan ganda memberi
 * peluang benar 25% dengan menebak; isian singkat tidak memberi peluang itu.
 *
 * Jawaban diterima dalam beberapa bentuk penulisan — "42", "42 cm",
 * "42cm" — supaya penilaian mengukur pemahaman matematika, bukan ketelitian
 * menulis satuan. Pencocokan teks dilakukan oleh mekanisme yang sudah ada di
 * answers.ts, yang menormalkan spasi dan huruf besar-kecil.
 */
const isianSingkat: QuestionFamily = {
  id: "mtk4-operasi-isian",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-operasi-hitung",
  type: "short_answer",
  count: 55,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bentuk = rng.int(3);

    let prompt: string;
    let correct: number;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const max = difficulty <= 2 ? 99 : difficulty <= 4 ? 9999 : 99999;
      const a = rng.range(10, max);
      const b = rng.range(10, max);
      correct = a + b;
      prompt = `Berapakah hasil dari ${n(a)} + ${n(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Jumlahkan bersusun mulai dari satuan. Bila satu posisi mencapai 10 ` +
        `atau lebih, simpan 1 ke posisi berikutnya. Hasilnya ${n(correct)}.`;
      hint = `Susun bersusun, jumlahkan dari kanan, dan jangan lupa menyimpan.`;
    } else if (bentuk === 1) {
      const max = difficulty <= 2 ? 12 : difficulty <= 4 ? 99 : 999;
      const a = rng.range(2, max);
      const b = rng.range(2, difficulty <= 2 ? 9 : 25);
      correct = a * b;
      prompt = `Berapakah hasil dari ${n(a)} × ${n(b)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Perkalian adalah penjumlahan berulang. ${n(a)} × ${n(b)} = ` +
        `${n(correct)}.`;
      hint = `Ingat tabel perkalian, atau kalikan bersusun.`;
    } else {
      const divisor = rng.range(2, difficulty <= 2 ? 9 : 25);
      const quotient = rng.range(2, difficulty <= 2 ? 12 : 99);
      correct = quotient;
      prompt = `Berapakah hasil dari ${n(divisor * quotient)} : ${n(divisor)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Pembagian adalah kebalikan perkalian. Karena ${n(divisor)} × ` +
        `${n(correct)} = ${n(divisor * quotient)}, maka hasilnya ${n(correct)}.`;
      hint = `${n(divisor)} dikali berapa supaya hasilnya ${n(divisor * quotient)}?`;
    }

    return {
      question: {
        id: `mtk4-operasi-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-4-operasi-hitung",
        subjectId: "matematika",
        grade: 4,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk4-operasi-isian-${index + 1}`,
        correctOptionId: null,
        // Beberapa bentuk penulisan diterima: jawaban telanjang, dan dengan
        // satuan. Yang diuji adalah kemampuan berhitung, bukan cara menulis.
        acceptedAnswers: [String(correct), `${correct} cm`, `${correct}cm`],
      },
    };
  },
};

export const GEOMETRI_FAMILIES: readonly QuestionFamily[] = [
  keliling,
  luas,
  sifatBangun,
  kpkFpb,
  kelipatanFaktor,
  isianSingkat,
];
