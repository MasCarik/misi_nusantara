/**
 * Tambahan kosakata Bahasa Indonesia kelas 4.
 *
 * Pasangan kata ditulis eksplisit, lalu setiap pasangan ditanyakan dari dua
 * arah. Arah maju dan balik menguji ingatan yang berbeda tanpa menghitung
 * ulang satu pertanyaan hanya dengan mengganti susunan kalimat.
 */
import { keluargaDariKartu, type Bidang, type Kartu } from "./kartu";
import type { QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

type Pair = readonly [word: string, opposite: string];

const EASY_1: readonly Pair[] = [
  ["rajin", "malas"], ["tinggi", "rendah"], ["panas", "dingin"],
  ["cepat", "lambat"], ["besar", "kecil"], ["terang", "gelap"],
  ["panjang", "pendek"], ["bersih", "kotor"], ["mahal", "murah"],
  ["ramai", "sepi"], ["kuat", "lemah"], ["tebal", "tipis"],
  ["dekat", "jauh"], ["berat", "ringan"], ["baru", "lama"],
  ["basah", "kering"], ["luas", "sempit"], ["halus", "kasar"],
  ["miskin", "kaya"],
];

const EASY_2: readonly Pair[] = [
  ["hidup", "mati"], ["sehat", "sakit"], ["tua", "muda"],
  ["penuh", "kosong"], ["terbuka", "tertutup"], ["benar", "salah"],
  ["berani", "takut"], ["hadir", "absen"], ["menang", "kalah"],
  ["maju", "mundur"], ["tajam", "tumpul"], ["manis", "pahit"],
  ["asin", "tawar"], ["subur", "gersang"], ["jernih", "keruh"],
  ["rapi", "berantakan"], ["damai", "ricuh"], ["tenang", "gelisah"],
  ["hemat", "boros"],
];

const MEDIUM: readonly Pair[] = [
  ["gagal", "berhasil"], ["aman", "berbahaya"], ["cerah", "suram"],
  ["sedih", "gembira"], ["tertib", "kacau"], ["padat", "longgar"],
  ["dalam", "dangkal"], ["aktif", "pasif"], ["pelit", "dermawan"],
  ["kendur", "tegang"], ["ceria", "murung"], ["lancar", "tersendat"],
  ["bersatu", "terpecah"], ["rapuh", "kokoh"], ["cermat", "ceroboh"],
  ["keras", "lunak"], ["sibuk", "luang"], ["lega", "sesak"],
  ["merdu", "sumbang"], ["datar", "bergelombang"],
  ["modern", "kuno"], ["berisik", "hening"], ["teratur", "semrawut"],
  ["gagah", "ringkih"], ["sulit", "mudah"], ["optimis", "pesimis"],
  ["jujur", "curang"], ["matang", "mentah"], ["terampil", "canggung"],
  ["nyaring", "lirih"], ["utuh", "rusak"], ["muncul", "hilang"],
  ["menyala", "padam"],
];

const HARD_1: readonly Pair[] = [
  ["lurus", "bengkok"], ["tenteram", "gaduh"], ["curam", "landai"],
  ["tekun", "abai"], ["berlimpah", "langka"], ["rancu", "jelas"],
  ["lincah", "kaku"], ["sah", "batal"], ["mungkin", "mustahil"],
  ["konsisten", "berubah-ubah"], ["sunyi", "riuh"], ["runtut", "acak"],
];

const HARD_2: readonly Pair[] = [
  ["hulu", "hilir"], ["utara", "selatan"], ["timur", "barat"],
  ["terbit", "terbenam"], ["menambah", "mengurangi"],
  ["memulai", "mengakhiri"], ["mengikat", "melepas"],
  ["membangun", "merobohkan"], ["mengisi", "mengosongkan"],
  ["datang", "pergi"], ["menyusut", "mengembang"], ["menanjak", "menurun"],
];

export const BAHASA_INDONESIA_K4_ANTONIM_PAIRS: readonly Pair[] = [
  ...EASY_1, ...EASY_2, ...MEDIUM, ...HARD_1, ...HARD_2,
];

const ALL_PAIR_WORDS = new Set<string>();
for (const [word, opposite] of BAHASA_INDONESIA_K4_ANTONIM_PAIRS) {
  if (ALL_PAIR_WORDS.has(word) || ALL_PAIR_WORDS.has(opposite)) {
    throw new Error(`Kata antonim dipakai ulang dan dapat membuat soal ambigu: ${word} / ${opposite}`);
  }
  ALL_PAIR_WORDS.add(word);
  ALL_PAIR_WORDS.add(opposite);
}

const DIFFICULTY_WEIGHTS: Readonly<Record<DifficultyLevel, number>> = {
  1: 0, 2: 0, 3: 0, 4: 0, 5: 0,
};

function fieldsFor(level: DifficultyLevel): readonly Bidang[] {
  if (level <= 2) {
    return [
      {
        kunci: "opposite",
        tanya: (word) => `Antonim kata "${word}" adalah?`,
        tanyaBalik: (_word, opposite) => `Apa lawan kata "${opposite}"?`,
        alasan: (word, opposite) => `Antonim adalah kata yang maknanya berlawanan. "${word}" dan "${opposite}" merupakan pasangan antonim.`,
      },
    ];
  }

  return [
    {
      kunci: "opposite",
      tanya: (word) => `Kata yang berlawanan makna dengan "${word}" adalah?`,
      tanyaBalik: (_word, opposite) => `Kata yang berlawanan makna dengan "${opposite}" adalah?`,
      alasan: (word, opposite) => `"${word}" dan "${opposite}" menunjukkan keadaan yang berlawanan. Perhatikan makna kata, bukan kemiripan bunyinya.`,
    },
  ];
}

function makeFamily(
  id: string,
  pairs: readonly Pair[],
  count: number,
  level: DifficultyLevel
): QuestionFamily {
  const words = new Set<string>();
  const opposites = new Set<string>();
  for (const [word, opposite] of pairs) {
    if (words.has(word) || opposites.has(opposite) || words.has(opposite) || opposites.has(word)) {
      throw new Error(`Pasangan antonim berulang atau tumpang tindih pada ${id}: ${word} / ${opposite}`);
    }
    words.add(word);
    opposites.add(opposite);
  }

  const cards: readonly Kartu[] = pairs.map(([word, opposite]) => ({
    nama: word,
    fakta: { opposite },
  }));
  const difficultyMix = { ...DIFFICULTY_WEIGHTS, [level]: 1 };

  return keluargaDariKartu({
    id,
    subjectId: "bahasa-indonesia",
    grade: 4,
    objectiveId: "bi-4-kosakata",
    kartu: cards,
    bidang: fieldsFor(level),
    pembuka: "Antonim adalah kata yang maknanya berlawanan.",
    hint: "Tentukan arti kata terlebih dahulu, lalu cari kata dengan makna yang berlawanan.",
    count,
    difficultyMix,
  });
}

export const BAHASA_INDONESIA_K4_ANTONIM_FAMILIES: readonly QuestionFamily[] = [
  makeFamily("bi4-kosakata-antonim-d1", EASY_1, 38, 1),
  makeFamily("bi4-kosakata-antonim-d2", EASY_2, 38, 2),
  makeFamily("bi4-kosakata-antonim-d3", MEDIUM, 66, 3),
  makeFamily("bi4-kosakata-antonim-d4", HARD_1, 24, 4),
  makeFamily("bi4-kosakata-antonim-d5", HARD_2, 24, 5),
];
