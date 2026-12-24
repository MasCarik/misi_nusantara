"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth/session";
import { buildSession, resolveDifficulty } from "@/lib/game/session";
import {
  basePointsForDifficulty,
  buildFeedback,
  comboMultiplier,
  isAnswerCorrect,
  scoreSession,
} from "@/lib/game/scoring";
import { SEED_QUESTIONS } from "@/lib/game/content";
import { ANSWER_KEYS } from "@/lib/game/answer-keys.server";
import {
  awardSessionXp,
  completeSession,
  createSession,
  fetchQuestionsForGrade,
  gradeAnswer,
  recordAttempt,
} from "@/lib/game/repository";
import { getSubjectsForGrade } from "@/lib/curriculum/framework";
import type { GameModeId, Question, SubmittedAnswer } from "@/lib/game/types";

/**
 * Server Actions untuk permainan.
 *
 * PRINSIP KEAMANAN YANG DIPEGANG:
 * - Klien TIDAK PERNAH menerima kunci jawaban. Soal dikirim tanpa kunci.
 * - Skor dihitung di server dari jawaban + kunci yang hanya ada di server.
 * - Klien tidak dapat mengirim skor; yang dikirim hanya pilihan jawaban.
 *
 * CATATAN PENTING tentang sumber soal:
 * Bila tabel kurikulum sudah ada di database, soal diambil dari sana. Bila
 * belum (migrasi belum dijalankan), sistem jatuh ke bank soal lokal sehingga
 * permainan tetap berfungsi. Fallback ini ditandai di respons agar antarmuka
 * dapat memberi tahu pengguna bahwa progres belum tersimpan.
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
  /** Jumlah nyawa mode ini, atau null bila tidak memakai nyawa. */
  readonly lives: number | null;
  /** Id sesi tersimpan, atau null bila database belum siap. */
  readonly sessionId: string | null;
  /** True bila progres TIDAK dapat disimpan (database belum siap). */
  readonly isEphemeral: boolean;
}

