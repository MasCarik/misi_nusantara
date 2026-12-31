import { describe, expect, it } from "vitest";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { SEED_QUESTIONS } from "@/lib/game/content";
import { objectivePhrase } from "@/lib/game/objectives";
import { buildFeedback } from "@/lib/game/scoring";

/**
 * KEAMANAN UMPAN BALIK — DIUJI TERHADAP SELURUH BANK SOAL NYATA.
 *
 * Tes di scoring.test.ts memakai soal buatan, sehingga hanya membuktikan
 * perilaku pada contoh kecil. Berkas ini memeriksa SETIAP soal yang benar-benar
 * dikirim ke anak, terhadap kunci jawabannya yang sebenarnya.
 *
 * Alasannya: umpan balik kini menyebut konsep yang diuji, diambil dari tujuan
 * pembelajaran. Perubahan itu memperkaya kalimat, tetapi juga membuka peluang
 * baru untuk membocorkan jawaban tanpa sengaja. Kebocoran sekecil apa pun
 * merusak seluruh permainan — anak dapat memulai misi baru, menemui soal yang
 * sama, dan langsung tahu jawabannya.
 */

/** Mengambil teks jawaban benar untuk sebuah soal, bila ada. */
function correctAnswerTexts(questionId: string): string[] {
  const key = ANSWER_KEYS.find((k) => k.questionId === questionId);
  if (!key) return [];

  const question = SEED_QUESTIONS.find((q) => q.id === questionId);
  const texts: string[] = [];

  // Pilihan ganda: teks opsi yang ditunjuk kunci.
  if (key.correctOptionId && question) {
    const option = question.options.find((o) => o.id === key.correctOptionId);
    if (option) texts.push(option.text);
  }

  // Isian singkat: seluruh jawaban yang diterima.
  if (key.acceptedAnswers) {
    texts.push(...key.acceptedAnswers);
  }

  return texts;
}

describe("umpan balik: tidak membocorkan jawaban untuk seluruh bank soal", () => {
  it("setiap soal punya kunci jawaban yang dapat diperiksa", () => {
    // Bila tes ini gagal, tes kebocoran di bawah tidak memeriksa apa pun.
    for (const question of SEED_QUESTIONS) {
      const key = ANSWER_KEYS.find((k) => k.questionId === question.id);
      expect(key, `Soal ${question.id} tidak punya kunci`).toBeDefined();
    }
  });

  it("umpan balik jawaban SALAH tidak pernah memuat jawaban benar", () => {
    for (const question of SEED_QUESTIONS) {
      const feedback = buildFeedback(question, false).toLowerCase();

      for (const answer of correctAnswerTexts(question.id)) {
        const needle = answer.toLowerCase().trim();
        if (needle.length === 0) continue;

        expect(
          feedback.includes(needle),
          `Soal ${question.id}: umpan balik memuat jawaban "${answer}"`
        ).toBe(false);
      }
    }
  });

  it("umpan balik jawaban BENAR juga tidak memuat jawaban", () => {
    // Umpan balik jawaban benar juga dikirim ke klien, jadi ia sama berbahayanya
    // bila memuat kunci — anak dapat sengaja menjawab salah untuk membacanya.
    for (const question of SEED_QUESTIONS) {
      const feedback = buildFeedback(question, true).toLowerCase();

      for (const answer of correctAnswerTexts(question.id)) {
        const needle = answer.toLowerCase().trim();
        if (needle.length === 0) continue;

        expect(
          feedback.includes(needle),
          `Soal ${question.id}: umpan balik benar memuat jawaban "${answer}"`
        ).toBe(false);
      }
    }
  });

  it("umpan balik tidak memakai frasa yang mengungkap kunci", () => {
    const forbidden = [
      "jawaban yang benar",
      "jawabannya adalah",
      "seharusnya",
      "kunci jawaban",
    ];

    for (const question of SEED_QUESTIONS) {
      for (const isCorrect of [true, false]) {
        const feedback = buildFeedback(question, isCorrect).toLowerCase();
        for (const phrase of forbidden) {
          expect(
            feedback.includes(phrase),
            `Soal ${question.id}: umpan balik memuat frasa terlarang "${phrase}"`
          ).toBe(false);
        }
      }
    }
  });

  it("umpan balik selalu terisi dan tidak menyalahkan anak", () => {
    for (const question of SEED_QUESTIONS) {
      for (const isCorrect of [true, false]) {
        const feedback = buildFeedback(question, isCorrect);
        expect(feedback.trim().length).toBeGreaterThan(0);
        expect(feedback).not.toContain("salah kamu");
        expect(feedback).not.toContain("gagal");
      }
    }
  });
});

describe("umpan balik: menyebut konsep yang diuji", () => {
  it("jawaban salah menyebut konsep dari tujuan pembelajaran", () => {
    for (const question of SEED_QUESTIONS) {
      const concept = objectivePhrase(question.objectiveId);
      if (!concept) continue;

      const feedback = buildFeedback(question, false);
      expect(
        feedback.includes(concept),
        `Soal ${question.id}: umpan balik tidak menyebut konsep "${concept}"`
      ).toBe(true);
    }
  });

  it("setiap soal memetakan ke tujuan yang deskripsinya dikenal", () => {
    // Soal tanpa deskripsi tujuan akan jatuh ke nasihat umum — tidak fatal,
    // tetapi menandakan tujuan pembelajaran yang belum didaftarkan.
    for (const question of SEED_QUESTIONS) {
      expect(
        objectivePhrase(question.objectiveId),
        `Tujuan ${question.objectiveId} belum punya deskripsi`
      ).not.toBeNull();
    }
  });
});

describe("objectivePhrase", () => {
  it("membuang awalan kurikulum dan titik akhir", () => {
    const phrase = objectivePhrase("bi-4-ide-pokok");
    expect(phrase).toBe("menemukan ide pokok dalam paragraf");
    expect(phrase).not.toContain("Peserta didik");
    expect(phrase?.endsWith(".")).toBe(false);
  });

  it("mengembalikan null untuk tujuan yang tidak dikenal", () => {
    expect(objectivePhrase("tujuan-yang-tidak-ada")).toBeNull();
  });

  it("membersihkan deskripsi tujuan ekspedisi tanpa kata 'dapat'", () => {
    const phrase = objectivePhrase("expedition-5-jelajah-wilayah");
    expect(phrase).not.toBeNull();
    expect(phrase).not.toContain("Peserta didik");
    expect(phrase).toContain("menghubungkan nama tempat dengan fakta");
  });
});
