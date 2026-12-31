import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { BAHASA_INDONESIA_K4_ANTONIM_PAIRS } from "./families/bahasa-indonesia-k4-antonim";
import { auditQuestionBank } from "./quality-audit";

const SUPPLEMENT = BANK_ENTRIES.filter(({ question }) =>
  question.id.startsWith("bi4-kosakata-antonim-")
);

describe("tambahan antonim Bahasa Indonesia kelas 4", () => {
  it("menyediakan 40 soal antonim yang unik, tanpa mengulang empat bentuk untuk satu pasangan", () => {
    expect(BAHASA_INDONESIA_K4_ANTONIM_PAIRS).toHaveLength(95);
    expect(SUPPLEMENT).toHaveLength(40);
    expect(new Set(SUPPLEMENT.map(({ question }) => question.prompt)).size).toBe(40);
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

    expect(Object.fromEntries(counts)).toEqual({ 1: 8, 2: 8, 3: 8, 4: 8, 5: 8 });

    const classFour = BANK_ENTRIES.filter(({ question }) =>
      question.subjectId === "bahasa-indonesia" && question.grade === 4
    );
    expect(classFour).toHaveLength(216);
  });

  it("membagi stok kelas 4 ke lima keterampilan kurikulum selain kosakata", () => {
    const expected = new Map([
      ["bi-4-teks-sastra", 30],
      ["bi-4-teks-informasi", 30],
      ["bi-4-teks-prosedur", 30],
      ["bi-4-kaidah-bahasa", 30],
      ["bi-4-komunikasi-lisan", 30],
    ]);
    const actual = new Map<string, number>();
    for (const { question } of BANK_ENTRIES) {
      if (!expected.has(question.objectiveId)) continue;
      actual.set(question.objectiveId, (actual.get(question.objectiveId) ?? 0) + 1);
    }
    expect(actual).toEqual(expected);
  });
});
