import { describe, expect, it } from "vitest";
import {
  MAX_LEVEL,
  levelForXp,
  levelProgress,
  xpForLevel,
  xpFromSession,
} from "@/lib/game/level";

/**
 * Nilai acuan di bawah dihitung dari formula SQL yang sebenarnya:
 *
 *   select greatest(1, least(100, 1 + floor(sqrt(xp / 100.0))))::smallint;
 *
 * Nilai-nilai ini adalah KONTRAK antara sisi klien dan basis data. Bila salah
 * satu sisi berubah, uji ini gagal sebelum anak melihat levelnya mundur.
 */
const SQL_LEVEL_REFERENCE: readonly [xp: number, level: number][] = [
  [0, 1],
  [1, 1],
  [99, 1],
  [100, 2],
  [101, 2],
  [399, 2],
  [400, 3],
  [899, 3],
  [900, 4],
  [1600, 5],
  [2500, 6],
  [4900, 8],
  [8100, 10],
  [992_999, 100],
  [1_000_000, 100],
];

describe("levelForXp cocok dengan formula SQL", () => {
  it.each(SQL_LEVEL_REFERENCE)("xp %i -> level %i", (xp, level) => {
    expect(levelForXp(xp)).toBe(level);
  });

  it("tidak pernah di bawah 1, bahkan untuk XP negatif", () => {
    // XP negatif menandakan data rusak; menampilkan "Level -3" jauh lebih buruk
    // daripada menampilkan Level 1.
    expect(levelForXp(-500)).toBe(1);
    expect(levelForXp(-1)).toBe(1);
  });

  it("tidak pernah melebihi batas atas", () => {
    expect(levelForXp(Number.MAX_SAFE_INTEGER)).toBe(MAX_LEVEL);
  });

  it("memperlakukan XP bukan-angka sebagai 0, bukan NaN", () => {
    // NaN yang bocor ke antarmuka akan tampil sebagai "Level NaN".
    expect(levelForXp(Number.NaN)).toBe(1);
  });

  it("gagal-tertutup: XP rusak tidak memberi hadiah level tinggi", () => {
    // Infinity menandakan data rusak, bukan anak yang benar-benar ber-XP tak
    // terhingga. Menampilkan Level 100 untuk data rusak berarti memberi
    // penghargaan atas kerusakan; Level 1 adalah nilai yang aman. Prinsip yang
    // sama dipakai modul privasi anak di lib/privacy/child-data.ts.
    expect(levelForXp(Number.POSITIVE_INFINITY)).toBe(1);
    expect(levelForXp(Number.NEGATIVE_INFINITY)).toBe(1);
  });
});

describe("level tidak pernah mundur saat XP bertambah", () => {
  it("monoton naik pada rentang lebar", () => {
    let previous = levelForXp(0);
    for (let xp = 0; xp <= 20_000; xp += 7) {
      const current = levelForXp(xp);
      expect(current).toBeGreaterThanOrEqual(previous);
      previous = current;
    }
  });
});

describe("xpForLevel adalah kebalikan dari levelForXp", () => {
  it("XP ambang sebuah level benar-benar menghasilkan level itu", () => {
    for (let level = 1; level <= 40; level += 1) {
      expect(levelForXp(xpForLevel(level))).toBe(level);
    }
  });

  it("satu XP di bawah ambang masih level sebelumnya", () => {
    for (let level = 2; level <= 40; level += 1) {
      expect(levelForXp(xpForLevel(level) - 1)).toBe(level - 1);
    }
  });
});

describe("levelProgress", () => {
  it("menghitung lebar level dari selisih ambang, bukan angka tetap", () => {
    // Level 1 selebar 100 XP (0 -> 100).
    expect(levelProgress(0).xpForNextLevel).toBe(100);
    // Level 2 selebar 300 XP (100 -> 400).
    expect(levelProgress(100).xpForNextLevel).toBe(300);
    // Level 3 selebar 500 XP (400 -> 900).
    expect(levelProgress(400).xpForNextLevel).toBe(500);
  });

  it("menampilkan 0 / lebar level tepat setelah naik level", () => {
    // Inilah cacat `xp % 250`: setelah naik ke Level 3, bar bisa menampilkan
    // angka sisa yang tidak berarti apa-apa.
    const justLeveled = levelProgress(400);
    expect(justLeveled.level).toBe(3);
    expect(justLeveled.xpInLevel).toBe(0);
    expect(justLeveled.percent).toBe(0);
  });

  it("menghitung sisa XP menuju level berikutnya", () => {
    const progress = levelProgress(150);
    expect(progress.level).toBe(2);
    expect(progress.xpInLevel).toBe(50);
    expect(progress.xpForNextLevel).toBe(300);
    expect(progress.xpRemaining).toBe(250);
  });

  it("persentase tidak pernah keluar dari 0..100", () => {
    for (let xp = 0; xp <= 10_000; xp += 13) {
      const { percent } = levelProgress(xp);
      expect(percent).toBeGreaterThanOrEqual(0);
      expect(percent).toBeLessThanOrEqual(100);
      expect(Number.isNaN(percent)).toBe(false);
    }
  });

  it("menandai level tertinggi dan tidak menjanjikan level berikutnya", () => {
    const maxed = levelProgress(1_000_000);
    expect(maxed.level).toBe(MAX_LEVEL);
    expect(maxed.isMaxLevel).toBe(true);
    expect(maxed.percent).toBe(100);
    expect(maxed.xpRemaining).toBe(0);
  });

  it("konsisten dengan levelForXp pada seluruh rentang", () => {
    for (let xp = 0; xp <= 5_000; xp += 11) {
      expect(levelProgress(xp).level).toBe(levelForXp(xp));
    }
  });
});

describe("xpFromSession cocok dengan award_session_xp", () => {
  it("menambahkan bonus ketepatan 20%", () => {
    // 100 poin, semua benar -> bonus 20 -> 120.
    expect(xpFromSession(100, 1)).toBe(120);
  });

  it("tanpa bonus saat tidak ada yang benar", () => {
    expect(xpFromSession(100, 0)).toBe(100);
  });

  it("membulatkan seperti SQL round, bukan memotong seperti floor", () => {
    // 55 poin, ketepatan 0.5 -> bonus 5.5. SQL round -> 6, bukan 5.
    // Memakai floor di sini akan membuat XP tamu lebih rendah daripada akun.
    expect(xpFromSession(55, 0.5)).toBe(61);
  });

  it("menjaga ketepatan di dalam 0..1", () => {
    expect(xpFromSession(100, 5)).toBe(120);
    expect(xpFromSession(100, -1)).toBe(100);
  });

  it("menangani nilai bukan-angka tanpa menghasilkan NaN", () => {
    expect(xpFromSession(Number.NaN, 1)).toBe(0);
    expect(xpFromSession(100, Number.NaN)).toBe(100);
  });
});
