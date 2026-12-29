import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  EMPTY_GUEST_STATS,
  GUEST_STATS_KEY,
  MAX_TRANSFERABLE_GUEST_XP,
  clearGuestStats,
  guestAccuracy,
  guestProgressToXp,
  parseGuestStats,
  readGuestStats,
  recordGuestSession,
} from "@/lib/game/guest-stats";
import { levelForXp } from "@/lib/game/level";

/** localStorage tiruan yang cukup untuk modul ini. */
function installLocalStorage() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
  vi.stubGlobal("window", { localStorage });
  return store;
}

beforeEach(() => {
  installLocalStorage();
});

describe("parseGuestStats menahan data rusak", () => {
  it("mengembalikan statistik kosong untuk nilai null", () => {
    expect(parseGuestStats(null)).toEqual(EMPTY_GUEST_STATS);
  });

  it("mengembalikan statistik kosong untuk JSON yang tidak sah", () => {
    expect(parseGuestStats("{bukan json")).toEqual(EMPTY_GUEST_STATS);
    expect(parseGuestStats("[]")).toEqual(EMPTY_GUEST_STATS);
    expect(parseGuestStats("\"teks\"")).toEqual(EMPTY_GUEST_STATS);
  });

  it("menghitung ulang level dari XP, tidak mempercayai level tersimpan", () => {
    // Data dengan XP 900 tetapi level tertulis 1 harus menghasilkan Level 4.
    // Mempercayai level tersimpan akan menampilkan kemajuan yang salah.
    const stats = parseGuestStats(
      JSON.stringify({ xp: 900, level: 1, streakDays: 3 })
    );
    expect(stats.level).toBe(4);
    expect(stats.level).toBe(levelForXp(900));
  });

  it("membuang nilai negatif dan bukan-angka", () => {
    const stats = parseGuestStats(
      JSON.stringify({
        xp: -500,
        streakDays: "tiga",
        missionsCompleted: Number.NaN,
        correctAnswers: null,
        totalAnswers: 2.7,
      })
    );
    expect(stats.xp).toBe(0);
    expect(stats.streakDays).toBe(0);
    expect(stats.missionsCompleted).toBe(0);
    expect(stats.correctAnswers).toBe(0);
    expect(stats.totalAnswers).toBe(2);
  });

  it("menolak tanggal yang bentuknya tidak sah", () => {
    expect(
      parseGuestStats(JSON.stringify({ xp: 0, lastActiveOn: "kemarin" }))
        .lastActiveOn
    ).toBeNull();
    expect(
      parseGuestStats(JSON.stringify({ xp: 0, lastActiveOn: "2025-1-1" }))
        .lastActiveOn
    ).toBeNull();
    expect(
      parseGuestStats(JSON.stringify({ xp: 0, lastActiveOn: "2025-12-29" }))
        .lastActiveOn
    ).toBe("2025-12-29");
  });

  it("tidak pernah menghasilkan NaN pada ketepatan", () => {
    const stats = parseGuestStats(JSON.stringify({ totalAnswers: 0 }));
    expect(Number.isNaN(guestAccuracy(stats))).toBe(false);
    expect(guestAccuracy(stats)).toBe(0);
  });
});

