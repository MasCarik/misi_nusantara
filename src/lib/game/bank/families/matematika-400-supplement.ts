/**
 * Suplemen Matematika untuk memperluas stok kelas 5–9 tanpa mengubah ID
 * keluarga lama. Setiap butir dibangkitkan dari operasi yang dapat diverifikasi
 * dan tetap dipetakan ke tujuan belajar yang sudah dipakai bank.
 */
import { choices } from "../choices";
import type { BankEntry, QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

type Kind = "fraction" | "integer" | "mixed" | "volume" | "algebra" | "ratio" | "linear" | "pythagoras" | "statistics" | "power" | "function" | "similarity";

interface ObjectivePlan {
  readonly objectiveId: string;
  readonly kind: Kind;
}

const PLANS: Readonly<Record<number, readonly ObjectivePlan[]>> = {
  5: [{ objectiveId: "mtk-5-pecahan-desimal", kind: "fraction" }],
  6: [
    { objectiveId: "mtk-6-bilangan-bulat", kind: "integer" },
    { objectiveId: "mtk-6-operasi-campuran", kind: "mixed" },
    { objectiveId: "mtk-6-bangun-ruang", kind: "volume" },
  ],
  7: [
    { objectiveId: "mtk-7-bilangan-bulat-negatif", kind: "integer" },
    { objectiveId: "mtk-7-aljabar-dasar", kind: "algebra" },
    { objectiveId: "mtk-7-perbandingan", kind: "ratio" },
  ],
  8: [
    { objectiveId: "mtk-8-persamaan-linear", kind: "linear" },
    { objectiveId: "mtk-8-teorema-pythagoras", kind: "pythagoras" },
    { objectiveId: "mtk-8-statistika", kind: "statistics" },
  ],
  9: [
    { objectiveId: "mtk-9-perpangkatan", kind: "power" },
    { objectiveId: "mtk-9-fungsi-kuadrat", kind: "function" },
    { objectiveId: "mtk-9-kesebangunan", kind: "similarity" },
  ],
};

const TARGET_BY_GRADE: Readonly<Record<number, { easy: number; medium: number; hard: number }>> = {
  5: { easy: 8, medium: 72, hard: 45 },
  6: { easy: 3, medium: 69, hard: 43 },
  7: { easy: 3, medium: 69, hard: 43 },
  8: { easy: 3, medium: 69, hard: 43 },
  // Kelas 9 sudah memiliki kelebihan soal mudah; tambahan diarahkan ke sedang
  // dan sulit agar sebaran akhirnya tetap memenuhi target per level.
  9: { easy: 0, medium: 66, hard: 43 },
};

function divide(total: number, buckets: number, index: number): number {
  return Math.floor(total / buckets) + (index < total % buckets ? 1 : 0);
}

function format(value: number): string {
  return value.toLocaleString("id-ID");
}

function oneDifficulty(level: DifficultyLevel): Readonly<Record<DifficultyLevel, number>> {
  return { 1: level === 1 ? 1 : 0, 2: level === 2 ? 1 : 0, 3: level === 3 ? 1 : 0, 4: level === 4 ? 1 : 0, 5: level === 5 ? 1 : 0 };
}

function question(
  id: string,
  grade: number,
  objectiveId: string,
  difficulty: DifficultyLevel,
  prompt: string,
  answer: number,
  distractors: readonly number[],
  explanation: string,
  hint: string,
  rng: Parameters<QuestionFamily["build"]>[0]
): BankEntry {
  const { options, correctId } = choices(rng, format(answer), distractors.map(format));
  return {
    question: {
      id,
      type: "multiple_choice",
      difficulty,
      prompt,
      options,
      objectiveId,
      subjectId: "matematika",
      grade,
      explanation,
      hint,
    },
    key: { questionId: id, correctOptionId: correctId },
  };
}

function buildQuestion(kind: Kind, id: string, grade: number, objectiveId: string, index: number, difficulty: DifficultyLevel, rng: Parameters<QuestionFamily["build"]>[0]): BankEntry {
  // Blok parameter terpisah per kesulitan mencegah dua keluarga menghasilkan
  // butir yang sama. Setiap pola di bawah memakai seed sebagai kombinasi
  // parameter, bukan sebagai teks tambahan pada prompt.
  const seed = index + ({ 1: 0, 2: 10, 3: 20, 4: 100, 5: 130 } as const)[difficulty];
  const small = difficulty <= 2;
  const medium = difficulty === 3;

  if (kind === "fraction") {
    if (difficulty === 3) {
      const cycle = Math.floor(index / 8);
      const denominator = 2 + index % 8;
      const numerator = 1 + cycle % (denominator - 1);
      const unit = 3 + cycle;
      const total = denominator * unit;
      const answer = numerator * unit;
      return question(id, grade, objectiveId, difficulty,
        `Sebanyak ${numerator}/${denominator} bagian dari ${total} kartu akan dipakai. Berapa kartu yang dipakai?`, answer,
        [total / denominator, numerator + denominator, total - answer],
        `Satu bagian bernilai ${total} : ${denominator} = ${unit} kartu. Jadi ${numerator} bagian bernilai ${numerator} × ${unit} = ${answer} kartu.`,
        `Cari nilai satu bagian dengan membagi ${total} menjadi ${denominator} bagian sama besar.`, rng);
    }
    if (difficulty >= 4) {
      const total = 200 + 20 * (seed % 10);
      const percent = 10 + 10 * (Math.floor(seed / 10) % 8);
      const used = (total * percent) / 100;
      const answer = total - used;
      return question(id, grade, objectiveId, difficulty,
        `Sebuah buku memiliki ${total} halaman. Rani sudah membaca ${percent}% bagiannya. Berapa halaman yang belum dibaca?`, answer,
        [used, total - percent, total + used],
        `${percent}% dari ${total} adalah ${used} halaman. Halaman yang belum dibaca = ${total} − ${used} = ${answer}.`,
        `Hitung dulu ${percent}% dari jumlah halaman, lalu kurangi hasilnya dari ${total}.`, rng);
    }
    const denominators = [4, 5, 8, 10, 20, 25, 50, 100] as const;
    const pairs = denominators.flatMap((denominator) =>
      Array.from({ length: denominator - 1 }, (_, item) => [item + 1, denominator] as const)
    );
    const [numerator, denominator] = pairs[(seed * 17) % pairs.length]!;
    const answer = (numerator * 100) / denominator;
    return question(id, grade, objectiveId, difficulty,
      `Bentuk persen paling sederhana dari ${numerator}/${denominator} adalah?`, answer,
      [answer + 5, Math.max(0, answer - 5), answer * 10],
      `${numerator}/${denominator} berarti ${numerator} dibagi ${denominator}. Hasilnya ${format(answer)} per seratus, jadi nilainya ${format(answer)}%.`,
      "Ubah pecahan menjadi bagian dari 100, atau hitung pembilang dibagi penyebut lalu kalikan 100.", rng);
  }

  if (kind === "integer") {
    if (difficulty === 3) {
      const a = 2 + seed % 18;
      const b = 2 + Math.floor(seed / 18) % 15;
      const signedA = seed % 2 ? -a : a;
      const signedB = seed % 3 ? b : -b;
      const answer = signedA * signedB;
      return question(id, grade, objectiveId, difficulty,
        `Hitung (${format(signedA)}) × (${format(signedB)}).`, answer,
        [-answer, signedA + signedB, signedA - signedB],
        `Kalikan nilai mutlaknya, ${a} × ${b} = ${a * b}. Tanda hasil ditentukan oleh tanda kedua faktor: ${format(signedA)} dan ${format(signedB)} menghasilkan ${format(answer)}.`,
        `Tentukan tanda hasil perkalian dahulu, kemudian kalikan nilai mutlak kedua bilangan.`, rng);
    }
    if (difficulty >= 4) {
      const a = 3 + seed % 14;
      const b = 2 + Math.floor(seed / 14) % 12;
      const c = 2 + Math.floor(seed / 168) % 9;
      const answer = -a + b * c;
      return question(id, grade, objectiveId, difficulty,
        `Hitung −${a} + (${b} × ${c}).`, answer,
        [(-a + b) * c, -a - b * c, a + b * c],
        `Kerjakan perkalian lebih dahulu: ${b} × ${c} = ${b * c}. Lalu −${a} + ${b * c} = ${answer}.`,
        `Kerjakan perkalian sebelum penjumlahan, lalu perhatikan tanda negatif.`, rng);
    }
    const a = 2 + seed % 40;
    const b = 2 + Math.floor(seed / 40);
    const signedA = seed % 2 ? -a : a;
    const signedB = seed % 3 ? -b : b;
    const subtract = seed % 2 === 0;
    const answer = subtract ? signedA - signedB : signedA + signedB;
    const signMistake = answer === 0 ? a + b + 1 : -answer;
    const operator = subtract ? "−" : "+";
    return question(id, grade, objectiveId, difficulty, `${format(signedA)} ${operator} (${format(signedB)}) = ?`, answer,
      [signedA + signedB, signedA - signedB, signMistake],
      subtract
        ? `Mengurangi ${format(signedB)} sama dengan menambahkan lawannya, yaitu ${format(-signedB)}. Jadi ${format(signedA)} − (${format(signedB)}) = ${format(answer)}.`
        : `Jumlahkan dengan memperhatikan tanda. Pada garis bilangan, mulai dari ${format(signedA)} lalu bergerak ${signedB < 0 ? "ke kiri" : "ke kanan"} ${b} satuan hingga ${format(answer)}.`,
      "Tulis tanda bilangan dengan cermat. Untuk pengurangan, ubah menjadi penjumlahan lawan bilangan.", rng);
  }

  if (kind === "mixed") {
    const a = 2 + seed % 20;
    const b = 2 + Math.floor(seed / 20) % 15;
    const c = 2 + Math.floor(seed / 300) % 10;
    if (difficulty <= 2) {
      const answer = a + b * c;
      return question(id, grade, objectiveId, difficulty, `${a} + ${b} × ${c} = ?`, answer,
        [(a + b) * c, a * b + c, a + b + c],
        `Perkalian dikerjakan sebelum penjumlahan: ${b} × ${c} = ${b * c}, lalu ${a} + ${b * c} = ${answer}.`,
        "Kerjakan perkalian lebih dahulu, baru penjumlahan.", rng);
    }
    if (difficulty === 3) {
      const answer = a * b - c;
      return question(id, grade, objectiveId, difficulty, `${a} × ${b} − ${c} = ?`, answer,
        [a * (b - c), a * b + c, a + b - c],
        `Perkalian lebih dahulu: ${a} × ${b} = ${a * b}. Kemudian ${a * b} − ${c} = ${answer}.`,
        `Selesaikan perkalian sebelum pengurangan.`, rng);
    }
    const d = 2 + Math.floor(seed / 150) % 8;
    const answer = (a + b) * c - d;
    return question(id, grade, objectiveId, difficulty, `(${a} + ${b}) × ${c} − ${d} = ?`, answer,
      [a + b * c - d, (a + b) * (c - d), (a * b) + c - d],
      `Tanda kurung lebih dahulu: ${a} + ${b} = ${a + b}. Kalikan dengan ${c} menjadi ${(a + b) * c}, lalu kurangi ${d}: ${answer}.`,
      `Hitung isi tanda kurung, lanjutkan perkalian, lalu kerjakan pengurangan.`, rng);
  }

  if (kind === "volume") {
    if (difficulty === 3) {
      const base = 4 + 2 * (seed % 6);
      const height = 3 + Math.floor(seed / 6) % 9;
      const length = 2 + Math.floor(seed / 54) % 10;
      const answer = (base * height * length) / 2;
      return question(id, grade, objectiveId, difficulty,
        `Sebuah prisma memiliki alas segitiga dengan alas ${base} cm dan tinggi ${height} cm. Panjang prisma ${length} cm. Berapa volumenya?`, answer,
        [base * height * length, base * length + height, (base + height) * length],
        `Luas alas segitiga = ½ × ${base} × ${height} = ${(base * height) / 2} cm². Volume prisma = luas alas × panjang = ${(base * height) / 2} × ${length} = ${answer} cm³.`,
        `Cari luas alas segitiga dahulu, kemudian kalikan dengan panjang prisma.`, rng);
    }
    if (difficulty >= 4) {
      const p = 3 + seed % 10;
      const l = 2 + Math.floor(seed / 10) % 9;
      const t = 2 + Math.floor(seed / 90) % 8;
      const volume = p * l * t;
      const answer = t;
      return question(id, grade, objectiveId, difficulty,
        `Volume sebuah balok ${volume} cm³. Panjangnya ${p} cm dan lebarnya ${l} cm. Berapa tingginya?`, answer,
        [volume / p, volume / l, p + l],
        `V = p × l × t, sehingga t = V : (p × l) = ${volume} : (${p} × ${l}) = ${answer} cm.`,
        `Bagi volume dengan hasil kali panjang dan lebar.`, rng);
    }
    const p = 2 + seed % 12;
    const l = 2 + Math.floor(seed / 12) % 12;
    const t = 2 + Math.floor(seed / 144) % 12;
    const answer = p * l * t;
    return question(id, grade, objectiveId, difficulty,
      `Sebuah kotak berbentuk balok memiliki panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm. Berapa volumenya?`, answer,
      [p * l + t, 2 * (p * l + p * t + l * t), p + l + t],
      `Volume balok = panjang × lebar × tinggi = ${p} × ${l} × ${t} = ${format(answer)} cm³.`,
      "Volume balok diperoleh dengan mengalikan tiga ukuran sisinya.", rng);
  }

  if (kind === "algebra") {
    const a = 2 + seed % 8;
    const b = 1 + Math.floor(seed / 8) % 9;
    const c = 1 + Math.floor(seed / 72) % 7;
    if (difficulty <= 2) {
      const answer = a + b - c;
      return question(id, grade, objectiveId, difficulty,
        `Sederhanakan ${a}x + ${b}x − ${c}x. Berapa koefisien x?`, answer,
        [a + b + c, a + b, b - a - c],
        `Suku-suku memiliki variabel yang sama, jadi koefisiennya dapat dijumlahkan: ${a} + ${b} − ${c} = ${answer}. Bentuk sederhananya ${answer}x.`,
        `Gabungkan koefisien x sambil mempertahankan tanda setiap suku.`, rng);
    }
    if (difficulty === 3) {
      const x = (seed % 2 ? 1 : -1) * (2 + Math.floor(seed / 8) % 12);
      const answer = a * x + b;
      return question(id, grade, objectiveId, difficulty,
        `Jika x = ${x}, berapa nilai ${a}x + ${b}?`, answer,
        [a + x + b, a * (x + b), a * x - b],
        `Substitusikan ${x} untuk x: ${a} × (${x}) + ${b} = ${a * x} + ${b} = ${answer}.`,
        `Ganti x dengan nilainya, lalu lakukan perkalian sebelum penjumlahan.`, rng);
    }
    if (difficulty === 4) {
      const answer = a - c;
      return question(id, grade, objectiveId, difficulty,
        `Setelah disederhanakan, berapa koefisien x pada ${a}(x + ${b}) − ${c}x?`, answer,
        [a + c, a * b - c, a - c * b],
        `Gunakan sifat distributif: ${a}(x + ${b}) = ${a}x + ${a * b}. Kurangi ${c}x, sehingga koefisien x adalah ${a} − ${c} = ${answer}.`,
        `Kalikan ${a} ke setiap suku di dalam kurung, lalu gabungkan suku x.`, rng);
    }
    const x = 2 + Math.floor(seed / 8) % 10;
    const answer = a * (x + b) - c * x;
    return question(id, grade, objectiveId, difficulty,
      `Untuk x = ${x}, hitung nilai ${a}(x + ${b}) − ${c}x.`, answer,
      [a * x + b - c * x, a * (x + b - c), a * (x + b) + c * x],
      `Hitung isi kurung: ${x} + ${b} = ${x + b}. Maka ${a} × ${x + b} − ${c} × ${x} = ${a * (x + b)} − ${c * x} = ${answer}.`,
      `Kerjakan isi kurung dan kedua perkalian sebelum mengurangkan.`, rng);
  }

  if (kind === "linear") {
    const coefficient = 2 + seed % 7;
    const x = (seed % 2 ? 1 : -1) * (2 + Math.floor(seed / 7) % 22);
    const constant = 1 + Math.floor(seed / 112) % 12;
    const result = coefficient * x + constant;
    if (difficulty >= 4) {
      const otherCandidate = 1 + Math.floor(seed / 15) % 4;
      const other = otherCandidate === coefficient ? otherCandidate % 4 + 1 : otherCandidate;
      const answer = x;
      const safeAnswer = answer;
      const safeRight = coefficient * safeAnswer + constant - other * safeAnswer;
      return question(id, grade, objectiveId, difficulty,
        `Tentukan x: ${coefficient}x + ${constant} = ${other}x + ${safeRight}.`, safeAnswer,
        [safeRight - constant, -safeAnswer, safeAnswer + coefficient],
        `Kurangi ${other}x dari kedua ruas: ${coefficient - other}x + ${constant} = ${safeRight}. Kurangi ${constant}, lalu bagi dengan ${coefficient - other}; diperoleh x = ${safeAnswer}.`,
        `Kumpulkan suku x di satu ruas dan bilangan tetap di ruas lainnya.`, rng);
    }
    return question(id, grade, objectiveId, difficulty,
      `Jika ${coefficient}x + ${constant} = ${result}, nilai x adalah?`, x,
      [result - constant, x + 1, -x],
      `Kurangi kedua ruas dengan ${constant}: ${coefficient}x = ${result - constant}. Bagi kedua ruas dengan ${coefficient}, sehingga x = ${x}.`,
      `Pindahkan ${constant} dengan operasi kebalikannya, lalu bagi dengan koefisien x.`, rng);
  }

  if (kind === "ratio") {
    if (difficulty >= 4) {
      const variant = index + (difficulty - 4) * 20;
      const waterParts = 2 + variant % 7;
      const syrupParts = 3 + Math.floor(variant / 7) % 7;
      const multiplier = 2 + Math.floor(variant / 49);
      const water = waterParts * multiplier;
      const answer = syrupParts * multiplier;
      return question(id, grade, objectiveId, difficulty,
        `Perbandingan air dan sirup untuk membuat minuman adalah ${waterParts}:${syrupParts}. Jika air yang dipakai ${water} gelas, berapa gelas sirup yang diperlukan?`, answer,
        [waterParts + syrupParts, water / syrupParts, water + syrupParts],
        `Air ${waterParts} bagian menjadi ${water} gelas, jadi satu bagian bernilai ${water} : ${waterParts} = ${multiplier} gelas. Sirup ${syrupParts} bagian berarti ${syrupParts} × ${multiplier} = ${answer} gelas.`,
        `Cari nilai satu bagian dari jumlah air, lalu kalikan dengan banyak bagian sirup.`, rng);
    }
    const unit = 2 + seed % 12;
    const scale = 2 + Math.floor(seed / 12);
    const answer = unit * scale;
    return question(id, grade, objectiveId, difficulty,
      `Dua ukuran pada gambar sebangun. Sisi 1 cm pada gambar kecil mewakili ${scale} cm pada gambar besar. Sisi ${unit} cm pada gambar kecil bersesuaian dengan berapa cm pada gambar besar?`, answer,
      [unit + scale, unit * (scale - 1), unit + scale * 2],
      `Setiap ukuran diperbesar dengan faktor ${scale}. Maka sisi yang bersesuaian adalah ${unit} × ${scale} = ${answer} cm.`,
      "Cari faktor pengali dari sisi kecil ke sisi besar, lalu gunakan faktor yang sama pada sisi pasangannya.", rng);
  }

  if (kind === "pythagoras") {
    const triples: readonly (readonly [number, number, number])[] = [
      [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41],
    ];
    const [baseA, baseB, baseC] = triples[seed % triples.length]!;
    const factor = difficulty >= 4
      ? 5 + index + (difficulty - 4) * 20
      : 1 + index;
    const a = baseA * factor;
    const b = baseB * factor;
    const c = baseC * factor;
    const findLeg = difficulty >= 4;
    const answer = findLeg ? a : c;
    return question(id, grade, objectiveId, difficulty,
      findLeg
        ? `Segitiga siku-siku memiliki sisi miring ${c} cm dan satu sisi tegak ${b} cm. Berapa panjang sisi tegak yang lain?`
        : `Segitiga siku-siku memiliki sisi tegak ${a} cm dan ${b} cm. Berapa panjang sisi miringnya?`, answer,
      findLeg ? [c + b, c - b, b] : [a + b, Math.abs(b - a), a * b],
      findLeg
        ? `c² = a² + b², jadi sisi yang dicari memenuhi a² = ${c}² − ${b}² = ${c * c - b * b}. Akar dari ${c * c - b * b} adalah ${answer} cm.`
        : `Teorema Pythagoras memberi c² = ${a}² + ${b}² = ${a * a + b * b}. Akar dari ${a * a + b * b} adalah ${answer} cm.`,
      findLeg ? `Kurangi kuadrat sisi tegak yang diketahui dari kuadrat sisi miring, lalu akarkan.` : "Jumlahkan kuadrat kedua sisi tegak, lalu akarkan hasilnya.", rng);
  }

  if (kind === "statistics") {
    const start = 5 + seed;
    const step = 1 + seed % (small ? 4 : medium ? 8 : 15);
    const values = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
    const answer = start + 2 * step;
    if (difficulty === 3) {
      const mode = 4 + seed % 30;
      const valuesWithMode = [mode - 4, mode, mode + 3, mode, mode - 1, mode];
      return question(id, grade, objectiveId, difficulty,
        `Data nilai adalah ${valuesWithMode.join(", ")}. Berapa modusnya?`, mode,
        [mode - 4, mode + 3, valuesWithMode.reduce((sum, value) => sum + value, 0) / valuesWithMode.length],
        `Modus adalah nilai yang paling sering muncul. Angka ${mode} muncul tiga kali, lebih banyak daripada nilai lain, jadi modusnya ${mode}.`,
        `Hitung berapa kali setiap nilai muncul; nilai yang paling sering muncul adalah modus.`, rng);
    }
    if (difficulty >= 4) {
      const valuesWithOutlier = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step + 20];
      const sorted = [...valuesWithOutlier].sort((left, right) => left - right);
      const median = sorted[2]!;
      return question(id, grade, objectiveId, difficulty,
        `Data kunjungan lima hari adalah ${valuesWithOutlier.join(", ")}. Berapa mediannya?`, median,
        [valuesWithOutlier.reduce((sum, value) => sum + value, 0) / valuesWithOutlier.length, sorted[1]!, sorted[3]!],
        `Urutkan data: ${sorted.join(", ")}. Karena ada lima nilai, median adalah nilai ke-3, yaitu ${median}. Nilai terbesar tidak langsung menentukan median.`,
        `Urutkan data dari kecil ke besar, lalu ambil nilai yang berada tepat di tengah.`, rng);
    }
    return question(id, grade, objectiveId, difficulty,
      `Data lima hari adalah ${values.join(", ")}. Berapa nilai rata-ratanya?`, answer,
      [start + step, start + 3 * step, values.reduce((sum, value) => sum + value, 0)],
      `Jumlah data ${values.reduce((sum, value) => sum + value, 0)}. Rata-rata = jumlah data ÷ banyak data = ${values.reduce((sum, value) => sum + value, 0)} ÷ 5 = ${answer}.`,
      "Jumlahkan semua nilai, lalu bagi dengan banyaknya data.", rng);
  }

  if (kind === "power") {
    const base = 2 + seed % 7;
    const exponentA = 2 + Math.floor(seed / 7) % 10;
    const exponentB = 1 + Math.floor(seed / 70) % 5;
    const answer = difficulty >= 4
      ? base ** (exponentA * exponentB)
      : base ** (exponentA + exponentB);
    if (difficulty === 3) {
      const quotientAnswer = base ** Math.max(0, exponentA - exponentB);
      return question(id, grade, objectiveId, difficulty,
        `Sederhanakan ${base}^${exponentA} : ${base}^${exponentB}. Berapa nilainya?`, quotientAnswer,
        [base ** (exponentA + exponentB), base ** (exponentA * exponentB), base ** (exponentB - exponentA)],
        `Untuk pembagian dengan basis sama, kurangi eksponennya: ${base}^${exponentA} : ${base}^${exponentB} = ${base}^(${exponentA} − ${exponentB}) = ${quotientAnswer}.`,
        `Jika basisnya sama dan dibagi, kurangi eksponen pembilang dengan eksponen penyebut.`, rng);
    }
    if (difficulty >= 4) {
      return question(id, grade, objectiveId, difficulty,
        `Sederhanakan (${base}^${exponentA})^${exponentB}. Berapa nilainya?`, answer,
        [base ** (exponentA + exponentB), base ** (exponentA + exponentB + 1), base ** (exponentA + exponentB - 1)],
        `Untuk pangkat dari pangkat, kalikan eksponennya: (${base}^${exponentA})^${exponentB} = ${base}^(${exponentA} × ${exponentB}) = ${answer}.`,
        `Pada bentuk pangkat dari pangkat, kalikan eksponen luar dan eksponen dalam.`, rng);
    }
    return question(id, grade, objectiveId, difficulty,
      `Sederhanakan ${base}^${exponentA} × ${base}^${exponentB}. Berapa nilainya?`, answer,
      [base ** (exponentA * exponentB), base ** exponentA + base ** exponentB, base ** Math.abs(exponentA - exponentB)],
      `Untuk perkalian dengan basis sama, eksponennya dijumlahkan: ${base}^${exponentA} × ${base}^${exponentB} = ${base}^${exponentA + exponentB} = ${format(answer)}.`,
      "Jika basis sama, jumlahkan eksponen terlebih dahulu, lalu hitung nilainya.", rng);
  }

  const x = 1 + seed % 20;
  if (kind === "function") {
    const a = 1 + Math.floor(seed / 20) % 12;
    const b = 1 + Math.floor(seed / 240) % 20;
    if (difficulty === 3) {
      const root = 2 + index;
      const answer = root;
      return question(id, grade, objectiveId, difficulty,
        `Fungsi kuadrat f(x) = x² − ${root * root} memiliki dua nilai x saat f(x) = 0. Berapa akar positifnya?`, answer,
        [-root, root * root, root + root],
        `x² − ${root * root} = 0 berarti x² = ${root * root}. Maka x = ${root} atau x = −${root}; akar positifnya ${root}.`,
        `Cari bilangan yang kuadratnya ${root * root}; ada akar positif dan akar negatif.`, rng);
    }
    if (difficulty >= 4) {
      const h = 2 + seed % 8;
      const k = 5 + Math.floor(seed / 8) % 20;
      const opensDown = difficulty === 5;
      const answer = opensDown ? k : h;
      const prompt = opensDown
        ? `Diketahui f(x) = −(x − ${h})² + ${k}. Berapa nilai maksimum fungsi tersebut?`
        : `Diketahui f(x) = (x − ${h})² + ${k}. Pada x berapa nilai minimum fungsi tercapai?`;
      return question(id, grade, objectiveId, difficulty, prompt, answer,
        opensDown ? [h, -k, k + h] : [-h, k, h + k],
        opensDown
          ? `Karena suku kuadratnya negatif, grafik membuka ke bawah. Nilai puncak pada bentuk −(x − h)² + k adalah k, yaitu ${k}.`
          : `Bentuk (x − ${h})² + ${k} mencapai nilai minimum ketika kuadratnya nol, yaitu saat x = ${h}.`,
        opensDown ? `Perhatikan tanda di depan kuadrat: grafik membuka ke bawah dan nilai puncaknya maksimum.` : `Nilai kuadrat paling kecil adalah nol. Tentukan x yang membuat (x − ${h}) bernilai nol.`, rng);
    }
    const answer = x * x + a * x + b;
    return question(id, grade, objectiveId, difficulty,
      `Diketahui f(x) = x² + ${a}x + ${b}. Berapa nilai f(${x})?`, answer,
      [x * x + a + b, x * x + a * x, x + a + b],
      `Ganti x dengan ${x}: f(${x}) = ${x}² + ${a}(${x}) + ${b} = ${x * x} + ${a * x} + ${b} = ${answer}.`,
      "Substitusikan nilai x ke setiap tempat x, lalu hitung sesuai urutan operasi.", rng);
  }

  const smallSide = 2 + seed % 12;
  const scale = 2 + Math.floor(seed / 12);
  if (difficulty === 3) {
    const enlarged = smallSide * scale;
    return question(id, grade, objectiveId, difficulty,
      `Sisi ${smallSide} cm pada bangun pertama bersesuaian dengan ${enlarged} cm pada bangun sebangun. Berapa faktor skalanya?`, scale,
      [enlarged + smallSide, enlarged - smallSide, smallSide * enlarged],
      `Faktor skala = sisi bangun kedua ÷ sisi bangun pertama = ${enlarged} ÷ ${smallSide} = ${scale}.`,
      `Bagi panjang sisi pada bangun kedua dengan panjang sisi pasangannya pada bangun pertama.`, rng);
  }
  if (difficulty >= 4) {
    const originalArea = smallSide * smallSide;
    const enlargedArea = originalArea * scale * scale;
    return question(id, grade, objectiveId, difficulty,
      `Dua persegi sebangun. Sisi persegi kecil ${smallSide} cm dan faktor skala ke persegi besar ${scale}. Berapa luas persegi besar?`, enlargedArea,
      [originalArea * scale, originalArea + scale, smallSide * scale],
      `Sisi persegi besar = ${smallSide} × ${scale} = ${smallSide * scale} cm. Luasnya = ${smallSide * scale} × ${smallSide * scale} = ${enlargedArea} cm². Luas berubah menurut kuadrat faktor skala.`,
      `Kalikan sisi dengan faktor skala dahulu, lalu hitung luas persegi.`, rng);
  }
  const answer = smallSide * scale;
  return question(id, grade, objectiveId, difficulty,
    `Pada dua bangun sebangun, sisi ${smallSide} cm pada bangun pertama bersesuaian dengan sisi ${answer} cm pada bangun kedua. Faktor skalanya adalah?`, scale,
    [smallSide + answer, answer - smallSide, smallSide * answer],
    `Faktor skala = sisi bangun kedua ÷ sisi bangun pertama = ${answer} ÷ ${smallSide} = ${scale}.`,
    "Bagi panjang sisi pada bangun kedua dengan sisi pasangannya pada bangun pertama.", rng);
}

