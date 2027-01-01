import { describe, expect, it } from "vitest";
import { INFORMATIKA_BANK_ENTRIES } from "./informatika";
import { auditQuestionBank } from "./quality-audit";

describe("bank Informatika Fase D", () => {
  it("menyediakan 42 soal unik dan berkunci pada tiap kelas SMP", () => {
    expect(INFORMATIKA_BANK_ENTRIES).toHaveLength(126);
    for (const grade of [7, 8, 9]) {
      const entries = INFORMATIKA_BANK_ENTRIES.filter(({ question }) => question.grade === grade);
      expect(entries, `jumlah soal Informatika kelas ${grade}`).toHaveLength(42);
      expect(new Set(entries.map(({ question }) => question.prompt)).size).toBe(42);
      expect(new Set(entries.map(({ question }) => question.objectiveId)).size).toBe(6);
      expect(entries.every(({ key, question }) => key.questionId === question.id && key.correctOptionId)).toBe(true);
    }
  });

  it("memiliki sebaran tingkat kesulitan dan lulus audit kualitas bank", () => {
    expect(new Set(INFORMATIKA_BANK_ENTRIES.map(({ question }) => question.difficulty))).toEqual(
      new Set([1, 2, 3, 4, 5])
    );
    expect(auditQuestionBank(INFORMATIKA_BANK_ENTRIES)).toEqual([]);
  });
});
