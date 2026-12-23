"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth/session";
import { buildSession } from "@/lib/game/session";
import { scoreSession } from "@/lib/game/scoring";
import { SEED_QUESTIONS } from "@/lib/game/content";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import { getSubjectsForGrade } from "@/lib/curriculum/framework";
import type { GameModeId, Question, SubmittedAnswer } from "@/lib/game/types";

/**
 * Server Actions untuk permainan.
 *
 * PRINSIP KEAMANAN YANG DIPEGANG:
 * - Klien TIDAK PERNAH menerima kunci jawaban. Soal dikirim tanpa kunci.
 * - Skor dihitung di server dari jawaban + kunci yang hanya ada di server.
 * - Klien tidak dapat mengirim skor; yang dikirim hanya pilihan jawaban.
 */

export interface PlayableQuestion {
  readonly id: string;
  readonly type: Question["type"];
  readonly difficulty: Question["difficulty"];
  readonly prompt: string;
  readonly options: readonly { id: string; text: string }[];
  readonly subjectId: string;
  readonly grade: number;
  readonly contextRef?: string;
}

export interface SessionPayload {
  readonly mode: GameModeId;
  readonly questions: readonly PlayableQuestion[];
  readonly immediateFeedback: boolean;
  readonly timeLimitSeconds: number | null;
}

export interface ScorePayload {
  readonly totalPoints: number;
  readonly maxPoints: number;
  readonly correctCount: number;
  readonly accuracy: number;
  readonly xpAwarded: number;
  readonly answers: readonly {
    readonly questionId: string;
    readonly isCorrect: boolean;
    readonly awardedPoints: number;
    readonly feedback: string;
  }[];
}

/** Membuang kunci jawaban sebelum dikirim ke klien. */
function toPlayable(question: Question): PlayableQuestion {
  return {
    id: question.id,
    type: question.type,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options.map((o) => ({ id: o.id, text: o.text })),
    subjectId: question.subjectId,
    grade: question.grade,
    contextRef: question.contextRef,
  };
}

/**
 * Menyiapkan sesi permainan.
 *
 * Untuk pengguna terautentikasi, jenjang kelas diambil dari keanggotaan kelas
 * yang sebenarnya. Untuk tamu, dipakai kelas 7 sebagai contoh agar alur dapat
 * dicoba sebelum onboarding selesai.
 */
export async function startSessionAction(
  mode: GameModeId,
  subjectId?: string
): Promise<SessionPayload> {
  const user = await getAuthUser();
  let grade = 7;

  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("class_memberships")
      .select("class_id, classes(grade_level)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const classRow = data as
      | { classes?: { grade_level?: number } | null }
      | null
      | undefined;
    const memberGrade = classRow?.classes?.grade_level;

    if (typeof memberGrade === "number") {
      grade = memberGrade;
    }
  }

  // Hanya mata pelajaran yang sah untuk jenjang ini yang boleh dipilih.
  const allowed = getSubjectsForGrade(grade).map((s) => s.id);
  const resolvedSubject =
    subjectId && allowed.includes(subjectId as never) ? subjectId : undefined;

  const { config, questions } = buildSession(mode, SEED_QUESTIONS, 20261221, {
    grade,
    subjectId: resolvedSubject,
  });

  return {
    mode: config.mode,
    questions: questions.map(toPlayable),
    immediateFeedback: config.immediateFeedback,
    timeLimitSeconds: config.timeLimitSeconds,
  };
}

/**
 * Menilai sesi yang sudah dikerjakan.
 *
 * Menerima hanya id soal dan pilihan jawaban dari klien — tidak ada skor.
 * Soal divalidasi ulang terhadap bank soal agar klien tidak dapat menilai
 * soal yang tidak pernah ditampilkan.
 */
export async function submitSessionAction(
  mode: GameModeId,
  answers: readonly { questionId: string; response: string; elapsedMs: number }[]
): Promise<ScorePayload> {
  const submitted: SubmittedAnswer[] = answers.map((a) => ({
    questionId: a.questionId,
    response: a.response,
    elapsedMs: Number.isFinite(a.elapsedMs) ? a.elapsedMs : 0,
  }));

  const result = scoreSession(SEED_QUESTIONS, ANSWER_KEYS, submitted, mode);

  return {
    totalPoints: result.totalPoints,
    maxPoints: result.maxPoints,
    correctCount: result.correctCount,
    accuracy: result.accuracy,
    xpAwarded: result.xpAwarded,
    answers: result.answers.map((a) => ({
      questionId: a.questionId,
      isCorrect: a.isCorrect,
      awardedPoints: a.awardedPoints,
      feedback: a.feedback,
    })),
  };
}
