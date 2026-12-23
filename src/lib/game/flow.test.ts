import { describe, expect, it } from "vitest";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { SEED_QUESTIONS } from "@/lib/game/content";
import { buildSession } from "@/lib/game/session";
import { scoreSession } from "@/lib/game/scoring";
import type { SubmittedAnswer } from "@/lib/game/types";

/**
 * Test integrasi: membuktikan alur permainan utuh berjalan dari awal sampai
 * akhir memakai modul produksi yang sebenarnya — bukan tiruan.
 *
 * Ini pengganti verifikasi manual: bila test ini lulus, seorang siswa dapat
 * memulai sesi, menjawab, dan menerima skor yang benar.
 */
describe("alur permainan end-to-end", () => {
  function playSession(
    grade: number,
    correctCount: number,
    seed: number
  ): ReturnType<typeof scoreSession> {
    const { questions } = buildSession("quick_mission", SEED_QUESTIONS, seed, {
      grade,
    });

    const keyById = new Map(ANSWER_KEYS.map((k) => [k.questionId, k]));

    const submitted: SubmittedAnswer[] = questions.map((question, index) => {
      const key = keyById.get(question.id);
      const shouldBeCorrect = index < correctCount;

      let response: string;
      if (shouldBeCorrect) {
        response =
          key?.correctOptionId ??
          key?.acceptedAnswers?.[0] ??
          "";
      } else {
        // Pilih opsi yang bukan kunci.
        const wrong = question.options.find(
          (o) => o.id !== key?.correctOptionId
        );
        response = wrong?.id ?? "jawaban-salah";
      }

      return { questionId: question.id, response, elapsedMs: 3000 };
    });

    return scoreSession(questions, ANSWER_KEYS, submitted, "quick_mission");
  }

  it("menyelesaikan sesi kelas 4 dari awal sampai akhir", () => {
    const result = playSession(4, 5, 1);

    expect(result.answers.length).toBeGreaterThan(0);
    expect(result.totalPoints).toBeGreaterThan(0);
    expect(result.accuracy).toBe(1);
    expect(result.xpAwarded).toBeGreaterThan(result.totalPoints);
  });

  it("menyelesaikan sesi kelas 7 dari awal sampai akhir", () => {
    const result = playSession(7, 5, 2);

    expect(result.answers.length).toBeGreaterThan(0);
    expect(result.accuracy).toBe(1);
  });

  it("menilai jawaban salah dengan benar saat siswa menjawab keliru", () => {
    const result = playSession(7, 0, 3);

    expect(result.correctCount).toBe(0);
    expect(result.totalPoints).toBe(0);
    expect(result.xpAwarded).toBe(0);
    expect(result.accuracy).toBe(0);
  });

  it("skor mencerminkan jumlah jawaban benar yang sebenarnya", () => {
    for (const correct of [0, 1, 2, 3]) {
      const result = playSession(7, correct, 4);
      expect(result.correctCount).toBe(correct);
    }
  });

  it("seluruh soal dalam sesi berasal dari jenjang kelas yang diminta", () => {
    // Mencegah kebocoran materi lintas jenjang.
    for (const grade of [4, 5, 6, 7, 8, 9]) {
      const { questions } = buildSession("random_practice", SEED_QUESTIONS, 7, {
        grade,
      });

      for (const question of questions) {
        expect(question.grade).toBe(grade);
      }
    }
  });

  it("hasil sesi tidak pernah memuat kunci jawaban", () => {
    // Pertahanan utama: apa pun yang dikirim ke klien tidak boleh membocorkan
    // kunci, karena itu membuka enumerasi seluruh bank soal.
    const result = playSession(7, 3, 5);
    const serialized = JSON.stringify(result);

    expect(serialized).not.toContain("correctOptionId");
    expect(serialized).not.toContain("acceptedAnswers");
    expect(serialized).not.toContain("answerKey");
  });

  it("sesi dapat diputar ulang dengan hasil identik untuk seed yang sama", () => {
    // Guru dapat mereproduksi sesi siswa untuk meninjau.
    const first = playSession(7, 3, 99);
    const second = playSession(7, 3, 99);

    expect(first).toEqual(second);
  });

  it("setiap mode dapat dijalankan pada jenjang yang tersedia", () => {
    const modes = [
      "quick_mission",
      "random_practice",
      "academy_exam",
      "duel_arena",
    ] as const;

    for (const mode of modes) {
      const { questions } = buildSession(mode, SEED_QUESTIONS, 11, {
        grade: 7,
      });
      // Bank soal contoh lebih kecil dari kuota mode, jadi sesi diperpendek —
      // yang penting tidak kosong dan tidak mengulang soal.
      expect(questions.length).toBeGreaterThan(0);
      expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    }
  });
});
