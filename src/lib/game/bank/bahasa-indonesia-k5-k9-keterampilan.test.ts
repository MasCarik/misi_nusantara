import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { auditQuestionBank } from "./quality-audit";

const OBJECTIVES = [
  "bi-5-cerita-dan-puisi", "bi-5-prosedur-dan-laporan", "bi-5-saran-dan-pendapat", "bi-5-penyuntingan-teks",
  "bi-6-cerita-nusantara", "bi-6-teks-eksplanasi", "bi-6-informasi-visual", "bi-6-penyuntingan-dan-presentasi",
  "bi-7-teks-deskripsi", "bi-7-puisi-dan-narasi", "bi-7-teks-prosedur", "bi-7-informasi-dan-berita",
  "bi-8-laporan-observasi", "bi-8-iklan-dan-slogan", "bi-8-artikel-ilmiah-populer", "bi-8-ulasan-dan-pidato",
  "bi-9-rekon-faktual", "bi-9-literasi-digital", "bi-9-argumen-dan-bukti", "bi-9-pidato-persuasif",
] as const;

const OBJECTIVE_SET = new Set<string>(OBJECTIVES);
const ENTRIES = BANK_ENTRIES.filter(({ question }) => OBJECTIVE_SET.has(question.objectiveId));

describe("pengayaan Bahasa Indonesia kelas 5–9", () => {
  it("memuat 40 soal baru per kelas dan 10 untuk setiap keterampilan", () => {
    expect(ENTRIES).toHaveLength(200);
    for (const grade of [5, 6, 7, 8, 9]) {
      expect(ENTRIES.filter(({ question }) => question.grade === grade)).toHaveLength(40);
    }
    for (const objectiveId of OBJECTIVES) {
      expect(ENTRIES.filter(({ question }) => question.objectiveId === objectiveId)).toHaveLength(10);
    }
  });

  it("membagi tiap keterampilan ke lima tingkat dengan dua soal per tingkat", () => {
    for (const objectiveId of OBJECTIVES) {
      const entries = ENTRIES.filter(({ question }) => question.objectiveId === objectiveId);
      expect([1, 2, 3, 4, 5].map((difficulty) =>
        entries.filter(({ question }) => question.difficulty === difficulty).length
      )).toEqual([2, 2, 2, 2, 2]);
    }
  });

  it("setiap prompt dan opsi baru berbeda, memiliki kunci, dan lolos audit struktur", () => {
    expect(new Set(ENTRIES.map(({ question }) => question.prompt)).size).toBe(ENTRIES.length);
    const malformed = ENTRIES.filter(({ question, key }) =>
      question.options.length !== 4 ||
      question.options.some((option) => !option.text.trim()) ||
      new Set(question.options.map((option) => option.text.trim())).size !== 4 ||
      !question.options.some((option) => option.id === key.correctOptionId)
    ).map(({ question }) => ({ id: question.id, options: question.options.map(({ text }) => text) }));
    expect(malformed).toEqual([]);
    expect(auditQuestionBank(ENTRIES)).toEqual([]);
  });
});