describe("recordGuestSession mencatat progres", () => {
  it("menambahkan XP dan menaikkan level", () => {
    // 100 poin semua benar -> 120 XP -> Level 2.
    const stats = recordGuestSession({
      totalPoints: 100,
      accuracy: 1,
      correctCount: 5,
      answeredCount: 5,
      now: new Date(2025, 11, 29),
    });
    expect(stats.xp).toBe(120);
    expect(stats.level).toBe(2);
    expect(stats.missionsCompleted).toBe(1);
    expect(stats.correctAnswers).toBe(5);
    expect(stats.totalAnswers).toBe(5);
    expect(stats.lastActiveOn).toBe("2025-12-29");
  });

  it("menjumlahkan beberapa sesi berturut-turut", () => {
    const day = new Date(2025, 11, 29);
    recordGuestSession({
      totalPoints: 50,
      accuracy: 1,
      correctCount: 3,
      answeredCount: 3,
      now: day,
    });
    const stats = recordGuestSession({
      totalPoints: 50,
      accuracy: 1,
      correctCount: 3,
      answeredCount: 3,
      now: day,
    });
    expect(stats.xp).toBe(120);
    expect(stats.missionsCompleted).toBe(2);
    expect(stats.correctAnswers).toBe(6);
  });

  it("memulai streak pada hari pertama", () => {
    const stats = recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2025, 11, 29),
    });
    expect(stats.streakDays).toBe(1);
  });

  it("tidak menambah streak untuk hari yang sama", () => {
    const day = new Date(2025, 11, 29);
    recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: day,
    });
    const stats = recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: day,
    });
    expect(stats.streakDays).toBe(1);
  });

  it("menambah streak saat bermain pada hari berikutnya", () => {
    recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2025, 11, 29),
    });
    const stats = recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2025, 11, 30),
    });
    expect(stats.streakDays).toBe(2);
  });

  it("mengulang streak dari satu setelah hari terlewat", () => {
    recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2025, 11, 29),
    });
    const stats = recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2026, 0, 5),
    });
    expect(stats.streakDays).toBe(1);
  });

  it("mengulang streak dari satu bila tanggal tersimpan rusak", () => {
    // Tanggal rusak tidak boleh membuat streak terus bertambah tanpa dasar.
    window.localStorage.setItem(
      GUEST_STATS_KEY,
      JSON.stringify({ xp: 500, streakDays: 40, lastActiveOn: "2025-13-45" })
    );
    const stats = recordGuestSession({
      totalPoints: 10,
      accuracy: 1,
      correctCount: 1,
      answeredCount: 1,
      now: new Date(2025, 11, 29),
    });
    expect(stats.streakDays).toBe(1);
    // 10 poin, semua benar -> bonus 2 -> 12 XP, di atas 500 yang sudah ada.
    expect(stats.xp).toBe(512);
  });

  it("tetap mencatat meski penyimpanan ditolak peramban", () => {
    // Mode privat dapat membuat setItem melempar. Anak harus tetap melihat
    // hasilnya untuk sesi ini.
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
        removeItem: () => {},
      },
    });
    const stats = recordGuestSession({
      totalPoints: 100,
      accuracy: 1,
      correctCount: 5,
      answeredCount: 5,
      now: new Date(2025, 11, 29),
    });
    expect(stats.xp).toBe(120);
  });
});

describe("pemindahan progres tamu ke akun", () => {
  it("memotong XP pada batas yang wajar", () => {
    // Nilai yang disunting liar tidak boleh melompatkan anak ke Level 100
    // begitu ia mendaftar.
    expect(guestProgressToXp({ ...EMPTY_GUEST_STATS, xp: 1e12 })).toBe(
      MAX_TRANSFERABLE_GUEST_XP
    );
    expect(levelForXp(MAX_TRANSFERABLE_GUEST_XP)).toBeLessThan(100);
  });

  it("meneruskan XP wajar apa adanya", () => {
    expect(guestProgressToXp({ ...EMPTY_GUEST_STATS, xp: 1_234 })).toBe(1_234);
  });

  it("memperlakukan XP rusak sebagai nol", () => {
    expect(guestProgressToXp({ ...EMPTY_GUEST_STATS, xp: Number.NaN })).toBe(0);
    expect(guestProgressToXp({ ...EMPTY_GUEST_STATS, xp: -50 })).toBe(0);
  });
});

describe("readGuestStats dan clearGuestStats", () => {
  it("membaca kembali apa yang sudah ditulis", () => {
    recordGuestSession({
      totalPoints: 40,
      accuracy: 0.5,
      correctCount: 2,
      answeredCount: 4,
      now: new Date(2025, 11, 29),
    });
    const readBack = readGuestStats();
    expect(readBack.xp).toBe(44);
    expect(readBack.level).toBe(1);
    expect(readBack.missionsCompleted).toBe(1);
  });

  it("menghapus seluruh progres tamu", () => {
    recordGuestSession({
      totalPoints: 40,
      accuracy: 1,
      correctCount: 4,
      answeredCount: 4,
      now: new Date(2025, 11, 29),
    });
    clearGuestStats();
    expect(readGuestStats()).toEqual(EMPTY_GUEST_STATS);
  });

  it("menghitung ketepatan seumur pemakaian", () => {
    const stats = recordGuestSession({
      totalPoints: 40,
      accuracy: 0.5,
      correctCount: 2,
      answeredCount: 4,
      now: new Date(2025, 11, 29),
    });
    expect(guestAccuracy(stats)).toBe(0.5);
  });
});
