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
import { objectivePhrase } from "./objectives";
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
    // Tanpa nyawa: misi pemanasan tidak boleh menghukum.
    lives: null,
  },
  random_practice: {
    mode: "random_practice",
    questionCount: 10,
    difficulty: "adaptive",
    timeLimitSeconds: null,
    immediateFeedback: true,
    // Tanpa nyawa: latihan adalah tempat aman untuk salah.
    lives: null,
  },
  academy_exam: {
    mode: "academy_exam",
    questionCount: 20,
    difficulty: 3,
    timeLimitSeconds: 120,
    immediateFeedback: false,
    // 3 nyawa: ujian punya taruhan, tapi masih memberi ruang tiga kesalahan.
    lives: 3,
  },
  duel_arena: {
    mode: "duel_arena",
    questionCount: 10,
    difficulty: 3,
    timeLimitSeconds: 30,
    immediateFeedback: false,
    // 3 nyawa: sama seperti ujian, dengan tekanan waktu sebagai taruhan tambahan.
    lives: 3,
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

/** Menilai teks opsi, aman terhadap ID atau urutan opsi yang berubah. */
export function isAnswerTextCorrect(
  question: Question,
  answerKey: AnswerKey | undefined,
  responseText: string
): boolean {
  if (question.type === "short_answer") {
    return isAnswerCorrect(question, answerKey, responseText);
  }

  if (!answerKey?.correctOptionId) return false;
  const correctText = question.options.find(
    (option) => option.id === answerKey.correctOptionId
  )?.text;
  return correctText !== undefined && responseText === correctText;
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

// ============================================================
// COMBO — RANTAI JAWABAN BENAR
// ============================================================
//
// MENGAPA COMBO:
// Sebelum ini, setiap soal berdiri sendiri: menjawab benar soal ke-5 terasa
// persis sama dengan soal ke-1. Tidak ada tekstur, tidak ada ketegangan, dan
// tidak ada alasan untuk berkonsentrasi lebih keras. Combo memberi loop
// permainan naik-turun pertamanya: rantai yang tumbuh terasa layak dijaga,
// dan rantai yang putus terasa sebagai kehilangan.
//
// SELARAS DENGAN NILAI PRODUK:
// Combo menghargai KETEPATAN BERUNTUN, bukan kecepatan. Ini konsisten dengan
// keputusan lama di modul ini: "tidak ada bonus kecepatan, karena mengejar
// kecepatan pada anak mendorong menebak, bukan berpikir." Combo justru
// mendorong kebalikannya — berhenti, berpikir, pastikan benar.
//
// Dibatasi 2× dengan sengaja. Pengganda tanpa batas membuat satu kesalahan
// menghapus terlalu banyak kerja, dan itu menghukum anak yang sedang belajar —
// persis yang tidak boleh terjadi pada produk edukasi.

/** Pengganda menurut panjang rantai (termasuk jawaban benar saat ini). */
export function comboMultiplier(comboCount: number): number {
  if (comboCount >= 5) return 2;
  if (comboCount >= 3) return 1.5;
  if (comboCount >= 2) return 1.25;
  return 1;
}

/** Label singkat untuk antarmuka, mis. "1,5×". Memakai koma sesuai kaidah Indonesia. */
export function formatMultiplier(multiplier: number): string {
  return `${multiplier.toString().replace(".", ",")}×`;
}

/**
 * Ambang rantai berikutnya, untuk memberi anak sasaran yang jelas.
 * Mengembalikan null bila pengganda sudah mencapai batas.
 */
export function nextComboThreshold(comboCount: number): number | null {
  if (comboCount < 2) return 2;
  if (comboCount < 3) return 3;
  if (comboCount < 5) return 5;
  return null;
}

/**
 * Umpan balik yang mengajarkan sesuatu, tanpa membocorkan kunci.
 *
 * MENGAPA DIUBAH:
 * Sebelumnya jawaban salah selalu dijawab "Belum tepat. Baca lagi dengan
 * cermat." Kalimat itu berlaku untuk soal apa pun, artinya tidak mengatakan
 * apa-apa. Kesalahan adalah momen paling berharga untuk belajar, dan di situ
 * aplikasi ini justru diam.
 *
 * Sekarang umpan balik menyebut KONSEP yang sedang diuji, diambil dari tujuan
 * pembelajaran soal tersebut. Anak jadi tahu apa yang seharusnya dipahami,
 * bukan sekadar bahwa ia salah.
 *
 * ATURAN YANG DIPEGANG:
 * Jawaban benar TIDAK PERNAH diungkap. Bila diungkap, anak dapat memulai misi
 * baru, menemui soal yang sama, lalu langsung tahu jawabannya — bank soal bisa
 * dienumerasi. Karena itu yang diberikan adalah konsepnya, bukan jawabannya.
 */
export function buildFeedback(
  question: Question,
  isCorrect: boolean
): string {
  const concept = objectivePhrase(question.objectiveId);

  if (isCorrect) {
    return concept
      ? `Tepat sekali! Kamu sudah bisa ${concept}.`
      : "Tepat sekali! Pertahankan ya.";
  }

  // Nada sengaja tidak menyalahkan: yang belum berhasil adalah percobaan ini,
  // bukan anaknya. Setelah itu barulah konsepnya disebut.
  if (concept) {
    switch (question.type) {
      case "short_answer":
        return `Belum tepat. Soal ini menguji apakah kamu bisa ${concept}. Periksa ejaan dan istilah yang kamu pakai.`;
      case "true_false":
        return `Belum tepat. Soal ini menguji apakah kamu bisa ${concept}. Pikirkan apakah pernyataan itu selalu berlaku.`;
      default:
        return `Belum tepat. Soal ini menguji apakah kamu bisa ${concept}. Baca lagi pilihannya dengan cermat.`;
    }
  }

  // Tujuan tidak dikenal — jatuh ke nasihat umum, bukan kalimat kosong.
  switch (question.type) {
    case "multiple_choice":
      return "Belum tepat. Baca lagi pilihannya dengan cermat, lalu lanjut ke soal berikutnya.";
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
 *
 * PENTING — URUTAN ITU BERMAKNA:
 * Combo dihitung mengikuti urutan `submitted`. Karena urutan memengaruhi
 * pengganda, pemanggil TIDAK BOLEH memakai urutan mentah dari klien: klien
 * dapat mengurutkan jawaban benarnya di depan untuk memperbesar combo.
 * Pemanggil harus menyusun ulang jawaban menurut urutan soal yang disajikan
 * (server-side), baru memanggil fungsi ini.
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
  let comboCount = 0;
  let longestCombo = 0;
  let scoredIndex = 0;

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

    // Combo hanya tumbuh dari jawaban benar, dan putus seketika saat salah.
    // Rantai yang putus harus terasa sebagai kehilangan — itulah ketegangannya.
    comboCount = isCorrect ? comboCount + 1 : 0;
    longestCombo = Math.max(longestCombo, comboCount);

    const multiplier = isCorrect ? comboMultiplier(comboCount) : 1;
    const awardedPoints = isCorrect
      ? Math.round(basePoints * multiplier)
      : 0;

    // Maksimum teoretis = seluruh soal dijawab benar beruntun, sehingga
    // pengganda ikut terhitung. Tanpa ini, total poin pemain bisa melampaui
    // "maks" dan bilah kemajuan akan melewati 100%.
    maxPoints += Math.round(
      basePoints * comboMultiplier(scoredIndex + 1)
    );

    scoredIndex += 1;

    if (isCorrect) {
      correctCount += 1;
      totalPoints += awardedPoints;
    }

    answers.push({
      questionId: submission.questionId,
      isCorrect,
      awardedPoints,
      elapsedMs: Math.max(0, submission.elapsedMs),
      feedback: buildFeedback(question, isCorrect),
      comboCount,
      multiplier,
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
    longestCombo,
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
