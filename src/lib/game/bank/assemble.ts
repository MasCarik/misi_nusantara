/**
 * PERAKIT BANK SOAL.
 *
 * Mengubah kumpulan POLA (QuestionFamily) menjadi bank soal utuh. Yang ditulis
 * manusia adalah polanya; berkas ini yang melipatgandakannya menjadi ribuan
 * soal.
 *
 * TIGA MASALAH YANG HARUS DIPECAHKAN DI SINI:
 *
 * 1. SEBARAN KESULITAN HARUS TEPAT.
 *    Setiap keluarga menyatakan campuran kesulitan sebagai bobot. Bobot itu
 *    harus diterjemahkan menjadi jumlah soal yang bulat dan berjumlah persis
 *    sama dengan `count`. Kalau tidak, bank akan kekurangan soal tanpa ada yang
 *    menyadarinya.
 *
 * 2. SOAL KEMBAR MERUSAK NILAI BANK.
 *    Generator yang memanggil pola berulang kali pasti menghasilkan soal
 *    kembar sesekali. Bila dibiarkan, "1.000 soal" bisa berarti 700 soal unik
 *    yang diulang. Karena itu setiap soal diperiksa terhadap yang sudah ada,
 *    dan yang kembar dibuang.
 *
 * 3. KEGAGALAN HARUS BERISIK.
 *    Bila sebuah keluarga gagal mencapai jumlahnya setelah beberapa percobaan,
 *    itu pertanda polanya kurang bervariasi — dan harus dilaporkan, bukan
 *    didiamkan. Bank yang diam-diam kurang dari yang dijanjikan lebih buruk
 *    daripada bank yang gagal dibangun.
 */

import { createRng } from "./rng";
import type { BankEntry, QuestionFamily } from "./types";
import type { DifficultyLevel } from "@/lib/game/types";

const DIFFICULTIES: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];

/**
 * Membagi `total` menjadi jumlah bulat per tingkat sesuai bobot.
 *
 * Memakai metode sisa terbesar: setiap tingkat menerima bagian dasarnya lebih
 * dulu, lalu sisa dibagikan satu per satu kepada yang bagian pecahannya
 * terbesar. Cara ini menjamin jumlahnya SELALU tepat `total` — syarat yang
 * tidak dipenuhi pembulatan biasa.
 */
export function allocateByWeight(
  total: number,
  weights: Readonly<Record<DifficultyLevel, number>>
): Record<DifficultyLevel, number> {
  const weightSum = DIFFICULTIES.reduce((sum, d) => sum + weights[d], 0);

  if (weightSum <= 0) {
    throw new Error("Bobot kesulitan harus berjumlah lebih dari nol");
  }

  const exact = DIFFICULTIES.map((d) => ({
    difficulty: d,
    value: (total * weights[d]) / weightSum,
  }));

  const result = {} as Record<DifficultyLevel, number>;
  let assigned = 0;

  for (const { difficulty, value } of exact) {
    const floor = Math.floor(value);
    result[difficulty] = floor;
    assigned += floor;
  }

  // Sisa dibagikan kepada pecahan terbesar lebih dulu.
  const remainder = total - assigned;
  const byFraction = [...exact].sort((a, b) => {
    const fa = a.value - Math.floor(a.value);
    const fb = b.value - Math.floor(b.value);
    // Selisih sangat kecil diperlakukan sama, supaya hasilnya tidak bergantung
    // pada galat pembulatan bilangan pecahan.
    if (Math.abs(fb - fa) < 1e-9) return a.difficulty - b.difficulty;
    return fb - fa;
  });

  for (let i = 0; i < remainder; i += 1) {
    const target = byFraction[i % byFraction.length]!;
    result[target.difficulty] += 1;
  }

  return result;
}

/**
 * Membangun seluruh soal dari satu keluarga.
 *
 * Kesulitan setiap soal ditetapkan di sini, bukan oleh pola — supaya polanya
 * tidak perlu tahu berapa banyak soal tiap tingkat yang diminta. Pola membaca
 * `rng` sesuai tingkat yang diberikan; urutan pemanggilan `rng` karena itu
 * ditentukan oleh sebaran kesulitan, dan itu tetap deterministik.
 */
