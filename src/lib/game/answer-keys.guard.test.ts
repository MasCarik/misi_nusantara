import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { SEED_QUESTIONS } from "@/lib/game/content";
import { MATEMATIKA_ANSWER_KEYS } from "@/lib/game/bank/answer-keys.server";
import { MATEMATIKA_QUESTIONS } from "@/lib/game/bank/matematika";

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

      // Modul kunci jawaban mana pun — baik bank soal lama maupun bank baru —
      // tidak boleh diimpor dari kode yang dikirim ke browser.
      if (
        source.includes("answer-keys.server") ||
        source.includes("catalog.server") ||
        source.includes("legacy-answers.server") ||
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

  it("bank soal baru: soal yang dikirim ke klien tidak memuat kunci", () => {
    // Bank soal berisi ratusan soal. Bila satu saja kuncinya ikut terkirim,
    // seluruh bank dapat dipanen jawabannya.
    for (const question of MATEMATIKA_QUESTIONS) {
      const serialized = JSON.stringify(question);
      expect(serialized, `Soal ${question.id} membocorkan kunci`).not.toContain(
        "correctOptionId"
      );
      expect(serialized, `Soal ${question.id} membocorkan kunci`).not.toContain(
        "acceptedAnswers"
      );
      expect(serialized).not.toContain("explanation");
      expect(serialized).not.toContain("hint");
    }
  });

  it("bank soal baru: setiap soal punya kunci, tanpa kecuali", () => {
    // Kunci yang hilang membuat soal selalu dinilai salah — dan karena
    // jumlahnya ratusan, satu kunci hilang berarti puluhan anak mendapat nol
    // pada soal itu tanpa ada yang menyadarinya.
    for (const question of MATEMATIKA_QUESTIONS) {
      const key = MATEMATIKA_ANSWER_KEYS[question.id];
      expect(key, `Soal ${question.id} tidak punya kunci`).toBeDefined();

      if (question.type === "short_answer") {
        expect(
          key!.acceptedAnswers?.length ?? 0,
          `Soal isian ${question.id} tidak punya jawaban yang diterima`
        ).toBeGreaterThan(0);
      } else {
        expect(key!.correctOptionId, `Soal ${question.id} tidak punya kunci`).not.toBeNull();
      }
    }
  });

  it("bank soal baru: jumlah kunci sama dengan jumlah soal", () => {
    // Pemeriksaan ini pernah gagal dengan "expected 2400 to be 985" — dan
    // kegagalan itulah yang menyingkap cacat sebenarnya: soal kelas 5–9 sudah
    // disambungkan ke sumber soal, tetapi kuncinya belum pernah didaftarkan,
    // sehingga 1.415 soal tidak dapat dinilai. Angka di sini harus mengikuti
    // SELURUH bank, bukan hanya kelas 4.
    expect(Object.keys(MATEMATIKA_ANSWER_KEYS).length).toBe(
      MATEMATIKA_QUESTIONS.length
    );
  });

  it("modul bank soal baru menandai pemisahan kuncinya", () => {
    const soal = readFileSync(
      join(SRC_ROOT, "lib/game/bank/matematika-k4.ts"),
      "utf8"
    );
    expect(soal).toMatch(/PEMISAHAN KUNCI JAWABAN/i);

    const kunci = readFileSync(
      join(SRC_ROOT, "lib/game/bank/answer-keys.server.ts"),
      "utf8"
    );
    expect(kunci).toMatch(/HANYA UNTUK SERVER/i);
    expect(kunci).toMatch(/JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN/i);
  });

  it("berkas keluarga soal tidak memuat kunci dalam bentuk yang mudah bocor", () => {
    // Keluarga soal memang MEMBANGUN kunci — itu tugasnya. Yang dijaga di sini
    // adalah agar berkas keluarga tidak diekspor sebagai modul kunci itu
    // sendiri: `matematika-k4.ts` hanya boleh mengekspor soal tanpa kunci.
    const soal = readFileSync(
      join(SRC_ROOT, "lib/game/bank/matematika-k4.ts"),
      "utf8"
    );
    expect(soal).not.toContain("correctOptionId");
    expect(soal).not.toContain("acceptedAnswers");
  });

  it("soal yang dikirim ke klien tidak memuat properti kunci apa pun", () => {
    for (const question of SEED_QUESTIONS) {
      const serialized = JSON.stringify(question);
      expect(serialized).not.toContain("correctOptionId");
      expect(serialized).not.toContain("acceptedAnswers");
    }
  });
});
