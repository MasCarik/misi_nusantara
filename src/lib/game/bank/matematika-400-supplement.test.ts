import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { auditQuestionBank } from "./quality-audit";

const SUPPLEMENT = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("mn400-"));

function prompts(grade: number, family: string, difficulty?: number): string[] {
  return SUPPLEMENT
    .filter(({ question }) =>
      question.grade === grade &&
      question.id.includes(`-${family}-`) &&
      (difficulty === undefined || question.difficulty === difficulty)
    )
    .map(({ question }) => question.prompt);
}

function number(value: string): number {
  return Number(value.replaceAll("−", "-").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
}

function matched(prompt: string, pattern: RegExp): number[] {
  const result = prompt.match(pattern);
  expect(result, `Format soal tidak dapat diverifikasi: ${prompt}`).not.toBeNull();
  return result!.slice(1).map(number);
}

function expectedAnswer(entry: (typeof SUPPLEMENT)[number]): number {
  const { question } = entry;
  const id = question.id.match(/^mn400-k\d+-(\w+)-d(\d)-/);
  expect(id, `ID soal tidak dikenali: ${question.id}`).not.toBeNull();
  const kind = id![1]!;
  const difficulty = Number(id![2]);
  const prompt = question.prompt;

  if (kind === "fraction") {
    if (difficulty <= 2) {
      const [numerator, denominator] = matched(prompt, /dari ([\d.]+)\/([\d.]+) adalah\?/);
      return (numerator! / denominator!) * 100;
    }
    if (difficulty === 3) {
      const [numerator, denominator, total] = matched(prompt, /Sebanyak ([\d.]+)\/([\d.]+) bagian dari ([\d.]+) kartu/);
      return (numerator! / denominator!) * total!;
    }
    const [total, percent] = matched(prompt, /buku memiliki ([\d.]+) halaman\. Rani sudah membaca ([\d.]+)%/);
    return total! * (1 - percent! / 100);
  }

  if (kind === "integer") {
    if (difficulty <= 2) {
      const [left, right] = matched(prompt, /^([−-]?[\d.]+) [−+] \(([−-]?[\d.]+)\) = \?$/);
      return prompt.includes(" + ") ? left! + right! : left! - right!;
    }
    if (difficulty === 3) {
      const [left, right] = matched(prompt, /Hitung \(([−-]?[\d.]+)\) × \(([−-]?[\d.]+)\)\./);
      return left! * right!;
    }
    const [a, b, c] = matched(prompt, /Hitung −([\d.]+) \+ \(([\d.]+) × ([\d.]+)\)\./);
    return -a! + b! * c!;
  }

  if (kind === "mixed") {
    if (difficulty <= 2) {
      const [a, b, c] = matched(prompt, /^([\d.]+) \+ ([\d.]+) × ([\d.]+) = \?$/);
      return a! + b! * c!;
    }
    if (difficulty === 3) {
      const [a, b, c] = matched(prompt, /^([\d.]+) × ([\d.]+) − ([\d.]+) = \?$/);
      return a! * b! - c!;
    }
    const [a, b, c, d] = matched(prompt, /^\(([\d.]+) \+ ([\d.]+)\) × ([\d.]+) − ([\d.]+) = \?$/);
    return (a! + b!) * c! - d!;
  }

  if (kind === "volume") {
    if (difficulty <= 2) {
      const [length, width, height] = matched(prompt, /panjang ([\d.]+) cm, lebar ([\d.]+) cm, dan tinggi ([\d.]+) cm/);
      return length! * width! * height!;
    }
    if (difficulty === 3) {
      const [base, height, length] = matched(prompt, /alas ([\d.]+) cm dan tinggi ([\d.]+) cm\. Panjang prisma ([\d.]+) cm/);
      return (base! * height! * length!) / 2;
    }
    const [volume, length, width] = matched(prompt, /Volume sebuah balok ([\d.]+) cm³\. Panjangnya ([\d.]+) cm dan lebarnya ([\d.]+) cm/);
    return volume! / (length! * width!);
  }

  if (kind === "algebra") {
    if (difficulty <= 2) {
      const [a, b, c] = matched(prompt, /Sederhanakan ([\d.]+)x \+ ([\d.]+)x − ([\d.]+)x/);
      return a! + b! - c!;
    }
    if (difficulty === 3) {
      const [x, a, b] = matched(prompt, /Jika x = ([−-]?[\d.]+), berapa nilai ([\d.]+)x \+ ([\d.]+)/);
      return a! * x! + b!;
    }
    if (difficulty === 4) {
      const [a, , c] = matched(prompt, /koefisien x pada ([\d.]+)\(x \+ ([\d.]+)\) − ([\d.]+)x/);
      return a! - c!;
    }
    const [x, a, b, c] = matched(prompt, /Untuk x = ([\d.]+), hitung nilai ([\d.]+)\(x \+ ([\d.]+)\) − ([\d.]+)x/);
    return a! * (x! + b!) - c! * x!;
  }

  if (kind === "linear") {
    if (difficulty <= 3) {
      const [a, b, result] = matched(prompt, /Jika ([\d.]+)x \+ ([\d.]+) = ([−-]?[\d.]+), nilai x adalah/);
      return (result! - b!) / a!;
    }
    const [a, b, other, right] = matched(prompt, /Tentukan x: ([\d.]+)x \+ ([\d.]+) = ([\d.]+)x \+ ([−-]?[\d.]+)/);
    return (right! - b!) / (a! - other!);
  }

  if (kind === "ratio") {
    if (difficulty >= 4) {
      const [waterParts, syrupParts, water] = matched(prompt, /Perbandingan air dan sirup untuk membuat minuman adalah ([\d.]+):([\d.]+)\. Jika air yang dipakai ([\d.]+) gelas/);
      return (water! / waterParts!) * syrupParts!;
    }
    const [scale, side] = matched(prompt, /Sisi 1 cm pada gambar kecil mewakili ([\d.]+) cm pada gambar besar\. Sisi ([\d.]+) cm/);
    return scale! * side!;
  }

  if (kind === "pythagoras") {
    if (difficulty >= 4) {
      const [hypotenuse, knownLeg] = matched(prompt, /sisi miring ([\d.]+) cm dan satu sisi tegak ([\d.]+) cm/);
      return Math.sqrt(hypotenuse! ** 2 - knownLeg! ** 2);
    }
    const [legA, legB] = matched(prompt, /sisi tegak ([\d.]+) cm dan ([\d.]+) cm/);
    return Math.sqrt(legA! ** 2 + legB! ** 2);
  }

  if (kind === "statistics") {
    const values = prompt.match(/(?:Data lima hari|Data nilai|Data kunjungan lima hari) adalah ([\d., ]+)/)?.[1];
    expect(values, `Data tidak ditemukan dalam soal: ${prompt}`).toBeTruthy();
    const data = values!.split(", ").map(number);
    if (prompt.includes("rata-ratanya")) return data.reduce((sum, value) => sum + value, 0) / data.length;
    if (prompt.includes("modusnya")) {
      return data.reduce((mode, value) => data.filter((item) => item === value).length > data.filter((item) => item === mode).length ? value : mode, data[0]!);
    }
    return [...data].sort((a, b) => a - b)[Math.floor(data.length / 2)]!;
  }

  if (kind === "power") {
    if (difficulty <= 2) {
      const [base, exponentA, exponentB] = matched(prompt, /Sederhanakan ([\d.]+)\^([\d.]+) × \1\^([\d.]+)/);
      return base! ** (exponentA! + exponentB!);
    }
    if (difficulty === 3) {
      const [base, exponentA, exponentB] = matched(prompt, /Sederhanakan ([\d.]+)\^([\d.]+) : \1\^([\d.]+)/);
      return base! ** (exponentA! - exponentB!);
    }
    const [base, exponentA, exponentB] = matched(prompt, /Sederhanakan \(([\d.]+)\^([\d.]+)\)\^([\d.]+)/);
    return base! ** (exponentA! * exponentB!);
  }

  if (kind === "function") {
    if (difficulty <= 2) {
      const [coefficient, constant, input] = matched(prompt, /f\(x\) = x² \+ ([\d.]+)x \+ ([\d.]+)\. Berapa nilai f\(([\d.]+)\)\?/);
      return input! ** 2 + coefficient! * input! + constant!;
    }
    if (difficulty === 3) {
      const [square] = matched(prompt, /f\(x\) = x² − ([\d.]+) memiliki dua nilai x/);
      return Math.sqrt(square!);
    }
    if (difficulty === 4) {
      const [h] = matched(prompt, /f\(x\) = \(x − ([\d.]+)\)² \+ ([\d.]+)\. Pada x berapa/);
      return h!;
    }
    const [, k] = matched(prompt, /f\(x\) = −\(x − ([\d.]+)\)² \+ ([\d.]+)\. Berapa nilai maksimum/);
    return k!;
  }

  if (kind === "similarity") {
    if (difficulty >= 4) {
      const [side, scale] = matched(prompt, /Sisi persegi kecil ([\d.]+) cm dan faktor skala ke persegi besar ([\d.]+)/);
      return (side! * scale!) ** 2;
    }
    const [small, large] = matched(prompt, /[Ss]isi ([\d.]+) cm pada bangun pertama bersesuaian dengan ([\d.]+) cm/);
    return large! / small!;
  }

  throw new Error(`Jenis soal belum diverifikasi: ${question.id}`);
}

function keyedNumber(entry: (typeof SUPPLEMENT)[number]): number {
  const correct = entry.question.options.find((option) => option.id === entry.key.correctOptionId);
  expect(correct, `Kunci tidak menunjuk pilihan: ${entry.question.id}`).toBeTruthy();
  return number(correct!.text);
}

describe("suplemen Matematika menuju 400 soal per jenjang", () => {
  it("menambah stok dengan sebaran mudah, sedang, dan sulit yang direncanakan", () => {
    expect(SUPPLEMENT).toHaveLength(579);
    const expectedAdded: Record<number, number> = { 5: 125, 6: 115, 7: 115, 8: 115, 9: 109 };

    for (const [gradeText, expected] of Object.entries(expectedAdded)) {
      const grade = Number(gradeText);
      const entries = SUPPLEMENT.filter(({ question }) => question.grade === grade);
      expect(entries).toHaveLength(expected);
      expect({
        easy: entries.filter(({ question }) => question.difficulty <= 2).length,
        medium: entries.filter(({ question }) => question.difficulty === 3).length,
        hard: entries.filter(({ question }) => question.difficulty >= 4).length,
      }).toEqual(grade === 5
        ? { easy: 8, medium: 72, hard: 45 }
        : grade === 9
          ? { easy: 0, medium: 66, hard: 43 }
          : { easy: 3, medium: 69, hard: 43 });
    }

    for (const grade of [5, 6, 7, 8, 9]) {
      const entries = BANK_ENTRIES.filter(({ question }) =>
        question.subjectId === "matematika" && question.grade === grade
      );
      expect(entries.length).toBeGreaterThanOrEqual(400);
      expect(entries.some(({ question }) => question.difficulty <= 2)).toBe(true);
      expect(entries.some(({ question }) => question.difficulty === 3)).toBe(true);
      expect(entries.some(({ question }) => question.difficulty >= 4)).toBe(true);
    }
  });

  it("memvariasikan cara berpikir sesuai tujuan dan jenjang", () => {
    expect(prompts(5, "fraction", 1)[0]).toContain("persen paling sederhana");
    expect(prompts(5, "fraction", 3)[0]).toContain("bagian dari");
    expect(prompts(5, "fraction", 4)[0]).toContain("belum dibaca");

    expect(prompts(6, "integer", 3)[0]).toContain("×");
    expect(prompts(6, "mixed", 4)[0]).toMatch(/^\(/);
    expect(prompts(6, "volume", 3)[0]).toContain("prisma");
    expect(prompts(6, "volume", 4)[0]).toContain("Berapa tingginya?");

    expect(prompts(7, "algebra", 2)[0]).toContain("koefisien x");
    expect(prompts(7, "algebra", 3)[0]).toContain("Jika x =");
    expect(prompts(7, "algebra", 4)[0]).toContain("Setelah disederhanakan");
    expect(prompts(7, "ratio", 4)[0]).toContain("Perbandingan air dan sirup");

    expect(prompts(8, "pythagoras", 4)[0]).toContain("sisi tegak yang lain");
    expect(prompts(8, "statistics", 3)[0]).toContain("modus");
    expect(prompts(8, "statistics", 4)[0]).toContain("median");

    expect(prompts(9, "power", 3)[0]).toContain(":");
    expect(prompts(9, "power", 4)[0]).toContain(")^");
    expect(prompts(9, "function", 3)[0]).toContain("akar positif");
    expect(prompts(9, "function", 5)[0]).toContain("maksimum");
    expect(prompts(9, "similarity", 4)[0]).toContain("luas persegi besar");
  });

  it("memiliki opsi unik, kunci yang menunjuk opsi, dan pembahasan untuk semua tambahan", () => {
    expect(auditQuestionBank(SUPPLEMENT)).toEqual([]);
  });

  it("menghitung ulang setiap kunci dari informasi pada prompt", () => {
    for (const entry of SUPPLEMENT) {
      expect(keyedNumber(entry), entry.question.prompt).toBeCloseTo(expectedAnswer(entry), 8);
    }
  });
});
