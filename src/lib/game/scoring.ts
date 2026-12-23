/**
 * Penilaian sesi permainan — server-side, deterministik.
 *
 * ATURAN KEAMANAN YANG DIPEGANG MODUL INI:
 * 1. Skor dihitung dari jawaban + kunci, bukan dari apa pun yang dikirim klien.
 * 2. Umpan balik tidak pernah memuat kunci jawaban, bahkan saat salah —
 *    mengirim kunci pada jawaban salah membuka enumerasi seluruh bank soal.
 * 3. XP dihitung dari penguasaan (jawaban benar), bukan dari waktu layar.
 */

import { matchesAcceptedAnswer, normalizeAnswer } from "./answers";
import type {
  AnswerKey,
  DifficultyLevel,
  GameModeId,
  Question,
  ScoredAnswer,
  SessionConfig,
  SessionResult,
  SubmittedAnswer,
} from "./types";

// Re-ekspor agar pemanggil lama tetap bekerja tanpa impor kedua.
export { matchesAcceptedAnswer, normalizeAnswer };

// ============================================================
// KONFIGURASI MODE — satu mesin, empat konfigurasi
// ============================================================

export const MODE_CONFIGS: Record<GameModeId, SessionConfig> = {
  quick_mission: {
    mode: "quick_mission",
    questionCount: 5,
    difficulty: 2,
    timeLimitSeconds: null,
    immediateFeedback: true,
  },
  random_practice: {
    mode: "random_practice",
    questionCount: 10,
    difficulty: "adaptive",
    timeLimitSeconds: null,
    immediateFeedback: true,
  },
  academy_exam: {
    mode: "academy_exam",
    questionCount: 20,
    difficulty: 3,
    timeLimitSeconds: 120,
    immediateFeedback: false,
  },
  duel_arena: {
    mode: "duel_arena",
    questionCount: 10,
    difficulty: 3,
    timeLimitSeconds: 30,
    immediateFeedback: false,
  },
};

// ============================================================
// PENILAIAN JAWABAN
// ============================================================

export function isAnswerCorrect(
  question: Question,
  answerKey: AnswerKey | undefined,
  response: string
): boolean {
  if (!answerKey) {
    return false;
  }

  if (question.type === "short_answer") {
    const accepted = answerKey.acceptedAnswers ?? [];
    return matchesAcceptedAnswer(response, accepted);
  }

  return answerKey.correctOptionId !== null &&
    response === answerKey.correctOptionId;
}

// ============================================================
// POIN & UMPAN BALIK
// ============================================================

/**
 * Poin dasar menurut tingkat kesulitan. Soal sulit bernilai lebih besar, tetapi
 * tidak berlipat — agar anak tidak terpaksa selalu memilih soal tersulit.
 */
export function basePointsForDifficulty(difficulty: DifficultyLevel): number {
  return 10 + (difficulty - 1) * 5;
}

/**
 * Umpan balik informatif tanpa membocorkan kunci.
 *
 * Untuk jawaban salah, umpan balik menyebut bahwa ada jawaban lain yang benar
 * dan mendorong mencoba lagi — bukan mengungkap jawabannya.
 */
export function buildFeedback(
  question: Question,
  isCorrect: boolean
): string {
  if (isCorrect) {
    return "Tepat sekali! Pertahankan ya.";
  }

  switch (question.type) {
    case "multiple_choice":
      return "Belum tepat. Baca lagi dengan cermat, lalu coba soal berikutnya.";
    case "true_false":
      return "Belum tepat. Pikirkan apakah pernyataan itu selalu berlaku.";
    case "short_answer":
      return "Belum tepat. Periksa ejaan dan gunakan istilah yang tepat.";
    default:
      return "Belum tepat. Terus semangat!";
  }
}

// ============================================================
// PENILAIAN
// ============================================================

/**
 * Menilai satu sesi penuh.
 *
 * Menerima jawaban siswa dan kunci jawaban yang hanya ada di server. Fungsi ini
 * murni: masukan yang sama selalu menghasilkan keluaran yang sama.
 */
export function scoreSession(
  questions: readonly Question[],
  answerKeys: readonly AnswerKey[],
  submitted: readonly SubmittedAnswer[],
  mode: GameModeId
): SessionResult {
  const keyById = new Map(answerKeys.map((k) => [k.questionId, k]));
  const questionById = new Map(questions.map((q) => [q.id, q]));

  const answers: ScoredAnswer[] = [];
  let totalPoints = 0;
  let maxPoints = 0;
  let correctCount = 0;

  for (const submission of submitted) {
    const question = questionById.get(submission.questionId);

    // Jawaban untuk soal yang tidak ada dalam sesi diabaikan sepenuhnya —
    // bukan dinilai salah, karena itu bisa dipakai memancing informasi.
    if (!question) {
      continue;
    }

    const answerKey = keyById.get(submission.questionId);
    const isCorrect = isAnswerCorrect(
      question,
      answerKey,
      submission.response
    );
    const basePoints = basePointsForDifficulty(question.difficulty);

    maxPoints += basePoints;

    if (isCorrect) {
      correctCount += 1;
      totalPoints += basePoints;
    }

    answers.push({
      questionId: submission.questionId,
      isCorrect,
      awardedPoints: isCorrect ? basePoints : 0,
      elapsedMs: Math.max(0, submission.elapsedMs),
      feedback: buildFeedback(question, isCorrect),
    });
  }

  const accuracy = answers.length === 0 ? 0 : correctCount / answers.length;

  return {
    mode,
    answers,
    totalPoints,
    maxPoints,
    correctCount,
    accuracy,
    xpAwarded: calculateXp(totalPoints, accuracy),
  };
}

/**
 * XP dihitung dari penguasaan, bukan dari waktu bermain.
 *
 * Ada bonus akurasi agar anak yang menjawab sedikit tapi tepat tidak kalah
 * dari yang menjawab banyak tapi menebak. Tidak ada bonus kecepatan: mengejar
 * kecepatan pada anak mendorong menebak, bukan berpikir.
 */
export function calculateXp(
  totalPoints: number,
  accuracy: number
): number {
  const accuracyBonus = Math.round(totalPoints * accuracy * 0.2);
  return totalPoints + accuracyBonus;
}
