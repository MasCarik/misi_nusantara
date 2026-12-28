import { describe, expect, it } from "vitest";
import { assembleBank } from "@/lib/game/bank/assemble";
import { PECAHAN_FAMILIES } from "@/lib/game/bank/families/matematika-k4-pecahan";
import { BILANGAN_FAMILIES } from "@/lib/game/bank/families/matematika-k4-bilangan";
import { GEOMETRI_FAMILIES } from "@/lib/game/bank/families/matematika-k4-geometri";

const bank = assembleBank([...PECAHAN_FAMILIES, ...BILANGAN_FAMILIES, ...GEOMETRI_FAMILIES]);

/** Ambil teks jawaban benar sebuah soal. */
function correctText(id: string): string {
  const e = bank.entries.find((x) => x.question.id === id)!;
  const opt = e.question.options.find((o) => o.id === e.key.correctOptionId);
  return opt ? opt.text : (e.key.acceptedAnswers?.[0] ?? "");
}

describe("verifikasi matematika: menghitung ulang jawaban dari soal", () => {
  it("penjumlahan & pengurangan", () => {
    const soal = bank.entries.filter((e) => /^\d+ [−+] \d+ = \?$/.test(e.question.prompt));
    console.log("Diperiksa tambah/kurang:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/^([\d.]+) ([−+]) ([\d.]+) = \?$/)!;
      const a = Number(m[1].replace(/\./g, ""));
      const b = Number(m[3].replace(/\./g, ""));
      const harap = m[2] === "+" ? a + b : a - b;
      const dapat = Number(correctText(e.question.id).replace(/\./g, ""));
      expect(dapat, `${e.question.prompt} seharusnya ${harap}`).toBe(harap);
      expect(harap).toBeGreaterThanOrEqual(0);
    }
  });

  it("perkalian & pembagian", () => {
    const kali = bank.entries.filter((e) => /^\d+ × \d+ = \?$/.test(e.question.prompt));
    console.log("Diperiksa perkalian:", kali.length);
    for (const e of kali) {
      const m = e.question.prompt.match(/^([\d.]+) × ([\d.]+) = \?$/)!;
      const a = Number(m[1].replace(/\./g, ""));
      const b = Number(m[2].replace(/\./g, ""));
      expect(Number(correctText(e.question.id).replace(/\./g, "")), e.question.prompt).toBe(a * b);
    }

    const bagi = bank.entries.filter((e) => /^\d+ : \d+ = \?$/.test(e.question.prompt));
    console.log("Diperiksa pembagian:", bagi.length);
    for (const e of bagi) {
      const m = e.question.prompt.match(/^([\d.]+) : ([\d.]+) = \?$/)!;
      const a = Number(m[1].replace(/\./g, ""));
      const b = Number(m[2].replace(/\./g, ""));
      const hasil = Number(correctText(e.question.id).replace(/\./g, ""));
      expect(hasil, e.question.prompt).toBe(a / b);
      // Pembagian harus selalu bulat — soal bersisa belum diajarkan.
      expect(a % b, `${e.question.prompt} bersisa`).toBe(0);
    }
  });

  it("operasi campuran memakai urutan yang benar", () => {
    const soal = bank.entries.filter((e) => /^\d+ × \d+ \+ \d+ = \?$|^\d+ \+ \d+ × \d+ = \?$/.test(e.question.prompt));
    console.log("Diperiksa campuran:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/^([\d.]+) × ([\d.]+) \+ ([\d.]+) = \?$|^([\d.]+) \+ ([\d.]+) × ([\d.]+) = \?$/)!;
      const [a, b, c] = m[1] ? [m[1], m[2], m[3]] : [m[5], m[6], m[4]];
      const harap = Number(a!.replace(/\./g, "")) * Number(b!.replace(/\./g, "")) + Number(c!.replace(/\./g, ""));
      expect(Number(correctText(e.question.id).replace(/\./g, "")), e.question.prompt).toBe(harap);
    }
  });

  it("penjumlahan & pengurangan pecahan berpenyebut sama", () => {
    const soal = bank.entries.filter((e) => /^\d+\/\d+ [−+] \d+\/\d+ = \?$/.test(e.question.prompt));
    console.log("Diperiksa pecahan operasi:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/^(\d+)\/(\d+) ([−+]) (\d+)\/(\d+) = \?$/)!;
      const [n1, d1, op, n2, d2] = [Number(m[1]), Number(m[2]), m[3], Number(m[4]), Number(m[5])];
      expect(d1, `${e.question.prompt} penyebut beda`).toBe(d2);
      const harap = op === "+" ? `${n1 + n2}/${d1}` : `${n1 - n2}/${d1}`;
      expect(correctText(e.question.id), e.question.prompt).toBe(harap);
      // Hasil pengurangan harus positif — bilangan negatif belum diajarkan.
      if (op === "−") expect(n1 - n2, e.question.prompt).toBeGreaterThan(0);
    }
  });

  it("pecahan senilai benar-benar senilai", () => {
    const soal = bank.entries.filter((e) => e.question.prompt.includes("senilai dengan"));
    console.log("Diperiksa pecahan senilai:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/(\d+)\/(\d+)\?/)!;
      const [pn, pd] = [Number(m[1]), Number(m[2])];
      const c = correctText(e.question.id).match(/(\d+)\/(\d+)/)!;
      const [cn, cd] = [Number(c[1]), Number(c[2])];
      // Nilai harus sama persis.
      expect(pn * cd, `${e.question.prompt} → ${correctText(e.question.id)}`).toBe(cn * pd);
    }
  });

  it("bentuk sederhana benar-benar paling sederhana", () => {
    const soal = bank.entries.filter((e) => e.question.prompt.includes("sederhana dari"));
    console.log("Diperiksa bentuk sederhana:", soal.length);
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    for (const e of soal) {
      const m = e.question.prompt.match(/(\d+)\/(\d+)/)!;
      const [n0, d0] = [Number(m[1]), Number(m[2])];
      const c = correctText(e.question.id).match(/(\d+)\/(\d+)/)!;
      const [cn, cd] = [Number(c[1]), Number(c[2])];
      // Nilai harus sama...
      expect(n0 * cd, `${e.question.prompt} → ${correctText(e.question.id)}`).toBe(cn * d0);
      // ...dan sudah tidak dapat disederhanakan lagi.
      expect(gcd(cn, cd), `${correctText(e.question.id)} belum paling sederhana`).toBe(1);
    }
  });

  it("perbandingan pecahan: jawaban benar memang yang lebih besar/kecil", () => {
    const soal = bank.entries.filter((e) => /Manakah pecahan yang lebih (besar|kecil)/.test(e.question.prompt));
    console.log("Diperiksa perbandingan pecahan:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/(\d+)\/(\d+) atau (\d+)\/(\d+)/)!;
      const [n1, d1, n2, d2] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
      const lebihBesar = e.question.prompt.includes("lebih besar");
      const harap = lebihBesar
        ? (n1 * d2 > n2 * d1 ? `${n1}/${d1}` : `${n2}/${d2}`)
        : (n1 * d2 < n2 * d1 ? `${n1}/${d1}` : `${n2}/${d2}`);
      expect(correctText(e.question.id), e.question.prompt).toBe(harap);
      // Soal tidak boleh punya dua jawaban benar.
      expect(n1 * d2).not.toBe(n2 * d1);
    }
  });

  it("perbandingan bilangan: jawaban benar memang yang lebih besar/kecil", () => {
    const soal = bank.entries.filter((e) => /Manakah bilangan yang lebih (besar|kecil)/.test(e.question.prompt));
    console.log("Diperiksa perbandingan bilangan:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/([\d.]+) atau ([\d.]+)\?$/)!;
      const a = Number(m[1].replace(/\./g, ""));
      const b = Number(m[2].replace(/\./g, ""));
      const harap = e.question.prompt.includes("lebih besar") ? Math.max(a, b) : Math.min(a, b);
      expect(Number(correctText(e.question.id).replace(/\./g, "")), e.question.prompt).toBe(harap);
      expect(a).not.toBe(b);
    }
  });

  it("keliling & luas dihitung dengan rumus yang benar", () => {
    const kel = bank.entries.filter((e) => e.question.prompt.includes("kelilingnya"));
    const lu = bank.entries.filter((e) => e.question.prompt.includes("luasnya"));
    console.log("Diperiksa keliling:", kel.length, "| luas:", lu.length);

    for (const e of kel) {
      const nums = [...e.question.prompt.matchAll(/(\d[\d.]*)/g)].map((x) => Number(x[1]!.replace(/\./g, "")));
      const dapat = Number(correctText(e.question.id).replace(/\./g, ""));
      const persegi = e.question.prompt.includes("persegi memiliki");
      const persegiPanjang = e.question.prompt.includes("persegi panjang");
      if (persegiPanjang) {
        expect(dapat, e.question.prompt).toBe(2 * (nums[0]! + nums[1]!));
      } else if (persegi) {
        expect(dapat, e.question.prompt).toBe(4 * nums[0]!);
      } else {
        expect(dapat, e.question.prompt).toBe(nums[0]! + nums[1]! + nums[2]!);
      }
    }

    for (const e of lu) {
      const nums = [...e.question.prompt.matchAll(/(\d[\d.]*)/g)].map((x) => Number(x[1]!.replace(/\./g, "")));
      const dapat = Number(correctText(e.question.id).replace(/\./g, ""));
      if (e.question.prompt.includes("persegi panjang")) {
        expect(dapat, e.question.prompt).toBe(nums[0]! * nums[1]!);
      } else {
        expect(dapat, e.question.prompt).toBe(nums[0]! * nums[0]!);
      }
    }
  });

  it("KPK & FPB dihitung benar, dan keduanya tidak tertukar", () => {
    const soal = bank.entries.filter((e) => /^(KPK|FPB) dari/.test(e.question.prompt));
    console.log("Diperiksa KPK/FPB:", soal.length);
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    for (const e of soal) {
      const m = e.question.prompt.match(/(\d+) dan (\d+)/)!;
      const [a, b] = [Number(m[1]), Number(m[2])];
      const dapat = Number(correctText(e.question.id).replace(/\./g, ""));
      if (e.question.prompt.startsWith("KPK")) {
        expect(dapat, e.question.prompt).toBe((a * b) / gcd(a, b));
      } else {
        expect(dapat, e.question.prompt).toBe(gcd(a, b));
      }
    }
  });

  it("isian singkat: jawaban yang diterima benar", () => {
    const soal = bank.entries.filter((e) => e.question.type === "short_answer");
    console.log("Diperiksa isian singkat:", soal.length);
    for (const e of soal) {
      const jawab = e.key.acceptedAnswers![0]!;
      if (e.question.prompt.includes("+")) {
        const m = e.question.prompt.match(/([\d.]+) \+ ([\d.]+)/)!;
        expect(Number(jawab), e.question.prompt).toBe(
          Number(m[1]!.replace(/\./g, "")) + Number(m[2]!.replace(/\./g, ""))
        );
      } else if (e.question.prompt.includes("×")) {
        const m = e.question.prompt.match(/([\d.]+) × ([\d.]+)/)!;
        expect(Number(jawab), e.question.prompt).toBe(
          Number(m[1]!.replace(/\./g, "")) * Number(m[2]!.replace(/\./g, ""))
        );
      } else {
        const m = e.question.prompt.match(/([\d.]+) : ([\d.]+)/)!;
        expect(Number(jawab), e.question.prompt).toBe(
          Number(m[1]!.replace(/\./g, "")) / Number(m[2]!.replace(/\./g, ""))
        );
      }
    }
  });

  it("kelipatan: pernyataan benar-benar sesuai kunci", () => {
    const soal = bank.entries.filter((e) => /adalah kelipatan dari/.test(e.question.prompt));
    console.log("Diperiksa kelipatan:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/([\d.]+) adalah kelipatan dari ([\d.]+)/)!;
      const value = Number(m[1]!.replace(/\./g, ""));
      const base = Number(m[2]!.replace(/\./g, ""));
      const sebenarnya = value % base === 0;
      const kataKunci = e.key.correctOptionId === "a";
      expect(kataKunci, `${e.question.prompt} → seharusnya ${sebenarnya ? "Benar" : "Salah"}`).toBe(sebenarnya);
    }
  });

  it("nilai tempat: jawaban benar sesuai posisi angka", () => {
    const soal = bank.entries.filter((e) => e.question.prompt.includes("nilai tempat"));
    console.log("Diperiksa nilai tempat:", soal.length);
    for (const e of soal) {
      const m = e.question.prompt.match(/Pada bilangan ([\d.]+), berapakah nilai tempat angka (\d)/)!;
      const value = m[1]!.replace(/\./g, "");
      const digit = m[2]!;
      const pos = value.indexOf(digit);
      expect(pos, `${e.question.prompt}: angka tidak ada`).toBeGreaterThanOrEqual(0);
      const placeValue = Math.pow(10, value.length - 1 - pos);
      expect(Number(correctText(e.question.id).replace(/\./g, "")), e.question.prompt).toBe(
        Number(digit) * placeValue
      );
    }
  });
});
