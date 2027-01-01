/**
 * CATATAN REFLEKSI — disimpan di perangkat, tidak pernah dikirim ke server.
 *
 * ============================================================
 * MENGAPA DI PERANGKAT, BUKAN DI SERVER
 * ============================================================
 *
 * Visi produk menuntut anak menyebut hal yang ia pahami dan strategi
 * berpikirnya. Tahap `refleksikan` sudah ada di setiap pos, tetapi selama ini
 * hanya berisi teks bacaan tanpa tempat menulis — jadi tidak ada yang benar-
 * benar "disebut".
 *
 * Teks bebas dari anak adalah DATA PRIBADI ANAK, dan berbeda sifat dari angka
 * XP atau jumlah jawaban benar. Menyimpannya di server berarti menautkan
 * kalimat yang mungkin menyebut nama, sekolah, atau keadaan keluarganya ke
 * sebuah akun, dan itu menyeret fitur ini ke gerbang persetujuan wali yang
 * belum selesai.
 *
 * Di perangkat, fiturnya dapat berjalan hari ini tanpa membuka masalah baru:
 * catatan tetap pada perangkat anak, tidak melewati jaringan, tidak masuk
 * ekspor data, dan dapat ia hapus sendiri kapan saja.
 *
 * KONSEKUENSINYA, dan ini disengaja: catatan TIDAK ikut berpindah bila anak
 * berganti perangkat atau membersihkan peramban. Itu harga yang pantas
 * dibandingkan menyimpan kalimat pribadi anak di server tanpa dasar yang
 * jelas.
 *
 * ============================================================
 * ATURAN YANG TIDAK BOLEH DILANGGAR
 * ============================================================
 *
 * 1. Isi catatan TIDAK BOLEH dikirim ke server, dicatat ke log, atau
 *    disertakan dalam analitik — dalam bentuk apa pun, termasuk cuplikan.
 * 2. Isi catatan TIDAK BOLEH muncul di pesan galat atau laporan.
 * 3. Anak harus selalu dapat menghapus catatannya sendiri.
 */

/**
 * Kunci penyimpanan.
 *
 * Berbeda dari `misi-nusantara-guest-stats`: catatan refleksi bukan statistik
 * permainan, dan mencampurnya ke satu kunci akan membuat pembersihan statistik
 * tamu ikut menghapus tulisan anak.
 */
export const REFLECTION_KEY = "misi-nusantara-reflections";

/**
 * Batas panjang satu catatan.
 *
 * Bukan penilaian atas mutu tulisan, melainkan penjaga kuota: localStorage
 * dibagi seluruh origin, dan satu tempelan panjang dapat membuat PENULISAN LAIN
 * gagal — termasuk statistik tamu. Batas ini jauh lebih panjang daripada
 * refleksi yang wajar ditulis anak.
 */
export const REFLECTION_MAX_LENGTH = 1000;

/** Catatan refleksi per pos. Kunci: id pos. Nilai: teks yang ditulis anak. */
export type ReflectionNotes = Readonly<Record<string, string>>;

const EMPTY_NOTES: ReflectionNotes = Object.freeze({});

/**
 * Memvalidasi bentuk data dari localStorage.
 *
 * Data di perangkat dapat rusak, berasal dari versi lama, atau disunting
 * tangan. Yang tidak dikenali dibuang, bukan dipercaya — teks yang bukan
 * string akan membuat komponen gagal render.
 */
export function parseReflectionNotes(raw: string | null): ReflectionNotes {
  if (!raw) return EMPTY_NOTES;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return EMPTY_NOTES;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return EMPTY_NOTES;
  }

  const notes: Record<string, string> = {};
  for (const [postId, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof postId !== "string" || postId === "") continue;
    if (typeof value !== "string") continue;
    // Catatan kosong diperlakukan sebagai tidak ada. Menyimpannya hanya akan
    // membuat "sudah menulis" bernilai benar untuk tulisan yang hampa.
    const trimmed = value.trim();
    if (trimmed === "") continue;
    notes[postId] = trimmed.slice(0, REFLECTION_MAX_LENGTH);
  }
  return notes;
}

