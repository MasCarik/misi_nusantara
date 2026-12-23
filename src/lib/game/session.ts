/**
 * Pembangun sesi dan kebijakan kesulitan.
 *
 * Sesi dibangun secara deterministik dari `seed` yang disuntikkan. Ini
 * disengaja: urutan soal yang dapat direproduksi memungkinkan pengujian,
 * audit, dan pemutaran ulang sesi oleh guru. Tidak ada pemanggilan
 * `Math.random()` di modul ini.
 */

import { MODE_CONFIGS } from "./scoring";
import type {
  DifficultyLevel,
  GameModeId,
  Question,
  SessionConfig,
} from "./types";

/**
 * Pseudo-random generator deterministik (mulberry32).
 *
 * Bukan untuk kriptografi — hanya untuk mengacak urutan soal secara
 * reprodusibel. Jangan pakai untuk token atau kode undangan; lihat catatan
 * pada modul undangan untuk sumber acak yang aman.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mengacak salinan array dengan Fisher-Yates memakai sumber acak tersuntik. */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  return result;
}

/**
 * Memilih soal untuk sebuah sesi.
 *
 * Aturan:
 * - Soal yang tidak sah untuk jenjang kelasnya tidak pernah dipilih.
 * - Tingkat kesulitan "adaptive" memakai riwayat akurasi siswa.
 * - Bila bank soal kurang dari jumlah yang diminta, sesi diperpendek —
 *   bukan mengulang soal, karena mengulang membuat skor menyesatkan.
 */
export function buildSession(
  mode: GameModeId,
  availableQuestions: readonly Question[],
  seed: number,
  options?: {
    readonly grade?: number;
    readonly subjectId?: string;
    readonly objectiveId?: string;
    /** Akurasi terkini siswa (0-1) untuk mode adaptif. */
    readonly recentAccuracy?: number;
    readonly overrides?: Partial<SessionConfig>;
  }
): { config: SessionConfig; questions: Question[] } {
  const baseConfig = MODE_CONFIGS[mode];
  const config: SessionConfig = { ...baseConfig, ...options?.overrides };

  const random = createSeededRandom(seed);

  let pool = availableQuestions.filter((q) => q.options.length > 0);

  if (options?.grade !== undefined) {
    const grade = options.grade;
    pool = pool.filter((q) => q.grade === grade);
  }

  if (options?.subjectId !== undefined) {
    const subjectId = options.subjectId;
    pool = pool.filter((q) => q.subjectId === subjectId);
  }

  if (options?.objectiveId !== undefined) {
    const objectiveId = options.objectiveId;
    pool = pool.filter((q) => q.objectiveId === objectiveId);
  }

  const targetDifficulty = resolveDifficulty(
    config.difficulty,
    options?.recentAccuracy
  );

  // Utamakan soal pada tingkat kesulitan target, tetapi tetap izinkan soal
  // lain sebagai cadangan agar sesi tidak kosong pada bank soal kecil.
  const preferred = pool.filter((q) => q.difficulty === targetDifficulty);
  const rest = pool.filter((q) => q.difficulty !== targetDifficulty);

  const ordered = [...shuffle(preferred, random), ...shuffle(rest, random)];
  const questions = ordered.slice(0, config.questionCount);

  return {
    config: { ...config, questionCount: questions.length },
    questions,
  };
}

/**
 * Menentukan tingkat kesulitan sesi.
 *
 * Untuk mode adaptif: akurasi tinggi menaikkan kesulitan, akurasi rendah
 * menurunkannya. Tujuannya menjaga tantangan tetap berada di zona berkembang
 * — cukup sulit untuk menantang, cukup mudah untuk tidak mematahkan semangat.
 */
export function resolveDifficulty(
  configured: DifficultyLevel | "adaptive",
  recentAccuracy?: number
): DifficultyLevel {
  if (configured !== "adaptive") {
    return configured;
  }

  if (recentAccuracy === undefined) {
    return 2;
  }

  if (recentAccuracy >= 0.9) return 5;
  if (recentAccuracy >= 0.75) return 4;
  if (recentAccuracy >= 0.5) return 3;
  if (recentAccuracy >= 0.3) return 2;
  return 1;
}