import { describe, expect, it } from "vitest";
import {
  comboMultiplier,
  formatMultiplier,
  nextComboThreshold,
  scoreSession,
} from "@/lib/game/scoring";
import type { AnswerKey, Question, SubmittedAnswer } from "@/lib/game/types";

function q(id: string, difficulty = 1 | 2 | 3): Question {
  return {
    id,
    type: "multiple_choice",
    difficulty: difficulty as Question["difficulty"],
    prompt: `Soal ${id}`,
    options: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
    ],
    objectiveId: "obj-1",
    subjectId: "matematika",
    grade: 4,
  };
}

const QUESTIONS = [q("q1"), q("q2"), q("q3"), q("q4"), q("q5")];

const KEYS: AnswerKey[] = QUESTIONS.map((question) => ({
  questionId: question.id,
  correctOptionId: "a",
}));

/** Menjawab benar atau salah sesuai pola, dalam urutan soal. */
function answers(pattern: boolean[]): SubmittedAnswer[] {
  return pattern.map((correct, i) => ({
    questionId: `q${i + 1}`,
    response: correct ? "a" : "b",
    elapsedMs: 1000,
  }));
}

describe("pengganda combo", () => {
  it("naik bertahap dan berhenti di 2×", () => {
    expect(comboMultiplier(1)).toBe(1);
    expect(comboMultiplier(2)).toBe(1.25);
    expect(comboMultiplier(3)).toBe(1.5);
    expect(comboMultiplier(5)).toBe(2);
    // Dibatasi: pengganda tanpa batas menghukum terlalu berat saat rantai putus.
    expect(comboMultiplier(50)).toBe(2);
  });

  it("memformat dengan koma sesuai kaidah Indonesia", () => {
    expect(formatMultiplier(1.5)).toBe("1,5×");
    expect(formatMultiplier(2)).toBe("2×");
  });

  it("menyebut ambang berikutnya, lalu null saat sudah maksimal", () => {
    expect(nextComboThreshold(1)).toBe(2);
    expect(nextComboThreshold(2)).toBe(3);
    expect(nextComboThreshold(3)).toBe(5);
    expect(nextComboThreshold(5)).toBeNull();
  });
});

describe("combo dalam sesi", () => {
  it("menghitung rantai beruntun dan mencatat yang terpanjang", () => {
    const result = scoreSession(
      QUESTIONS,
      KEYS,
      answers([true, true, true, false, true]),
      "quick_mission"
    );

    expect(result.answers.map((a) => a.comboCount)).toEqual([1, 2, 3, 0, 1]);
    expect(result.longestCombo).toBe(3);
  });

  it("memutus rantai seketika saat jawaban salah", () => {
    const result = scoreSession(
      QUESTIONS,
      KEYS,
      answers([true, true, false, true, true]),
      "quick_mission"
    );

    expect(result.answers.map((a) => a.comboCount)).toEqual([1, 2, 0, 1, 2]);
    expect(result.longestCombo).toBe(2);
  });

  it("memberi poin lebih besar pada rantai panjang", () => {
    // Tiga benar beruntun harus mengalahkan tiga benar terpisah.
    const run = scoreSession(
      QUESTIONS.slice(0, 3),
      KEYS.slice(0, 3),
      answers([true, true, true]),
      "quick_mission"
    );
    const apart = scoreSession(
      QUESTIONS.slice(0, 3),
      KEYS.slice(0, 3),
      answers([true, false, true]),
      "quick_mission"
    );

    expect(run.totalPoints).toBeGreaterThan(apart.totalPoints);
  });

  it("tidak memberi pengganda pada jawaban salah", () => {
    const result = scoreSession(
      QUESTIONS,
      KEYS,
      answers([false, false]),
      "quick_mission"
    );

    for (const answer of result.answers) {
      expect(answer.multiplier).toBe(1);
      expect(answer.awardedPoints).toBe(0);
    }
  });

  it("tidak menghukum dua kali: combo putus, bukan poin negatif", () => {
    const result = scoreSession(
      QUESTIONS,
      KEYS,
      answers([true, false, true]),
      "quick_mission"
    );

    for (const answer of result.answers) {
      expect(answer.awardedPoints).toBeGreaterThanOrEqual(0);
    }
  });

  it("maksimum teoretis mencakup pengganda, sehingga tidak bisa terlampaui", () => {
    // Bila maxPoints mengabaikan pengganda, total poin pemain bisa melewati
    // "maks" dan bilah kemajuan melewati 100%.
    const perfect = scoreSession(
      QUESTIONS,
      KEYS,
      answers([true, true, true, true, true]),
      "quick_mission"
    );

    expect(perfect.totalPoints).toBe(perfect.maxPoints);
  });

  it("sesi sempurna mencapai maksimum, sesi kosong bernilai nol", () => {
    const perfect = scoreSession(
      QUESTIONS,
      KEYS,
      answers([true, true, true, true, true]),
      "quick_mission"
    );
    expect(perfect.totalPoints).toBe(perfect.maxPoints);

    const none = scoreSession(
      QUESTIONS,
      KEYS,
      answers([false, false, false, false, false]),
      "quick_mission"
    );
    expect(none.totalPoints).toBe(0);
    expect(none.longestCombo).toBe(0);
  });
});

describe("combo: urutan menentukan hasil, jadi urutan harus dari server", () => {
  it("urutan berbeda menghasilkan poin berbeda — inilah mengapa server menyusun ulang", () => {
    // Tiga benar beruntun > tiga benar terpisah. Bila klien bebas mengurutkan,
    // ia dapat menumpuk pengganda secara tidak sah.
    const grouped = scoreSession(
      QUESTIONS.slice(0, 3),
      KEYS.slice(0, 3),
      answers([true, true, true]),
      "quick_mission"
    );
    const scattered = scoreSession(
      QUESTIONS.slice(0, 3),
      KEYS.slice(0, 3),
      answers([true, false, true]),
      "quick_mission"
    );

    expect(grouped.totalPoints).not.toBe(scattered.totalPoints);
    expect(grouped.longestCombo).toBe(3);
    expect(scattered.longestCombo).toBe(1);
  });
});