function buildFamily(family: QuestionFamily): BankEntry[] {
  const allocation = allocateByWeight(family.count, family.difficultyMix);

  // Urutan tingkat diacak agar soal mudah dan sulit tidak mengelompok, sehingga
  // soal yang diambil berurutan tidak selalu diawali yang termudah.
  const schedule: DifficultyLevel[] = [];
  for (const difficulty of DIFFICULTIES) {
    for (let i = 0; i < allocation[difficulty]; i += 1) {
      schedule.push(difficulty);
    }
  }
  const shuffled = createRng(`${family.id}:urutan`).shuffle(schedule);

  const rng = createRng(family.id);
  const entries: BankEntry[] = [];
  const seenPrompts = new Set<string>();

  // Batas percobaan jauh di atas kebutuhan normal. Tujuannya bukan mengulang
  // tanpa henti, melainkan berhenti dengan jelas bila sebuah pola ternyata
  // hanya mampu menghasilkan sedikit variasi.
  const maxAttempts = family.count * 20;

  for (let attempt = 0; attempt < maxAttempts && entries.length < family.count; attempt += 1) {
    const difficulty = shuffled[entries.length] ?? shuffled[shuffled.length - 1]!;

    // Tingkat diberikan KE POLA, bukan dilabeli setelahnya: soal sulit butuh
    // angka yang lebih besar, dan hanya polanya yang tahu cara menyusunnya.
    const entry = normalkanTulisan(family.build(rng, entries.length, difficulty));

    const fingerprint = entry.question.prompt.trim().toLowerCase();
    if (seenPrompts.has(fingerprint)) continue;

    // Id wajib unik di seluruh bank, bukan hanya di dalam keluarga.
    if (entries.some((e) => e.question.id === entry.question.id)) continue;

    seenPrompts.add(fingerprint);
    entries.push(entry);
  }

  if (entries.length < family.count) {
    throw new Error(
      `Keluarga "${family.id}" hanya menghasilkan ${entries.length} soal unik ` +
        `dari ${family.count} yang diminta. Polanya perlu variasi lebih banyak.`
    );
  }

  return entries;
}

/**
 * MENEGAKKAN ATURAN PENULISAN BILANGAN PADA SELURUH BANK.
 *
 * Dua kekeliruan penulisan pernah lolos ke soal yang dibaca anak, dan
 * keduanya sulit dicegah satu per satu karena muncul dari cara JavaScript
 * menuliskan bilangan:
 *
 *   1. TANDA MINUS BERCAMPUR.
 *      Sebagian teks memakai minus tipografis "−" (U+2212) dan sebagian lagi
 *      tanda hubung ASCII "-". Akibatnya satu soal yang sama dapat berbunyi
 *      "7x − 6 = -27" — dua tanda berbeda untuk arti yang sama, dalam satu
 *      baris. Anak yang sedang belajar membaca lambang bilangan justru
 *      diajari bahwa keduanya boleh ditukar.
 *
 *   2. "−0" — NOL YANG TIDAK PERNAH DIMAKSUD.
 *      `String(-0)` menghasilkan "0", tetapi `(-0).toLocaleString("id-ID")`
 *      menghasilkan "-0". Perbedaan itu memunculkan pilihan jawaban berbunyi
 *      "-0" pada soal yang jawabannya nol — pilihan yang tidak berarti apa pun
 *      dan langsung tampak sebagai soal yang rusak.
 *
 * Menegakkannya DI SINI, bukan di setiap keluarga soal, berarti setiap pola
 * baru otomatis patuh — termasuk pola yang ditulis orang lain di kemudian
 * hari, yang tidak akan pernah membaca catatan ini.
 */
function normalkanTulisan(entry: BankEntry): BankEntry {
  const bersihkan = (teks: string): string =>
    teks
      .replace(/(^|[\s(=+×:>])-(?=\d)/g, "$1−") // tanda hubung di depan angka
      .replace(/−0(?![\d,.])/g, "0"); // nol negatif tidak pernah dimaksud

  return {
    ...entry,
    question: {
      ...entry.question,
      prompt: bersihkan(entry.question.prompt),
      explanation: bersihkan(entry.question.explanation),
      hint: bersihkan(entry.question.hint),
      options: entry.question.options.map((o) => ({ ...o, text: bersihkan(o.text) })),
    },
    key: {
      ...entry.key,
      acceptedAnswers: entry.key.acceptedAnswers?.map((a) =>
        a.replace(/(^|[\s(=+×:>])-(?=\d)/g, "$1−").replace(/−0(?![\d,.])/g, "0")
      ),
    },
  };
}

/** Hasil perakitan beserta catatan yang berguna untuk audit. */
export interface AssembledBank {
  readonly entries: readonly BankEntry[];
  /** Jumlah soal per tujuan pembelajaran — dasar penilaian capaian. */
  readonly countByObjective: Readonly<Record<string, number>>;
  /** Jumlah soal per tingkat kesulitan. */
  readonly countByDifficulty: Readonly<Record<DifficultyLevel, number>>;
}

/**
 * Merakit bank dari daftar keluarga soal.
 *
 * Keluarga diurutkan berdasarkan id sebelum dibangun, sehingga urutan
 * pendaftaran tidak memengaruhi hasil. Tanpa ini, menambahkan satu keluarga
 * baru akan menggeser seluruh soal sesudahnya.
 */
export function assembleBank(families: readonly QuestionFamily[]): AssembledBank {
  const ordered = [...families].sort((a, b) => a.id.localeCompare(b.id));

  const entries: BankEntry[] = [];
  const countByObjective: Record<string, number> = {};
  const countByDifficulty: Record<DifficultyLevel, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  const seenIds = new Set<string>();

  for (const family of ordered) {
    for (const entry of buildFamily(family)) {
      if (seenIds.has(entry.question.id)) {
        throw new Error(`Id soal kembar di seluruh bank: ${entry.question.id}`);
      }
      seenIds.add(entry.question.id);

      entries.push(entry);
      countByObjective[entry.question.objectiveId] =
        (countByObjective[entry.question.objectiveId] ?? 0) + 1;
      countByDifficulty[entry.question.difficulty] += 1;
    }
  }

  return { entries, countByObjective, countByDifficulty };
}