function distributeLevel(total: number, objectiveCount: number, objectiveIndex: number): number {
  return divide(total, objectiveCount, objectiveIndex);
}

function buildFamilies(): QuestionFamily[] {
  const families: QuestionFamily[] = [];
  for (const [gradeText, plans] of Object.entries(PLANS)) {
    const grade = Number(gradeText);
    const target = TARGET_BY_GRADE[grade]!;
    const byLevel: Readonly<Record<DifficultyLevel, number>> = {
      1: Math.floor(target.easy / 2),
      2: target.easy - Math.floor(target.easy / 2),
      3: target.medium,
      4: Math.floor(target.hard / 2),
      5: target.hard - Math.floor(target.hard / 2),
    };
    for (const [levelText, total] of Object.entries(byLevel)) {
      const level = Number(levelText) as DifficultyLevel;
      plans.forEach((plan, planIndex) => {
        const count = distributeLevel(total, plans.length, planIndex);
        if (count === 0) return;
        const id = `mn400-k${grade}-${plan.kind}-d${level}`;
        families.push({
          id,
          subjectId: "matematika",
          grade,
          objectiveId: plan.objectiveId,
          type: "multiple_choice",
          count,
          difficultyMix: oneDifficulty(level),
          build(rng, index, difficulty): BankEntry {
            return buildQuestion(plan.kind, `${id}-${index + 1}`, grade, plan.objectiveId, index, difficulty, rng);
          },
        });
      });
    }
  }
  return families;
}

export const MATEMATIKA_400_SUPPLEMENT_FAMILIES: readonly QuestionFamily[] = buildFamilies();