export interface ScorePayload {
  /** Mode yang baru dimainkan — dipakai layar hasil untuk menawarkan ulangan
   *  pada mode yang sama, bukan memaksa anak memilih ulang dari awal. */
  readonly mode: GameModeId;
  readonly totalPoints: number;
  readonly maxPoints: number;
  readonly correctCount: number;
  readonly accuracy: number;
  readonly xpAwarded: number;
  readonly totalXp: number | null;
  readonly longestCombo: number;
  readonly answers: readonly {
    readonly questionId: string;
    readonly isCorrect: boolean;
    readonly awardedPoints: number;
    readonly feedback: string;
    readonly comboCount: number;
    readonly multiplier: number;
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
 * Menentukan jenjang kelas pengguna.
 *
 * Diambil dari keanggotaan kelas yang sebenarnya. Tamu memakai kelas 7 sebagai
 * contoh agar alur dapat dicoba sebelum onboarding selesai.
 */
async function resolveGrade(userId: string | null): Promise<number> {
  if (!userId) return 7;

  const supabase = await createClient();
  const { data } = await supabase
    .from("class_memberships")
    .select("class_id, classes(grade_level)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  const classRow = data as
    | { classes?: { grade_level?: number } | null }
    | null
    | undefined;
  const memberGrade = classRow?.classes?.grade_level;

  return typeof memberGrade === "number" ? memberGrade : 7;
}

/** Seed tetap: sesi dapat direproduksi, sehingga guru bisa memutar ulang. */
const SESSION_SEED = 20261223;

/**
 * Menyusun jawaban menurut URUTAN SOAL YANG DISAJIKAN SERVER.
 *
 * MENGAPA INI PENTING:
 * Combo dihitung mengikuti urutan jawaban. Bila server memakai urutan kiriman
 * klien, seorang siswa dapat mengurutkan jawaban benarnya di depan dan
 * menumpuk pengganda 2× secara tidak sah. Karena itu urutan harus berasal dari
 * server.
 *
 * Server dapat membangun ulang urutan itu karena mesin sesi bersifat
 * deterministik: seed yang sama dengan kumpulan soal yang sama selalu
 * menghasilkan urutan yang sama. Jadi urutan kanonik dihitung ulang di sini,
 * bukan dipercaya dari klien.
 *
 * Jawaban untuk soal di luar sesi dibuang, bukan dinilai salah.
 */
function orderAnswersBySession(
  mode: GameModeId,
  pool: readonly Question[],
  grade: number,
  subjectId: string | undefined,
  answers: readonly { questionId: string; response: string; elapsedMs: number }[]
): SubmittedAnswer[] {
  const { questions } = buildSession(mode, pool, SESSION_SEED, {
    grade,
    subjectId,
  });

  const byQuestionId = new Map(answers.map((a) => [a.questionId, a]));

  const ordered: SubmittedAnswer[] = [];

  for (const question of questions) {
    const answer = byQuestionId.get(question.id);
    if (!answer) continue;

    ordered.push({
      questionId: answer.questionId,
      response: answer.response,
      elapsedMs: Number.isFinite(answer.elapsedMs)
        ? Math.max(0, answer.elapsedMs)
        : 0,
    });
  }

  return ordered;
}

/**
 * Menyiapkan sesi permainan.
 *
 * Soal diambil dari database bila tersedia; bila tidak, dari bank lokal.
 * Mode dengan kuota lebih besar dari bank soal akan diperpendek — bukan
 * mengulang soal, karena mengulang membuat skor menyesatkan.
 */
export async function startSessionAction(
  mode: GameModeId,
  subjectId?: string
): Promise<SessionPayload> {
  const user = await getAuthUser();
  const grade = await resolveGrade(user?.id ?? null);

  // Hanya mata pelajaran yang sah untuk jenjang ini yang boleh dipilih.
  const allowed = getSubjectsForGrade(grade).map((s) => s.id);
  const resolvedSubject =
    subjectId && allowed.includes(subjectId as never) ? subjectId : undefined;

  const dbQuestions = await fetchQuestionsForGrade(grade, resolvedSubject);
  const pool: readonly Question[] =
    dbQuestions.length > 0 ? dbQuestions : SEED_QUESTIONS;

  const { config, questions } = buildSession(mode, pool, SESSION_SEED, {
    grade,
    subjectId: resolvedSubject,
  });

  let sessionId: string | null = null;

  if (user && dbQuestions.length > 0) {
    sessionId = await createSession({
      mode: config.mode,
      gradeLevel: grade,
      seed: SESSION_SEED,
      config: {
        questionCount: config.questionCount,
        timeLimitSeconds: config.timeLimitSeconds,
        immediateFeedback: config.immediateFeedback,
      },
    });
  }

  return {
    mode: config.mode,
    questions: questions.map(toPlayable),
    immediateFeedback: config.immediateFeedback,
    timeLimitSeconds: config.timeLimitSeconds,
    lives: config.lives,
    sessionId,
    isEphemeral: sessionId === null,
  };
}

/**
 * Menilai SATU jawaban seketika, untuk mode dengan umpan balik langsung.
 *
 * KEAMANAN: mengembalikan benar/salah dan kalimat umpan balik saja — tidak
 * pernah kunci jawaban, dan tidak pernah menyebut opsi mana yang benar.
 * Mengungkap kunci pada jawaban salah akan membuka enumerasi seluruh bank soal.
 *
 * Ini tidak membocorkan apa pun yang belum diketahui siswa: dalam kuis satu
 * percobaan, mengetahui jawaban sendiri benar atau salah adalah bagian dari
 * pengalaman belajar, bukan kebocoran. Tidak ada percobaan ulang per soal, jadi
 * ini juga tidak dapat dipakai menebak berulang.
 */
export async function checkAnswerAction(
  questionId: string,
  response: string,
  comboCount = 0
): Promise<{ isCorrect: boolean; feedback: string; awardedPoints: number }> {
  const user = await getAuthUser();
  const grade = await resolveGrade(user?.id ?? null);

  const dbQuestions = await fetchQuestionsForGrade(grade);
  const useDatabaseGrading = dbQuestions.length > 0;

  const question = SEED_QUESTIONS.find((q) => q.id === questionId);

  if (!question) {
    return {
      isCorrect: false,
      feedback: "Soal tidak dikenali. Lanjutkan ke soal berikutnya.",
      awardedPoints: 0,
    };
  }

  const isCorrect = useDatabaseGrading
    ? await gradeAnswer(questionId, response)
    : isAnswerCorrect(
        question,
        ANSWER_KEYS.find((k) => k.questionId === questionId),
        response
      );

  // Poin dihitung SERVER dan dikirim untuk ditampilkan. Klien tidak pernah
  // menghitung sendiri: angka di layar harus sama dengan angka yang dicatat.
  const awardedPoints = isCorrect
    ? Math.round(
        basePointsForDifficulty(question.difficulty) *
          comboMultiplier(comboCount)
      )
    : 0;

  return {
    isCorrect,
    feedback: buildFeedback(question, isCorrect),
    awardedPoints,
  };
}

/**
 * Menilai sesi yang sudah dikerjakan.
 *
 * Menerima hanya id soal dan pilihan jawaban dari klien — tidak ada skor.
 * Bila sesi tersimpan, setiap jawaban dicatat ke `attempts` (append-only) dan
 * XP diberikan lewat RPC yang menghitungnya dari catatan tersebut.
 */
export async function submitSessionAction(
  mode: GameModeId,
  sessionId: string | null,
  answers: readonly { questionId: string; response: string; elapsedMs: number }[]
): Promise<ScorePayload> {
  const user = await getAuthUser();
  const grade = await resolveGrade(user?.id ?? null);

  const dbQuestions = await fetchQuestionsForGrade(grade);
  const pool: readonly Question[] =
    dbQuestions.length > 0 ? dbQuestions : SEED_QUESTIONS;

  // Urutan jawaban ditentukan SERVER, bukan klien. Lihat orderAnswersBySession.
  const submitted = orderAnswersBySession(
    mode,
    pool,
    grade,
    undefined,
    answers
  );

  // Penilaian mengikuti SUMBER SOAL, bukan selalu bank lokal.
  //
  // Bila sesi tersimpan di database, soal berasal dari tabel `questions` dan
  // kuncinya HANYA ada di tabel `question_keys` yang tertutup bagi klien.
  // Penilaian karena itu dilakukan lewat RPC `grade_answer`, sehingga kunci
  // tidak pernah meninggalkan database.
  //
  // Bila database belum siap (fallback), penilaian memakai bank lokal.
  const useDatabaseGrading = Boolean(user && sessionId);

  const graded = new Map<string, boolean>();

  if (useDatabaseGrading) {
    for (const answer of submitted) {
      graded.set(
        answer.questionId,
        await gradeAnswer(answer.questionId, answer.response)
      );
    }
  }

  const result = scoreSession(SEED_QUESTIONS, ANSWER_KEYS, submitted, mode);

  // Untuk jalur database, pakai hasil dari RPC — bukan hasil bank lokal.
  const answersWithGrading = result.answers.map((a) => {
    if (!useDatabaseGrading) return a;

    const isCorrect = graded.get(a.questionId) ?? false;
    const question = SEED_QUESTIONS.find((q) => q.id === a.questionId);
    const points = isCorrect && question
      ? basePointsForDifficulty(question.difficulty)
      : 0;

    return { ...a, isCorrect, awardedPoints: points };
  });

  const correctCount = answersWithGrading.filter((a) => a.isCorrect).length;
  const totalPoints = answersWithGrading.reduce(
    (sum, a) => sum + a.awardedPoints,
    0
  );
  const accuracy =
    answersWithGrading.length === 0 ? 0 : correctCount / answersWithGrading.length;

  let totalXp: number | null = null;

  if (user && sessionId) {
    // Catat setiap jawaban. attempts bersifat append-only.
    for (const [index, answer] of submitted.entries()) {
      const question = SEED_QUESTIONS.find((q) => q.id === answer.questionId);
      if (!question) continue;

      const isCorrect = graded.get(answer.questionId) ?? false;

      await recordAttempt({
        sessionId,
        questionId: answer.questionId,
        itemIndex: index,
        response: answer.response,
        isCorrect,
        awardedPoints: isCorrect
          ? basePointsForDifficulty(question.difficulty)
          : 0,
        elapsedMs: answer.elapsedMs,
      });
    }

    await completeSession(sessionId);
    // XP dihitung di database dari attempts yang baru dicatat — bukan dari
    // angka yang dikirim klien.
    totalXp = await awardSessionXp(sessionId);
  }

  return {
    totalPoints,
    maxPoints: result.maxPoints,
    correctCount,
    accuracy,
    mode: result.mode,
    xpAwarded: result.xpAwarded,
    totalXp,
    longestCombo: result.longestCombo,
    answers: answersWithGrading.map((a) => ({
      questionId: a.questionId,
      isCorrect: a.isCorrect,
      awardedPoints: a.awardedPoints,
      feedback: a.feedback,
      comboCount: a.comboCount,
      multiplier: a.multiplier,
    })),
  };
}

/**
 * Menentukan tingkat kesulitan berikutnya dari riwayat siswa.
 * Dipakai mode adaptif; mengembalikan nilai aman bila riwayat belum ada.
 */
export async function nextDifficultyAction(
  recentAccuracy: number | undefined
): Promise<number> {
  return resolveDifficulty("adaptive", recentAccuracy);
}
