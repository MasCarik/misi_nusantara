/**
 * FORMULA LEVEL — SATU SUMBER KEBENARAN.
 *
 * Formula ini adalah cerminan dari `public.level_for_xp()` di basis data:
 *
 *   level = greatest(1, least(100, 1 + floor(sqrt(xp / 100.0))))
 *
 * MENGAPA HARUS CERMIN YANG PERSIS:
 * Tamu mengumpulkan XP di perangkatnya tanpa akun. Bila ia kemudian membuat
 * akun, XP-nya dipindahkan dan levelnya dihitung ULANG oleh basis data. Bila
 * kedua sisi memakai formula yang berbeda, anak melihat levelnya melompat
 * mundur — misalnya dari Level 5 menjadi Level 2 — tepat pada saat ia baru
 * memutuskan untuk serius. Kepercayaan pada progresnya rusak, dan itu justru
 * menghukum keputusan yang ingin kita dorong.
 *
 * Uji `level.test.ts` memverifikasi kecocokan ini terhadap nilai-nilai yang
 * dihasilkan formula SQL, sehingga perubahan di salah satu sisi akan gagal
 * terdeteksi sebelum sampai ke pengguna.
 */

/** Batas atas level, sama dengan `least(100, ...)` di basis data. */
export const MAX_LEVEL = 100;

/** XP yang dibutuhkan untuk MENCAPAI sebuah level. */
const XP_PER_LEVEL_UNIT = 100;

/**
 * Level untuk sejumlah XP. Selalu ≥ 1 dan ≤ 100.
 *
 * `Math.floor(Math.sqrt(...))` dipakai alih-alih pembulatan lain karena
 * basis data memakai `floor`.
 */
export function levelForXp(totalXp: number): number {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, totalXp) : 0;
  const raw = 1 + Math.floor(Math.sqrt(safeXp / XP_PER_LEVEL_UNIT));
  return Math.min(MAX_LEVEL, Math.max(1, raw));
}

/**
 * XP terendah yang membuat seseorang berada di `level`.
 *
 * Kebalikan dari `levelForXp`: untuk level n, ambangnya 100 × (n−1)².
 */
export function xpForLevel(level: number): number {
  const safeLevel = Math.min(
    MAX_LEVEL,
    Math.max(1, Math.floor(Number.isFinite(level) ? level : 1))
  );
  return XP_PER_LEVEL_UNIT * (safeLevel - 1) ** 2;
}

export interface LevelProgress {
  readonly level: number;
  /** XP yang sudah dikumpulkan DI DALAM level ini. */
  readonly xpInLevel: number;
  /** Total XP yang dibutuhkan untuk naik ke level berikutnya. */
  readonly xpForNextLevel: number;
  /** XP yang masih kurang untuk naik level. */
  readonly xpRemaining: number;
  /** Bagian perjalanan level ini yang sudah ditempuh, 0..100. */
  readonly percent: number;
  /** True bila sudah di level tertinggi; tidak ada level berikutnya. */
  readonly isMaxLevel: boolean;
}

/**
 * Rincian perjalanan pada level saat ini.
 *
 * Lebar tiap level TIDAK tetap: level 1 selebar 100 XP, level 2 selebar 300 XP,
 * level 3 selebar 500 XP, dan seterusnya melebar. Karena itu lebar level
 * dihitung dari selisih dua ambang, bukan dari satu angka tetap.
 *
 * Sebelumnya dasbor memakai `xp % 250` — angka tetap yang tidak berhubungan
 * dengan formula level mana pun. Akibatnya bar progres bisa menampilkan "0 / 250
 * menuju Level 3" tepat setelah anak naik ke Level 3, dan pada XP tertentu
 * bar-nya bahkan bergerak mundur. Fungsi ini menggantikannya.
 */
export function levelProgress(totalXp: number): LevelProgress {
  const safeXp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const level = levelForXp(safeXp);
  const isMaxLevel = level >= MAX_LEVEL;

  if (isMaxLevel) {
    return {
      level,
      xpInLevel: safeXp - xpForLevel(MAX_LEVEL),
      xpForNextLevel: 0,
      xpRemaining: 0,
      percent: 100,
      isMaxLevel: true,
    };
  }

  const floorXp = xpForLevel(level);
  const ceilingXp = xpForLevel(level + 1);
  const span = ceilingXp - floorXp;
  const xpInLevel = safeXp - floorXp;
  // `span` tidak mungkin 0 untuk level < MAX_LEVEL, tetapi pembagian tetap
  // dijaga agar tidak pernah menghasilkan NaN.
  const percent = span > 0 ? Math.round((xpInLevel / span) * 100) : 0;

  return {
    level,
    xpInLevel,
    xpForNextLevel: span,
    xpRemaining: Math.max(0, ceilingXp - safeXp),
    percent: Math.min(100, Math.max(0, percent)),
    isMaxLevel: false,
  };
}

/**
 * XP sesi dari poin dan ketepatan.
 *
 * Cerminan dari rumus di `public.award_session_xp()`:
 *   bonus := round(computed_points * accuracy * 0.2)
 *   total := computed_points + bonus
 *
 * Perhatikan `round`, bukan `floor`: basis data memakai `round`, sehingga
 * memakai `Math.floor` di sini akan membuat XP tamu sedikit lebih rendah
 * daripada XP akun untuk jawaban yang sama.
 */
export function xpFromSession(totalPoints: number, accuracy: number): number {
  const safePoints = Number.isFinite(totalPoints) ? Math.max(0, totalPoints) : 0;
  const safeAccuracy = Number.isFinite(accuracy)
    ? Math.min(1, Math.max(0, accuracy))
    : 0;
  const bonus = Math.round(safePoints * safeAccuracy * 0.2);
  return safePoints + bonus;
}
