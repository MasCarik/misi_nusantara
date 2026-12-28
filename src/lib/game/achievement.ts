/**
 * LAPORAN CAPAIAN PEMBELAJARAN.
 *
 * Inilah alasan bank soal dibangun. Kumpulan soal yang banyak tidak dengan
 * sendirinya dapat menilai capaian; yang membuatnya berguna adalah kemampuan
 * menjawab pertanyaan: "anak ini sudah menguasai apa, dan belum menguasai apa?"
 *
 * MENGAPA TIDAK CUKUP SATU NILAI AKHIR:
 * Nilai "75" tidak memberi tahu apa pun yang dapat ditindaklanjuti. Ia tidak
 * membedakan anak yang kuat di bilangan tetapi lemah di pecahan dari anak yang
 * sebaliknya — padahal keduanya memerlukan bantuan yang sama sekali berbeda.
 * Karena itu laporan ini disusun PER TUJUAN PEMBELAJARAN, bukan per mata
 * pelajaran.
 *
 * MENGAPA PERLU TINGKAT KESULITAN:
 * Menguasai tingkat mudah berbeda dari menguasai tingkat sulit. Anak yang
 * benar semua pada soal mudah belum tentu siap naik; ia perlu diberi soal yang
 * lebih menantang untuk diketahui batas kemampuannya. Karena itu laporan
 * mencatat tingkat tertinggi yang sudah dikuasai.
 */

import type { DifficultyLevel } from "@/lib/game/types";

/** Satu jawaban yang sudah dinilai, dalam bentuk yang dibutuhkan laporan. */
export interface AchievementAttempt {
  readonly objectiveId: string;
  readonly difficulty: DifficultyLevel;
  readonly isCorrect: boolean;
}

/** Capaian pada satu tujuan pembelajaran. */
export interface ObjectiveAchievement {
  readonly objectiveId: string;
  readonly total: number;
  readonly correct: number;
  /** Bagian benar, 0..1. */
  readonly accuracy: number;
  /**
   * Tingkat kesulitan tertinggi yang dikuasai.
   *
   * "Dikuasai" berarti seluruh soal pada tingkat itu dijawab benar, dan
   * setidaknya ada dua soal pada tingkat itu — satu soal benar bisa saja
   * kebetulan.
   */
  readonly highestMastered: DifficultyLevel | null;
  /**
   * Tingkat kesulitan yang paling perlu dilatih.
   *
   * Diisi bila ada tingkat dengan ketepatan di bawah ambang penguasaan, dan
   * dipilih yang paling rendah — karena memperbaiki dasar lebih dahulu lebih
   * berguna daripada melompat ke soal sulit.
   */
  readonly needsPractice: DifficultyLevel | null;
  /**
   * Apakah jumlah soalnya cukup untuk menyimpulkan.
   *
   * Dengan dua soal, ketepatan 100% dan 50% sulit dibedakan dari kebetulan.
   * Kesimpulan yang tidak didukung cukup bukti lebih berbahaya daripada tidak
   * ada kesimpulan sama sekali, karena ia terlihat meyakinkan.
   */
  readonly sufficientEvidence: boolean;
}

/** Ambang penguasaan: sebuah tingkat dianggap dikuasai bila mencapai ini. */
const MASTERY_THRESHOLD = 0.75;

/** Jumlah soal minimal sebelum kesimpulan dianggap cukup bukti. */
const MIN_EVIDENCE = 4;

/**
 * Menyusun laporan capaian per tujuan pembelajaran.
 *
 * Hanya tujuan yang benar-benar dikerjakan anak yang muncul dalam laporan.
 * Tujuan yang belum dikerjakan bukan "belum dikuasai" — ia belum diukur, dan
 * menyamakan keduanya akan menyesatkan.
 */
export function buildAchievementReport(
  attempts: readonly AchievementAttempt[]
): readonly ObjectiveAchievement[] {
  const byObjective = new Map<string, AchievementAttempt[]>();

  for (const attempt of attempts) {
    const list = byObjective.get(attempt.objectiveId) ?? [];
    list.push(attempt);
    byObjective.set(attempt.objectiveId, list);
  }

  const report: ObjectiveAchievement[] = [];

  for (const [objectiveId, list] of byObjective) {
    const correct = list.filter((a) => a.isCorrect).length;
    const accuracy = list.length > 0 ? correct / list.length : 0;

    // Capaian dihitung per tingkat, bukan hanya keseluruhan.
    const byDifficulty = new Map<DifficultyLevel, AchievementAttempt[]>();
    for (const attempt of list) {
      const bucket = byDifficulty.get(attempt.difficulty) ?? [];
      bucket.push(attempt);
      byDifficulty.set(attempt.difficulty, bucket);
    }

    let highestMastered: DifficultyLevel | null = null;
    let needsPractice: DifficultyLevel | null = null;

    for (const difficulty of [1, 2, 3, 4, 5] as const) {
      const bucket = byDifficulty.get(difficulty);
      if (!bucket || bucket.length === 0) continue;

      const levelAccuracy =
        bucket.filter((a) => a.isCorrect).length / bucket.length;

      // Butuh setidaknya dua soal agar "dikuasai" tidak berdiri di atas satu
      // jawaban yang mungkin kebetulan.
      if (levelAccuracy >= MASTERY_THRESHOLD && bucket.length >= 2) {
        highestMastered = difficulty;
      } else if (levelAccuracy < MASTERY_THRESHOLD && needsPractice === null) {
        // Dipilih yang paling rendah: memperbaiki dasar lebih dahulu.
        needsPractice = difficulty;
      }
    }

    report.push({
      objectiveId,
      total: list.length,
      correct,
      accuracy,
      highestMastered,
      needsPractice,
      sufficientEvidence: list.length >= MIN_EVIDENCE,
    });
  }

  // Diurutkan dari yang paling perlu perhatian, supaya laporan langsung
  // menunjukkan di mana bantuan dibutuhkan.
  return [...report].sort((a, b) => a.accuracy - b.accuracy);
}

/** Ringkasan seluruh capaian, untuk ditampilkan sebagai satu baris. */
export interface AchievementSummary {
  readonly totalAttempts: number;
  readonly totalCorrect: number;
  readonly accuracy: number;
  readonly objectivesAttempted: number;
  readonly objectivesMastered: number;
}

/**
 * Ringkasan capaian.
 *
 * Sebuah tujuan disebut "dikuasai" bila seluruh tingkat yang dikerjakan
 * mencapai ambang penguasaan DAN buktinya cukup. Syarat bukti yang cukup
 * diberlakukan di sini juga, agar ringkasan tidak mengklaim penguasaan
 * berdasarkan dua soal.
 */
export function summarizeAchievement(
  report: readonly ObjectiveAchievement[]
): AchievementSummary {
  const totalAttempts = report.reduce((sum, r) => sum + r.total, 0);
  const totalCorrect = report.reduce((sum, r) => sum + r.correct, 0);

  // Hanya tujuan dengan bukti cukup yang boleh disebut "dikuasai".
  const mastered = report.filter(
    (r) => r.sufficientEvidence && r.needsPractice === null && r.highestMastered !== null
  ).length;

  return {
    totalAttempts,
    totalCorrect,
    accuracy: totalAttempts > 0 ? totalCorrect / totalAttempts : 0,
    objectivesAttempted: report.length,
    objectivesMastered: mastered,
  };
}
