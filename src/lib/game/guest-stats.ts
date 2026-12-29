import { levelForXp, xpFromSession } from "@/lib/game/level";

/**
 * PROGRES TAMU — DISIMPAN DI PERANGKAT, TANPA AKUN.
 *
 * Inilah yang membuat kemandirian benar-benar berjalan: anak dapat bermain dan
 * melihat kemajuannya TANPA menyerahkan satu pun data pribadi. Tidak ada akun,
 * tidak ada email, tidak ada tahun lahir — sehingga tidak ada kewajiban
 * persetujuan wali yang harus dipenuhi lebih dulu.
 *
 * MENGAPA TIDAK BOLEH MENGANDALKAN SERVER:
 * Tamu tidak punya sesi, jadi server tidak punya tempat menyimpan apa pun
 * untuknya. Seluruh progres harus hidup di perangkat. Konsekuensinya jujur
 * dan harus dikomunikasikan ke anak: progres ini terikat pada SATU perangkat
 * dan SATU peramban, dan hilang bila data peramban dibersihkan.
 *
 * KONSEKUENSI KEAMANAN — DAN MENGAPA INI DAPAT DITERIMA:
 * Progres tamu dapat disunting siapa pun lewat DevTools. Itu tidak masalah,
 * karena tidak ada yang dipertaruhkan: tidak ada peringkat, tidak ada hadiah,
 * tidak ada akses. Yang menyunting XP-nya sendiri hanya menipu diri sendiri.
 * Karena itu modul ini menekankan VALIDASI BENTUK (agar data rusak tidak
 * merusak antarmuka), bukan pencegahan pemalsuan.
 *
 * Bila anak nanti membuat akun, progres ini dipindahkan SEKALI ke server dan
 * sejak itu dihitung server. Pemindahan itu sengaja tidak dipercaya buta:
 * lihat catatan di `guestProgressToXp` tentang batas atas yang wajar.
 */

export const GUEST_STATS_KEY = "misi-nusantara-guest-stats";

export interface GuestStats {
  /** Total XP yang dikumpulkan tamu di perangkat ini. */
  readonly xp: number;
  /** Level, selalu diturunkan dari `xp` — tidak pernah disimpan terpisah. */
  readonly level: number;
  /** Jumlah hari beruntun bermain, dihitung dari tanggal lokal. */
  readonly streakDays: number;
  /** Tanggal terakhir bermain, format YYYY-MM-DD, atau null. */
  readonly lastActiveOn: string | null;
  /** Jumlah misi yang sudah diselesaikan di perangkat ini. */
  readonly missionsCompleted: number;
  /** Jumlah soal yang dijawab benar, untuk menampilkan capaian. */
  readonly correctAnswers: number;
  /** Jumlah soal yang dijawab, untuk menghitung ketepatan. */
  readonly totalAnswers: number;
}

export const EMPTY_GUEST_STATS: GuestStats = {
  xp: 0,
  level: 1,
  streakDays: 0,
  lastActiveOn: null,
  missionsCompleted: 0,
  correctAnswers: 0,
  totalAnswers: 0,
};

/**
 * Batas atas XP yang wajar untuk dipindahkan dari satu perangkat.
 *
 * Sesi terpanjang memberi sekitar 1.000 poin, dan bonus ketepatan menaikkannya
 * ke sekitar 1.200 XP. Batas 50.000 karena itu setara puluhan sesi sempurna —
 * cukup longgar untuk pemain sungguhan, tetapi mencegah satu nilai yang
 * disunting liar (mis. 1e12) langsung melompatkan anak ke Level 100 saat ia
 * membuat akun. Nilai di luar batas dipotong, bukan ditolak, agar anak tidak
 * kehilangan seluruh progresnya karena satu angka rusak.
 */
export const MAX_TRANSFERABLE_GUEST_XP = 50_000;

