import type { BankEntry, EditorialReviewRecord } from "./types";

export interface ContentQualityIssue {
  readonly questionId: string;
  readonly code:
    | "duplicate_id"
    | "invalid_grade"
    | "missing_subject"
    | "missing_objective"
    | "missing_explanation"
    | "missing_hint"
    | "missing_answer_key"
    | "invalid_options"
    | "duplicate_prompt"
    | "invalid_answer_key";
  readonly detail: string;
}

/** Structural/answer-key checks that can be automated without claiming expert review. */
export function auditQuestionBank(
  entries: readonly BankEntry[]
): ContentQualityIssue[] {
  const issues: ContentQualityIssue[] = [];
  const seenPrompts = new Set<string>();
  const seenIds = new Set<string>();

  for (const { question, key } of entries) {
    const report = (code: ContentQualityIssue["code"], detail: string) =>
      issues.push({ questionId: question.id, code, detail });
    if (seenIds.has(question.id)) {
      report("duplicate_id", "ID soal dipakai lebih dari sekali.");
    }
    seenIds.add(question.id);
    if (question.grade < 4 || question.grade > 9) {
      report("invalid_grade", `Kelas ${question.grade} di luar rentang produk 4–9.`);
    }
    if (!question.subjectId.trim()) report("missing_subject", "Mapel belum ditentukan.");
    if (!question.objectiveId.trim()) report("missing_objective", "Objective belum ditentukan.");
    if (question.explanation.trim().length < 11) {
      report("missing_explanation", "Pembahasan kosong atau terlalu singkat.");
    }
    if (!question.hint.trim()) report("missing_hint", "Petunjuk belum tersedia.");
    if (!key) {
      report("missing_answer_key", "Kunci jawaban tidak tersedia.");
    } else if (key.questionId !== question.id) {
      report("invalid_answer_key", "ID kunci tidak sesuai dengan ID soal.");
    } else if (question.type === "short_answer") {
      if (!key.acceptedAnswers?.some((answer) => answer.trim())) {
        report("invalid_answer_key", "Jawaban singkat tidak punya jawaban yang diterima.");
      }
    } else {
      const optionIds = question.options.map((option) => option.id);
      // Capitalization is itself the learning target in some spelling items,
      // so differently cased options must remain distinguishable here.
      const optionTexts = question.options.map((option) => option.text.trim());
      if (optionIds.length < 2 || new Set(optionIds).size !== optionIds.length ||
          optionTexts.some((text) => !text) || new Set(optionTexts).size !== optionTexts.length) {
        report("invalid_options", "Pilihan kosong, kurang, atau duplikat.");
      }
      if (!key?.correctOptionId || !optionIds.includes(key.correctOptionId)) {
        report("invalid_answer_key", "Kunci tidak menunjuk pilihan yang tersedia.");
      }
    }

    const fingerprint = `${question.subjectId}:${question.grade}:${question.prompt.trim().toLowerCase()}`;
    if (seenPrompts.has(fingerprint)) {
      report("duplicate_prompt", "Prompt duplikat pada mapel dan kelas yang sama.");
    }
    seenPrompts.add(fingerprint);
  }
  return issues;
}

export interface ContentReviewCoverage {
  readonly total: number;
  readonly provenanceRecorded: number;
  readonly expertReviewed: number;
  readonly pendingProvenance: number;
  readonly editorChecked: number;
  readonly pendingExpertReview: number;
  readonly approved: number;
  readonly needsRevision: number;
  readonly pendingReview: number;
  readonly invalidAttestations: number;
}

export interface EditorialReviewIssue {
  readonly questionId: string;
  readonly code:
    | "missing_review_record"
    | "editor_checked_missing_source"
    | "editor_check_invalid_date"
    | "approved_missing_source"
    | "review_missing_reviewer"
    | "review_invalid_date";
  readonly detail: string;
}

function hasReviewAttestation(review: EditorialReviewRecord | undefined): boolean {
  return Boolean(
    review?.reviewerId?.trim() &&
    review.reviewedAt &&
    Number.isFinite(Date.parse(review.reviewedAt))
  );
}

/** Editorial governance checks; these validate records without claiming a review is correct. */
export function auditEditorialReviews(entries: readonly BankEntry[]): EditorialReviewIssue[] {
  const issues: EditorialReviewIssue[] = [];
  for (const { question } of entries) {
    const review = question.editorialReview;
    const report = (code: EditorialReviewIssue["code"], detail: string) =>
      issues.push({ questionId: question.id, code, detail });
    if (!review) {
      report("missing_review_record", "Status review editorial belum dicatat.");
      continue;
    }
    if (review.status === "editor_checked") {
      if (!review.sourceReference?.trim()) {
        report("editor_checked_missing_source", "Pemeriksaan editor harus mencantumkan sumber rujukan.");
      }
      if (!review.editorCheckedAt || !Number.isFinite(Date.parse(review.editorCheckedAt))) {
        report("editor_check_invalid_date", "Tanggal pemeriksaan editor harus berupa tanggal yang valid.");
      }
      continue;
    }
    if (review.status === "approved" || review.status === "needs_revision") {
      if (!review.sourceReference?.trim()) {
        report("approved_missing_source", "Review selesai harus mencantumkan sumber rujukan.");
      }
      if (!review.reviewerId?.trim()) {
        report("review_missing_reviewer", "Review selesai harus mencantumkan reviewer manusia.");
      }
      if (!review.reviewedAt || !Number.isFinite(Date.parse(review.reviewedAt))) {
        report("review_invalid_date", "Tanggal review harus berupa tanggal yang valid.");
      }
    }
  }
  return issues;
}

/** Report explicit review states without inventing provenance or reviewers. */
export function getContentReviewCoverage(
  entries: readonly BankEntry[]
): ContentReviewCoverage {
  const reviewed = entries.filter((entry) => hasReviewAttestation(entry.question.editorialReview)).length;
  const provenanceRecorded = entries.filter((entry) => {
    return Boolean(entry.question.editorialReview?.sourceReference?.trim());
  }).length;
  const approved = entries.filter((entry) => entry.question.editorialReview?.status === "approved").length;
  const editorChecked = entries.filter((entry) => entry.question.editorialReview?.status === "editor_checked").length;
  const needsRevision = entries.filter((entry) => entry.question.editorialReview?.status === "needs_revision").length;
  const pendingReview = entries.filter((entry) =>
    !entry.question.editorialReview || entry.question.editorialReview.status === "pending_review"
  ).length;
  const invalidAttestations = auditEditorialReviews(entries).filter((issue) =>
    issue.code !== "missing_review_record"
  ).length;
  return {
    total: entries.length,
    provenanceRecorded,
    expertReviewed: reviewed,
    pendingProvenance: entries.length - provenanceRecorded,
    editorChecked,
    pendingExpertReview: entries.length - reviewed,
    approved,
    needsRevision,
    pendingReview,
    invalidAttestations,
  };
}
