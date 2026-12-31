import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { auditEditorialReviews, auditQuestionBank, getContentReviewCoverage } from "./quality-audit";
import type { BankEntry } from "./types";

describe("quality gate seluruh bank aktif", () => {
  it("memiliki kelas, mapel, tujuan, pembahasan, petunjuk, dan kunci yang valid", () => {
    const issues = auditQuestionBank(BANK_ENTRIES);
    expect(issues, JSON.stringify(issues.slice(0, 10), null, 2)).toEqual([]);
  });

  it("membedakan sumber yang tercatat dari pengesahan reviewer yang belum dicatat", () => {
    const coverage = getContentReviewCoverage(BANK_ENTRIES);
    expect(coverage.total).toBeGreaterThan(0);
    expect(BANK_ENTRIES.filter(({ question }) => question.contextRef?.startsWith("expedition-")).length).toBe(720);
    expect(coverage.provenanceRecorded).toBe(720);
    expect(coverage.expertReviewed).toBe(0);
    expect(coverage.pendingProvenance).toBe(coverage.total - 720);
    expect(coverage.pendingExpertReview).toBe(coverage.total);
    expect(coverage.pendingReview).toBe(coverage.total);
    expect(coverage.approved).toBe(0);
    expect(auditEditorialReviews(BANK_ENTRIES)).toHaveLength(coverage.total - 720);
  });

  it("menolak status disetujui tanpa sumber, reviewer, dan tanggal sah", () => {
    const entry = (editorialReview: NonNullable<BankEntry["question"]["editorialReview"]>): BankEntry => ({
      question: {
        id: "review-sample", type: "multiple_choice", difficulty: 2,
        prompt: "Contoh pertanyaan review?", subjectId: "ipas", grade: 4,
        objectiveId: "ipas-4-siklus-air", explanation: "Pembahasan contoh yang cukup panjang.",
        hint: "Petunjuk", options: [{ id: "A", text: "Pilihan satu" }, { id: "B", text: "Pilihan dua" }],
        editorialReview,
      },
      key: { questionId: "review-sample", correctOptionId: "A" },
    });
    expect(auditEditorialReviews([entry({ status: "approved" })]).map((issue) => issue.code)).toEqual([
      "approved_missing_source", "review_missing_reviewer", "review_invalid_date",
    ]);
    expect(auditEditorialReviews([entry({
      status: "approved", sourceReference: "Buku geografi edisi 2025, halaman 12",
      reviewerId: "reviewer-edu-01", reviewedAt: "2026-12-30T09:00:00Z",
    })])).toEqual([]);
  });

  it("menemukan kunci salah, pilihan ganda duplikat, dan penjelasan kosong", () => {
    const broken: BankEntry = {
      question: {
        id: "broken-sample", type: "multiple_choice", difficulty: 2,
        prompt: "Contoh pertanyaan yang rusak?", subjectId: "ipas", grade: 4,
        objectiveId: "ipas-4-siklus-air", explanation: "", hint: "",
        options: [{ id: "A", text: "Sama" }, { id: "B", text: "Sama" }],
      },
      key: { questionId: "broken-sample", correctOptionId: "C" },
    };
    const codes = auditQuestionBank([broken]).map((issue) => issue.code);
    expect(codes).toEqual(expect.arrayContaining([
      "missing_explanation", "missing_hint", "invalid_options", "invalid_answer_key",
    ]));
  });
});
