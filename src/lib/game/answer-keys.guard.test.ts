import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { SEED_QUESTIONS } from "@/lib/game/content";

const SRC_ROOT = join(process.cwd(), "src");

/** Mengumpulkan seluruh berkas .ts/.tsx di bawah src/. */
function collectSourceFiles(dir: string): string[] {
  const found: string[] = [];

  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);

    if (stat.isDirectory()) {
      found.push(...collectSourceFiles(full));
      continue;
    }

    if (/\.(ts|tsx)$/.test(entry) && !/\.test\.tsx?$/.test(entry)) {
      found.push(full);
    }
  }

  return found;
}

/** Berkas yang diawali "use client" — kode ini dikirim ke browser. */
function isClientModule(source: string): boolean {
  return /^\s*["']use client["']/m.test(source.slice(0, 400));
}

describe("KEAMANAN: kunci jawaban tidak boleh sampai ke browser", () => {
  const files = collectSourceFiles(SRC_ROOT);

  it("menemukan berkas sumber untuk dipindai", () => {
    // Bila pemindaian tidak menemukan apa pun, test ini akan lulus palsu.
    expect(files.length).toBeGreaterThan(10);
  });

  it("tidak ada komponen klien yang mengimpor modul kunci jawaban", () => {
    const offenders: string[] = [];

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      if (!isClientModule(source)) continue;

      if (
        source.includes("answer-keys.server") ||
        source.includes('from "@/lib/game/content"') &&
          source.includes("ANSWER_KEYS")
      ) {
        offenders.push(relative(SRC_ROOT, file));
      }
    }

    expect(
      offenders,
      `Berkas klien berikut membocorkan kunci jawaban ke browser: ${offenders.join(", ")}`
    ).toEqual([]);
  });

  it("modul kunci jawaban menandai dirinya hanya untuk server", () => {
    // Penanda ini penting: tanpa itu, impor dari klien tidak akan mencolok.
    const source = readFileSync(
      join(SRC_ROOT, "lib/game/answer-keys.server.ts"),
      "utf8"
    );

    expect(source).toMatch(/HANYA UNTUK SERVER/i);
    expect(source).toMatch(/JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN/i);
  });

  it("bank soal tidak lagi memuat kunci jawaban", () => {
    // Ini yang membuat pemisahan bermakna: content.ts aman dikirim ke klien.
    const source = readFileSync(join(SRC_ROOT, "lib/game/content.ts"), "utf8");

    expect(source).not.toContain("ANSWER_KEYS");
    expect(source).not.toContain("correctOptionId");
    expect(source).not.toContain("acceptedAnswers");
  });

  it("setiap soal tetap memiliki kunci setelah pemisahan", () => {
    // Pemisahan tidak boleh menghilangkan kunci — kalau hilang, penilaian
    // akan selalu salah dan setiap siswa mendapat nol.
    const keyIds = new Set(ANSWER_KEYS.map((k) => k.questionId));

    for (const question of SEED_QUESTIONS) {
      expect(
        keyIds.has(question.id),
        `Soal ${question.id} kehilangan kunci jawabannya`
      ).toBe(true);
    }
  });

  it("soal yang dikirim ke klien tidak memuat properti kunci apa pun", () => {
    for (const question of SEED_QUESTIONS) {
      const serialized = JSON.stringify(question);
      expect(serialized).not.toContain("correctOptionId");
      expect(serialized).not.toContain("acceptedAnswers");
    }
  });
});
