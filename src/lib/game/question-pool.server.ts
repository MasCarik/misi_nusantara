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
 * Pilih soal database lebih dulu. Bila kosong, latihan umum memakai bank
 * bawaan; misi ekspedisi hanya boleh memakai soal dari pos yang diminta.
 */
export function selectQuestionPool(
  dbQuestions: readonly Question[],
  filter: { grade?: number; subjectId?: string; expeditionStopId?: string } = {}
): readonly Question[] {
  const isEligibleContext = (question: Question) =>
    filter.expeditionStopId
      ? question.contextRef === `expedition-${filter.expeditionStopId}`
      : !question.contextRef?.startsWith("expedition-");
  const source =
    dbQuestions.length > 0
      ? dbQuestions
      : BUILT_IN_QUESTIONS.filter(isEligibleContext);

  if (filter.expeditionStopId) {
    return source.filter(
      (question) =>
        isEligibleContext(question) &&
        (filter.grade === undefined || question.grade === filter.grade) &&
        (filter.subjectId === undefined || question.subjectId === filter.subjectId)
    );
  }
  if (dbQuestions.length > 0) {
    return dbQuestions.some((question) =>
      question.contextRef?.startsWith("expedition-")
    )
      ? source.filter(isEligibleContext)
      : dbQuestions;
  }

  const bank = source.filter(isEligibleContext);
  const cocokJenjangMapel = bank.filter(
    (question) =>
      (filter.grade === undefined || question.grade === filter.grade) &&
      (filter.subjectId === undefined || question.subjectId === filter.subjectId)
  );
  if (cocokJenjangMapel.length > 0) return cocokJenjangMapel;

  const cocokJenjang = bank.filter(
    (question) => filter.grade === undefined || question.grade === filter.grade
  );
  if (cocokJenjang.length > 0) return cocokJenjang;

  const cocokMapel = bank.filter(
    (question) => filter.subjectId === undefined || question.subjectId === filter.subjectId
  );
  return cocokMapel.length > 0 ? cocokMapel : bank;
}
