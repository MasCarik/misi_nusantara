import { describe, expect, it } from "vitest";
import {
  BUILT_IN_EXPLANATIONS,
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  findCorrectAnswerText,
} from "@/lib/game/question-pool.server";
import { isAnswerCorrect, isAnswerTextCorrect } from "@/lib/game/scoring";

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

  it("kunci setiap soal cocok dengan tepat satu jawaban yang ditampilkan", () => {
    const invalid: string[] = [];

    for (const question of BUILT_IN_QUESTIONS) {
      const key = findAnswerKey(question.id);
      if (!key) {
        invalid.push(`${question.id}: kunci tidak ditemukan`);
        continue;
      }

      if (question.type === "short_answer") {
        const accepted = key.acceptedAnswers ?? [];
        if (accepted.length === 0 || !accepted.every((answer) =>
          isAnswerCorrect(question, key, answer)
        )) {
          invalid.push(`${question.id}: jawaban isian tidak cocok dengan kunci`);
        }
        continue;
      }

      const correctOptions = question.options.filter((option) =>
        isAnswerCorrect(question, key, option.id)
      );
      if (correctOptions.length !== 1) {
        invalid.push(
          `${question.id}: ${correctOptions.length} opsi dinilai benar (harus tepat satu)`
        );
      }
    }

    expect(invalid).toEqual([]);
  });

  it("menilai teks opsi benar meski ID atau urutan opsi berbeda", () => {
    const question = BUILT_IN_QUESTIONS.find(
      (item) => item.prompt === "2 + 7 × 5 = ?"
    );
    expect(question).toBeDefined();
    expect(
      isAnswerTextCorrect(question!, findAnswerKey(question!.id), "37")
    ).toBe(true);
  });
});
