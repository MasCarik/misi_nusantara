import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { BAHASA_INDONESIA_K4_ANTONIM_PAIRS } from "./families/bahasa-indonesia-k4-antonim";
import { auditQuestionBank } from "./quality-audit";

const SUPPLEMENT = BANK_ENTRIES.filter(({ question }) =>
  question.id.startsWith("bi4-kosakata-antonim-")
);

describe("tambahan antonim Bahasa Indonesia kelas 4", () => {
  it("menghasilkan dua arah tanya yang unik untuk setiap pasangan antonim", () => {
    expect(BAHASA_INDONESIA_K4_ANTONIM_PAIRS).toHaveLength(95);
    expect(SUPPLEMENT).toHaveLength(190);
    expect(new Set(SUPPLEMENT.map(({ question }) => question.prompt)).size).toBe(190);
    expect(auditQuestionBank(SUPPLEMENT)).toEqual([]);
  });

  it("memastikan setiap kunci benar-benar menunjuk pasangan pada bank data", () => {
    const answerForWord = new Map<string, string>();
    for (const [word, opposite] of BAHASA_INDONESIA_K4_ANTONIM_PAIRS) {
      answerForWord.set(word, opposite);
      answerForWord.set(opposite, word);
    }

    for (const { question, key } of SUPPLEMENT) {
      expect(question.grade).toBe(4);
      expect(question.subjectId).toBe("bahasa-indonesia");
      expect(question.objectiveId).toBe("bi-4-kosakata");
      const askedWord = question.prompt.match(/"([^"]+)"/)?.[1];
      const expectedAnswer = askedWord ? answerForWord.get(askedWord) : undefined;
      const keyedAnswer = question.options.find(({ id }) => id === key.correctOptionId)?.text;
      expect(expectedAnswer, question.id).toBeDefined();
      expect(keyedAnswer, question.id).toBe(expectedAnswer);
    }
  });

  it("menjaga sebaran soal mudah, sedang, dan sulit", () => {
    const counts = new Map<number, number>();
    for (const { question } of SUPPLEMENT) {
      counts.set(question.difficulty, (counts.get(question.difficulty) ?? 0) + 1);
    }

    expect(Object.fromEntries(counts)).toEqual({ 1: 38, 2: 38, 3: 66, 4: 24, 5: 24 });

    const classFour = BANK_ENTRIES.filter(({ question }) =>
      question.subjectId === "bahasa-indonesia" && question.grade === 4
    );
    expect(classFour).toHaveLength(216);
  });
});
