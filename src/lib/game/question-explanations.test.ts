import { describe, expect, it } from "vitest";
import {
  BUILT_IN_EXPLANATIONS,
  BUILT_IN_QUESTIONS,
  findCorrectAnswerText,
} from "@/lib/game/question-pool.server";

describe("pembahasan bank soal", () => {
  it("setiap soal bawaan memiliki pembahasan yang cukup untuk mengajar", () => {
    const missing = BUILT_IN_QUESTIONS.filter((question) => {
      const explanation = BUILT_IN_EXPLANATIONS[question.id]?.explanation.trim();
      return !explanation || explanation.length < 12;
    }).map((question) => question.id);

    expect(missing).toEqual([]);
  });

  it("setiap soal bawaan dapat menampilkan teks jawaban yang benar", () => {
    const missing = BUILT_IN_QUESTIONS.filter(
      (question) => !findCorrectAnswerText(question.id)?.trim()
    ).map((question) => question.id);

    expect(missing).toEqual([]);
  });
});