/** Tanggal lokal dalam format YYYY-MM-DD. */
function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Selisih hari antara dua kunci tanggal lokal. */
function daysBetween(fromKey: string, toKey: string): number | null {
  const from = new Date(`${fromKey}T00:00:00`);
  const to = new Date(`${toKey}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

/** Bilangan bulat tak-negatif yang aman, atau `fallback` bila nilainya rusak. */
function safeCount(value: unknown, fallback = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

/**
 * Memvalidasi bentuk data dari localStorage.
 *
 * Data di perangkat dapat rusak karena versi lama, suntingan tangan, atau
 * peramban yang menolak menulis. Fungsi ini memastikan apa pun yang terbaca
 * tetap berbentuk `GuestStats` yang sah, sehingga antarmuka tidak pernah
 * menerima `undefined` atau `NaN`.
 */
export function parseGuestStats(raw: string | null): GuestStats {
  if (!raw) return EMPTY_GUEST_STATS;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return EMPTY_GUEST_STATS;
  }

  if (typeof value !== "object" || value === null) return EMPTY_GUEST_STATS;
  const record = value as Record<string, unknown>;

  const xp = safeCount(record.xp);
  const rawDate = record.lastActiveOn;
  const lastActiveOn =
    typeof rawDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : null;

  return {
    xp,
    // Level SELALU dihitung ulang dari XP. Menyimpan level secara terpisah
    // memungkinkan keduanya tidak sinkron — misalnya XP 900 tetapi level masih
    // 1 — dan tidak ada cara mempercayai salah satunya.
    level: levelForXp(xp),
    streakDays: safeCount(record.streakDays),
    lastActiveOn,
    missionsCompleted: safeCount(record.missionsCompleted),
    correctAnswers: safeCount(record.correctAnswers),
    totalAnswers: safeCount(record.totalAnswers),
  };
}

export function readGuestStats(): GuestStats {
  if (typeof window === "undefined") return EMPTY_GUEST_STATS;
  try {
    return parseGuestStats(window.localStorage.getItem(GUEST_STATS_KEY));
  } catch {
    // localStorage dapat melempar di mode privat. Tamu tetap bisa bermain;
    // progresnya saja yang tidak bertahan.
    return EMPTY_GUEST_STATS;
  }
}

// ============================================================
// JEMBATAN KE REACT — useSyncExternalStore
// ============================================================
//
// Komponen membaca statistik ini lewat `useSyncExternalStore`, mengikuti pola
// yang sudah dipakai ThemeToggle. Alasannya bukan gaya: membaca localStorage
// di dalam `useEffect` lalu memanggil setState dilarang oleh aturan lint
// `react-hooks/set-state-in-effect`, karena memicu render berantai.
//
// `useSyncExternalStore` menuntut snapshot yang STABIL secara referensi:
// mengembalikan objek baru setiap panggilan akan membuat React menganggap
// state terus berubah tanpa henti. Karena itu hasil parse di-cache dan hanya
// dihitung ulang ketika isi localStorage benar-benar berubah.

const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedStats: GuestStats = EMPTY_GUEST_STATS;

/** Snapshot untuk React. Stabil selama localStorage tidak berubah. */
export function getGuestStatsSnapshot(): GuestStats {
  if (typeof window === "undefined") return EMPTY_GUEST_STATS;
  try {
    const raw = window.localStorage.getItem(GUEST_STATS_KEY);
    if (raw === cachedRaw) return cachedStats;
    cachedRaw = raw;
    cachedStats = parseGuestStats(raw);
    return cachedStats;
  } catch {
    return EMPTY_GUEST_STATS;
  }
}

/** Snapshot di server. Selalu kosong: server tidak punya localStorage. */
export function getGuestStatsServerSnapshot(): GuestStats {
  return EMPTY_GUEST_STATS;
}

export function subscribeToGuestStats(callback: () => void): () => void {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function notifyGuestStatsChanged(): void {
  listeners.forEach((listener) => listener());
}

function writeGuestStats(stats: GuestStats): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Sesi aktif tetap menampilkan hasil meski penulisan ditolak.
  }
}

/**
 * Mencatat satu sesi tamu yang selesai dan mengembalikan statistik baru.
 *
 * Streak mengikuti aturan yang sama dengan `award_session_xp` di basis data,
 * sehingga anak yang mendaftar tidak melihat streak-nya berubah arti:
 * hari yang sama tidak menambah, hari berikutnya menambah satu, dan hari yang
 * terlewat mengulang dari satu.
 */
export function recordGuestSession(input: {
  readonly totalPoints: number;
  readonly accuracy: number;
  readonly correctCount: number;
  readonly answeredCount: number;
  readonly now?: Date;
}): GuestStats {
  const previous = readGuestStats();
  const today = localDateKey(input.now ?? new Date());

  let streakDays: number;
  if (previous.lastActiveOn === null) {
    streakDays = 1;
  } else if (previous.lastActiveOn === today) {
    streakDays = Math.max(1, previous.streakDays);
  } else {
    const gap = daysBetween(previous.lastActiveOn, today);
    streakDays =
      gap === 1 ? previous.streakDays + 1 : 1;
  }

  const xp = previous.xp + xpFromSession(input.totalPoints, input.accuracy);

  const next: GuestStats = {
    xp,
    level: levelForXp(xp),
    streakDays,
    lastActiveOn: today,
    missionsCompleted: previous.missionsCompleted + 1,
    correctAnswers: previous.correctAnswers + safeCount(input.correctCount),
    totalAnswers: previous.totalAnswers + safeCount(input.answeredCount),
  };

  writeGuestStats(next);
  // Beri tahu React bahwa progres berubah, agar level dan total XP di layar
  // ikut memperbarui tanpa perlu memuat ulang halaman.
  notifyGuestStatsChanged();
  return next;
}

/** Ketepatan seumur pemakaian di perangkat ini, 0..1. */
export function guestAccuracy(stats: GuestStats): number {
  if (stats.totalAnswers === 0) return 0;
  return stats.correctAnswers / stats.totalAnswers;
}

/**
 * XP tamu yang boleh dipindahkan ke akun baru.
 *
 * Dipotong pada `MAX_TRANSFERABLE_GUEST_XP` agar nilai yang disunting liar
 * tidak melompatkan anak ke level tinggi begitu ia mendaftar.
 */
export function guestProgressToXp(stats: GuestStats): number {
  return Math.min(safeCount(stats.xp), MAX_TRANSFERABLE_GUEST_XP);
}

export function clearGuestStats(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_STATS_KEY);
    notifyGuestStatsChanged();
  } catch {
    // Tidak ada yang dapat dilakukan; biarkan.
  }
}
