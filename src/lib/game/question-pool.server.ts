/** Pemilih soal bawaan; isi resmi bank berada di `bank/catalog.server.ts`. */

import {
  BUILT_IN_EXPLANATIONS,
  BUILT_IN_QUESTIONS,
} from "@/lib/game/bank/catalog.server";
import type { Question } from "@/lib/game/types";

export {
  BUILT_IN_ANSWER_KEYS,
  BUILT_IN_EXPLANATIONS,
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  findCorrectAnswerText,
} from "@/lib/game/bank/catalog.server";

export function findBuiltInQuestion(questionId: string): Question | undefined {
  return BUILT_IN_QUESTIONS.find((question) => question.id === questionId);
}

export function findBuiltInExplanation(questionId: string) {
  return BUILT_IN_EXPLANATIONS[questionId];
}

/**
 * Pilih soal database lebih dulu. Bila kosong, gunakan soal bawaan yang
 * paling sesuai kelas dan mapel; fallback tidak boleh mengembalikan bank kosong.
 */
export function selectQuestionPool(
  dbQuestions: readonly Question[],
  filter: { grade?: number; subjectId?: string } = {}
): readonly Question[] {
  if (dbQuestions.length > 0) return dbQuestions;

  const cocokJenjangMapel = BUILT_IN_QUESTIONS.filter(
    (question) =>
      (filter.grade === undefined || question.grade === filter.grade) &&
      (filter.subjectId === undefined || question.subjectId === filter.subjectId)
  );
  if (cocokJenjangMapel.length > 0) return cocokJenjangMapel;

  const cocokJenjang = BUILT_IN_QUESTIONS.filter(
    (question) => filter.grade === undefined || question.grade === filter.grade
  );
  if (cocokJenjang.length > 0) return cocokJenjang;

  const cocokMapel = BUILT_IN_QUESTIONS.filter(
    (question) => filter.subjectId === undefined || question.subjectId === filter.subjectId
  );
  return cocokMapel.length > 0 ? cocokMapel : BUILT_IN_QUESTIONS;
}