export function readReflectionNotes(): ReflectionNotes {
  if (typeof window === "undefined") return EMPTY_NOTES;
  try {
    return parseReflectionNotes(window.localStorage.getItem(REFLECTION_KEY));
  } catch {
    // localStorage dapat melempar di mode privat. Anak tetap dapat menulis;
    // catatannya saja yang tidak bertahan.
    return EMPTY_NOTES;
  }
}

// ============================================================
// JEMBATAN KE REACT — useSyncExternalStore
// ============================================================
//
// Mengikuti pola `guest-stats.ts`, dan alasannya sama: membaca localStorage di
// dalam `useEffect` lalu memanggil setState dilarang aturan lint
// `react-hooks/set-state-in-effect` karena memicu render berantai.
//
// `useSyncExternalStore` menuntut snapshot yang STABIL secara referensi —
// mengembalikan objek baru setiap panggilan akan membuat React menganggap
// state berubah tanpa henti. Karena itu hasil parse di-cache dan hanya
// dihitung ulang ketika isi localStorage benar-benar berubah.

const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedNotes: ReflectionNotes = EMPTY_NOTES;

/** Snapshot untuk React. Stabil selama localStorage tidak berubah. */
export function getReflectionSnapshot(): ReflectionNotes {
  if (typeof window === "undefined") return EMPTY_NOTES;
  try {
    const raw = window.localStorage.getItem(REFLECTION_KEY);
    if (raw === cachedRaw) return cachedNotes;
    cachedRaw = raw;
    cachedNotes = parseReflectionNotes(raw);
    return cachedNotes;
  } catch {
    return EMPTY_NOTES;
  }
}

/** Snapshot di server. Selalu kosong: server tidak punya localStorage. */
export function getReflectionServerSnapshot(): ReflectionNotes {
  return EMPTY_NOTES;
}

export function subscribeToReflections(callback: () => void): () => void {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function notifyReflectionsChanged(): void {
  listeners.forEach((listener) => listener());
}

function writeReflectionNotes(notes: ReflectionNotes): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(notes);
    window.localStorage.setItem(REFLECTION_KEY, raw);
    // Cache diperbarui langsung supaya snapshot berikutnya tidak perlu membaca
    // ulang, dan supaya nilainya sudah benar sebelum event `storage` menyala.
    cachedRaw = raw;
    cachedNotes = notes;
  } catch {
    // Kuota penuh atau mode privat. Anak tetap melihat tulisannya di layar;
    // yang hilang hanya daya tahannya.
  }
}

/**
 * Menyimpan catatan refleksi satu pos.
 *
 * Teks kosong berarti menghapus, bukan menyimpan string kosong — anak yang
 * menghapus tulisannya berhak benar-benar menghapusnya, bukan menyisakan
 * penanda "pernah menulis".
 *
 * Mengembalikan catatan terbaru supaya pemanggil tidak perlu membaca ulang.
 */
export function saveReflection(postId: string, text: string): ReflectionNotes {
  if (!postId) return readReflectionNotes();
  const trimmed = text.trim().slice(0, REFLECTION_MAX_LENGTH);
  const current = readReflectionNotes();

  const next: Record<string, string> = { ...current };
  if (trimmed === "") delete next[postId];
  else next[postId] = trimmed;

  const frozen = Object.freeze(next);
  writeReflectionNotes(frozen);
  notifyReflectionsChanged();
  return frozen;
}

/**
 * Menghapus catatan refleksi satu pos.
 *
 * Ada sebagai fungsi tersendiri, bukan sekadar `saveReflection(id, "")`, supaya
 * maksud "hapus" dapat dipanggil dengan jelas dari antarmuka.
 */
export function deleteReflection(postId: string): ReflectionNotes {
  return saveReflection(postId, "");
}

/**
 * Menghapus SELURUH catatan refleksi.
 *
 * Tulisan anak adalah miliknya. Ia harus dapat menghapus semuanya sekaligus,
 * tanpa harus membuka satu per satu pos.
 */
export function clearAllReflections(): ReflectionNotes {
  const empty = Object.freeze({});
  writeReflectionNotes(empty);
  notifyReflectionsChanged();
  return empty;
}
