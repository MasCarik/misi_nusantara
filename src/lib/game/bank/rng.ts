/**
 * PEMBANGKIT ANGKA ACAK DETERMINISTIK.
 *
 * MENGAPA TIDAK MEMAKAI Math.random():
 * Mesin permainan ini dideklarasikan murni dan deterministik (lihat types.ts).
 * Bank soal yang dirakit dengan Math.random() akan BERUBAH setiap kali dibangun
 * — id soal bergeser, kunci jawaban menunjuk soal yang berbeda, dan catatan
 * `attempts` lama menjadi tidak berarti. Riwayat belajar anak harus dapat
 * dipercaya; itu mustahil bila bank soalnya sendiri tidak stabil.
 *
 * Dengan benih tetap, bank soal yang sama persis dihasilkan setiap kali, di
 * mesin mana pun. Itu membuat bank dapat diuji, diaudit, dan direproduksi.
 *
 * ALGORITMA:
 * mulberry32 — generator 32-bit yang kecil dan cepat, dengan sebaran yang
 * memadai untuk keperluan ini. Ini BUKAN generator kriptografis dan tidak boleh
 * dipakai untuk apa pun yang berkaitan dengan keamanan. Soal dan kunci jawaban
 * memang tidak rahasia dari server; yang harus dijaga adalah agar kunci tidak
 * sampai ke klien, dan itu dijaga oleh pemisahan modul, bukan oleh keacakan.
 */

/** Keadaan pembangkit. Dipisahkan agar beberapa generator dapat berjalan mandiri. */
export interface Rng {
  /** Bilangan bulat dalam [0, maxExclusive). */
  readonly int: (maxExclusive: number) => number;
  /** Bilangan bulat dalam [min, max], inklusif di kedua ujung. */
  readonly range: (min: number, max: number) => number;
  /** Elemen acak dari larik tak kosong. */
  readonly pick: <T>(items: readonly T[]) => T;
  /** Salinan larik yang diacak (Fisher-Yates). Larik asal tidak diubah. */
  readonly shuffle: <T>(items: readonly T[]) => T[];
  /** true dengan peluang `probability` (0..1). */
  readonly chance: (probability: number) => boolean;
}

/**
 * Membuat pembangkit dari benih teks.
 *
 * Benih berupa teks, bukan angka, supaya tiap keluarga soal dapat punya benih
 * yang bermakna — misalnya "mtk-k4-pecahan" — dan menambah satu keluarga soal
 * tidak menggeser seluruh soal keluarga lain.
 */
export function createRng(seed: string): Rng {
  let state = hashSeed(seed);

  const next = (): number => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (maxExclusive: number): number => {
    if (maxExclusive <= 0) {
      throw new Error("int() memerlukan maxExclusive > 0");
    }
    return Math.floor(next() * maxExclusive);
  };

  return {
    int,
    range: (min, max) => min + int(max - min + 1),
    pick: <T,>(items: readonly T[]): T => {
      if (items.length === 0) {
        throw new Error("pick() tidak menerima larik kosong");
      }
      return items[int(items.length)]!;
    },
    shuffle: <T,>(items: readonly T[]): T[] => {
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = int(i + 1);
        const a = copy[i]!;
        const b = copy[j]!;
        copy[i] = b;
        copy[j] = a;
      }
      return copy;
    },
    chance: (probability) => next() < probability,
  };
}

/**
 * Mengubah teks menjadi benih 32-bit (FNV-1a).
 *
 * Dipakai agar benih dapat berupa nama yang bermakna. Sebaran hash ini tidak
 * perlu sempurna — yang penting dua benih berbeda menghasilkan urutan berbeda.
 */
function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
