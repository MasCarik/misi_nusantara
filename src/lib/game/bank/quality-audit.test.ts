import { describe, expect, it } from "vitest";
import { BANK_ENTRIES } from "./catalog.server";
import { auditEditorialReviews, auditQuestionBank, getContentReviewCoverage } from "./quality-audit";
import type { BankEntry } from "./types";
import { isSubjectValidForGrade, SUBJECTS, type SubjectId } from "@/lib/curriculum/framework";

describe("quality gate seluruh bank aktif", () => {
  it("memiliki kelas, mapel, tujuan, pembahasan, petunjuk, dan kunci yang valid", () => {
    const issues = auditQuestionBank(BANK_ENTRIES);
    expect(issues, JSON.stringify(issues.slice(0, 10), null, 2)).toEqual([]);
  });

  it("membedakan sumber yang tercatat dari pengesahan reviewer yang belum dicatat", () => {
    const coverage = getContentReviewCoverage(BANK_ENTRIES);
    expect(coverage.total).toBeGreaterThan(0);
    expect(BANK_ENTRIES.filter(({ question }) => question.contextRef?.startsWith("expedition-")).length).toBe(720);
    expect(coverage.provenanceRecorded).toBe(888);
    expect(coverage.expertReviewed).toBe(0);
    expect(coverage.pendingProvenance).toBe(coverage.total - 888);
    expect(coverage.pendingExpertReview).toBe(coverage.total);
    expect(coverage.editorChecked).toBe(168);
    expect(coverage.pendingReview).toBe(coverage.total - 168);
    expect(coverage.approved).toBe(0);
    expect(auditEditorialReviews(BANK_ENTRIES)).toHaveLength(
      BANK_ENTRIES.filter(({ question }) => !question.editorialReview).length
    );
    expect(BANK_ENTRIES.filter(({ question }) => question.editorialReview?.sourceReference?.includes("openstax.org")).length).toBe(60);
  });

  it("menjaga stok minimum 120 soal untuk setiap mata pelajaran aktif", () => {
    const counts = new Map<string, number>();
    for (const { question } of BANK_ENTRIES) {
      counts.set(question.subjectId, (counts.get(question.subjectId) ?? 0) + 1);
    }
    const belowMinimum = SUBJECTS
      .map((subject) => ({ name: subject.name, count: counts.get(subject.id) ?? 0 }))
      .filter(({ count }) => count < 120);
    expect(belowMinimum).toEqual([]);
  });

  it("mencatat pemeriksaan editor IPA tanpa mengatasnamakan reviewer manusia", () => {
    const sourceQuestions = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("ipa-sumber-"));
    expect(sourceQuestions).toHaveLength(60);
    expect(sourceQuestions.every(({ question }) =>
      question.editorialReview?.status === "editor_checked" &&
      question.editorialReview.editorCheckedAt === "2026-12-31" &&
      question.editorialReview.reviewerId === undefined &&
      question.editorialReview.reviewedAt === undefined
    )).toBe(true);

    const heatCapacityQuestion = sourceQuestions.find(({ question }) =>
      question.prompt.includes("Dua cairan berbeda bermassa sama")
    );
    expect(heatCapacityQuestion?.question.explanation).toContain("kalor jenis lebih kecil");
    expect(heatCapacityQuestion?.key.correctOptionId).toBeTruthy();

    const gasObservation = sourceQuestions.find(({ question }) =>
      question.prompt.startsWith("Dua tanaman air sejenis")
    );
    expect(gasObservation?.question.prompt.toLowerCase()).not.toContain("gelembung oksigen");
  });

  it("menambahkan 108 soal editor-checked lintas seluruh mapel selain IPA", () => {
    const sourceQuestions = BANK_ENTRIES.filter(({ question }) => question.id.startsWith("mapel-sumber-"));
    expect(sourceQuestions).toHaveLength(108);
    const expected = new Map([
      ["matematika", 12], ["bahasa-indonesia", 12], ["bahasa-inggris", 12],
      ["ipas", 12], ["ips", 12], ["pendidikan-pancasila", 12],
      ["bahasa-daerah", 12], ["seni-budaya", 12], ["pjok", 12],
    ]);
    const counts = new Map<string, number>();
    for (const { question } of sourceQuestions) {
      counts.set(question.subjectId, (counts.get(question.subjectId) ?? 0) + 1);
      expect(question.editorialReview?.status).toBe("editor_checked");
      expect(question.editorialReview?.sourceReference).toMatch(/^https:\/\//);
      expect(question.editorialReview?.reviewerId).toBeUndefined();
      expect(question.editorialReview?.reviewedAt).toBeUndefined();
    }
    expect(Object.fromEntries(counts)).toEqual(Object.fromEntries(expected));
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
    expect(auditEditorialReviews([entry({
      status: "editor_checked", sourceReference: "https://example.org/rujukan",
      editorCheckedAt: "2026-12-31",
    })])).toEqual([]);
    expect(auditEditorialReviews([entry({ status: "editor_checked" })]).map((issue) => issue.code)).toEqual([
      "editor_checked_missing_source", "editor_check_invalid_date",
    ]);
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

  it("memastikan fakta ASEAN dan habitat komodo tidak memakai klaim lama", () => {
    const cambodia = BANK_ENTRIES.find(({ question }) => question.id === "ips7-asean-9");
    const mea = BANK_ENTRIES.find(({ question }) =>
      question.objectiveId === "ips-7-kerja-sama-asean" && question.prompt.includes("bidang ekonomi")
    );
    const komodo = BANK_ENTRIES.find(({ question }) =>
      question.objectiveId === "ipas-5-flora-fauna-nusantara" && question.prompt.includes("beberapa pulau")
    );

    expect(cambodia?.question.explanation).toContain("keanggotaan ASEAN kemudian bertambah lagi");
    expect(cambodia?.question.explanation).not.toContain("negara terakhir");
    expect(mea?.question.explanation).toContain("tidak sepenuhnya bebas");
    expect(komodo?.question.prompt).not.toContain("hanya hidup di Pulau Komodo");
    expect(komodo?.question.explanation).toContain("beberapa pulau");
  });

  it("menandai ID soal ganda dalam katalog", () => {
    const entry = BANK_ENTRIES[0]!;
    const issues = auditQuestionBank([entry, entry]);
    expect(issues.filter((issue) => issue.code === "duplicate_id")).toHaveLength(1);
  });

  it("menyediakan sedikitnya 20 soal umum untuk setiap mapel dan kelas yang aktif", () => {
    const general = BANK_ENTRIES.filter(
      ({ question }) => !question.contextRef?.startsWith("expedition-")
    );
    for (const subject of SUBJECTS) {
      for (let grade = 4; grade <= 9; grade += 1) {
        if (!isSubjectValidForGrade(subject.id as SubjectId, grade)) continue;
        const count = general.filter(
          ({ question }) => question.subjectId === subject.id && question.grade === grade
        ).length;
        expect(count, `${subject.id} kelas ${grade} hanya memiliki ${count} soal umum`).toBeGreaterThanOrEqual(20);
      }
    }
  });
});
