/**
 * POLA SOAL MATEMATIKA KELAS 4 — PECAHAN.
 *
 * Tujuan pembelajaran yang dilayani:
 *   mtk-4-pecahan        — membandingkan dan menyederhanakan pecahan senilai
 *   mtk-4-pecahan-operasi — menjumlah dan mengurang pecahan berpenyebut sama
 *
 * CARA KERJA POLA:
 * Pola tidak menulis soal satu per satu. Ia menerima `rng` dan TINGKAT
 * KESULITAN, lalu MENYUSUN soal beserta pengecohnya. Tingkat kesulitan
 * memengaruhi besarnya penyebut: tingkat 1 memakai penyebut kecil, tingkat 5
 * memakai penyebut besar dan langkah yang lebih panjang.
 *
 * MENGAPA PENGECOH DIBANGUN DENGAN ATURAN, BUKAN DIACAK:
 * Pengecoh acak menghasilkan soal yang bisa dijawab tanpa memahami apa pun —
 * misalnya "2/4, 7/9, 15/31, 88/97" jelas mana yang senilai dengan 1/2, karena
 * hanya satu yang terlihat "bulat". Pengecoh di sini dibangun dari KESALAHAN
 * YANG WAJAR: menukar pembilang dan penyebut, salah mengalikan, salah
 * menjumlah. Anak yang belum paham konsep akan memilih salah satunya, dan itu
 * justru membuat soalnya mengukur pemahaman.
 *
 * SETIAP SOAL PUNYA PEMBAHASAN yang menerangkan MENGAPA, bukan sekadar
 * menyatakan jawabannya.
 */

import type { BankEntry, QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";
import type { Rng } from "../rng";

/**
 * Penyebut yang dipakai, dipilih menurut tingkat kesulitan.
 *
 * CATATAN PENTING TENTANG RANCANGAN INI:
 * Percobaan pertama memakai kumpulan penyebut yang sempit pada tingkat mudah
 * (2, 3, 4). Hasilnya keluarga soal hanya mampu menghasilkan belasan soal unik
 * — jauh dari ratusan yang dibutuhkan. Penyebabnya sederhana: dengan penyebut
 * 2,3,4 hanya ada 14 kombinasi pembilang-penyebut yang sah.
 *
 * Pelajarannya: pada tingkat MUDAH, yang membuat soal mudah adalah
 * KESEDERHANAAN LANGKAHNYA, bukan kecilnya angka. Menjumlahkan 7/10 + 4/10
 * tetap mudah — penyebutnya sama, tinggal menjumlah pembilangnya. Karena itu
 * kumpulan penyebut di sini lebar sejak tingkat 1, dan tingkat kesulitan
 * dibedakan oleh besar penyebut serta panjang langkahnya.
 */
function denominatorsFor(difficulty: DifficultyLevel): number[] {
  switch (difficulty) {
    case 1:
      return [2, 3, 4, 5, 6, 8, 10, 12];
    case 2:
      return [3, 4, 5, 6, 8, 10, 12, 15];
    case 3:
      return [4, 5, 6, 8, 9, 10, 12, 15, 16];
    case 4:
      return [5, 6, 8, 9, 10, 12, 15, 16, 18, 20];
    default:
      return [6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25];
  }
}

/**
 * Variasi kalimat pertanyaan.
 *
 * Dibutuhkan karena jumlah pecahan dasar yang berbeda selalu lebih sedikit
 * daripada jumlah soal yang diminta. Dua soal dengan pecahan dasar sama tetapi
 * kalimat berbeda tetap dua soal yang sah — dan yang lebih penting, keduanya
 * tidak boleh muncul bersamaan dengan jawaban benar yang BERBEDA, karena itu
 * akan menjadi soal yang saling bertentangan. Perakit membuang soal berkalimat
 * sama, sehingga aturan itu otomatis terjaga.
 */
function promptVariant(rng: Rng, variants: readonly string[]): string {
  return rng.pick(variants);
}

/**
 * Konteks soal cerita Nusantara.
 *
 * Soal cerita menguji hal yang berbeda dari soal hitungan telanjang: anak harus
 * mengenali bahwa situasinya adalah penjumlahan pecahan, lalu menyusunnya
 * sendiri. Kemampuan itu tidak terukur oleh "a/b + c/b = ?".
 *
 * Konteksnya sengaja bertema Nusantara agar selaras dengan identitas produk,
 * dan dipilih yang wajar memakai pecahan.
 */
const CERITA_KONTEKS: readonly {
  readonly satuan: string;
  readonly pelaku: string;
}[] = [
  { satuan: "bagian rendang", pelaku: "Ibu" },
  { satuan: "bagian kain batik", pelaku: "Kakak" },
  { satuan: "bagian kue lapis", pelaku: "Nenek" },
  { satuan: "bagian sawah", pelaku: "Ayah" },
  { satuan: "bagian kolam ikan", pelaku: "Paman" },
  { satuan: "bagian peta Nusantara", pelaku: "Bu Guru" },
  { satuan: "bagian kebun rempah", pelaku: "Pak Tani" },
  { satuan: "bagian gudang beras", pelaku: "Kakek" },
];

/**
 * Menyusun empat pilihan dari satu jawaban benar dan tiga pengecoh.
 *
 * Mengembalikan pilihan yang sudah diacak beserta id jawaban benar. Id selalu
 * "a".."d" — kunci jawaban menunjuk salah satunya, dan urutannya diacak agar
 * posisi jawaban benar tidak membentuk pola yang bisa ditebak.
 */
function buildChoices(
  rng: Rng,
  correctText: string,
  distractors: readonly string[]
): { options: { id: string; text: string }[]; correctId: string } {
  const texts = [correctText, ...distractors];
  const shuffled = rng.shuffle(texts);

  const options = shuffled.map((text, i) => ({
    id: String.fromCharCode(97 + i),
    text,
  }));

  const correctId = options.find((o) => o.text === correctText)!.id;
  return { options, correctId };
}

/** Bentuk tampilan pecahan, mis. "3/4". */
function frac(numerator: number, denominator: number): string {
  return `${numerator}/${denominator}`;
}

/**
 * Melengkapi pengecoh sampai berjumlah tiga, tanpa risiko tak berujung.
 *
 * Pengecoh yang dibangun dengan aturan kadang saling bertabrakan — dua aturan
 * berbeda dapat menghasilkan teks yang sama. Fungsi ini menutup kekurangan itu
 * dengan kandidat tambahan yang dijamin berbeda, dan selalu berhenti: kandidat
 * dibangkitkan dari daftar penyebut yang tersedia, bukan dengan mengubah angka
 * secara sembarang yang bisa berputar-putar.
 */
function padDistractors(
  rng: Rng,
  correct: string,
  existing: readonly string[],
  difficulty: DifficultyLevel
): string[] {
  const result = [...existing].filter((t) => t !== correct);
  const unique = [...new Set(result)];

  const pool = denominatorsFor(difficulty);
  let guard = 0;

  while (unique.length < 3 && guard < 200) {
    guard += 1;
    const d = rng.pick(pool);
    const n = rng.range(1, Math.max(1, d - 1));
    const candidate = frac(n, d);
    if (candidate !== correct && !unique.includes(candidate)) {
      unique.push(candidate);
    }
  }

  // Jaring pengaman terakhir. Secara praktis tidak tercapai, tetapi menjamin
  // fungsi ini tidak pernah mengembalikan kurang dari tiga pengecoh.
  let extra = 1;
  while (unique.length < 3) {
    const candidate = frac(extra, 97 + extra);
    if (candidate !== correct && !unique.includes(candidate)) {
      unique.push(candidate);
    }
    extra += 1;
  }

  return unique.slice(0, 3);
}

/** Faktor persekutuan terbesar — untuk menyederhanakan pecahan. */
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

// ============================================================
// KELUARGA 1: PECAHAN SENILAI
// ============================================================

/**
 * "Pecahan mana yang senilai dengan a/b?"
 *
 * Jawaban benar adalah bentuk yang dikalikan sekian, mis. 1/2 → 3/6.
 * Pengecohnya adalah kesalahan yang paling sering dilakukan anak:
 * - menukar pembilang dan penyebut (2/1)
 * - menambah angka yang sama ke pembilang dan penyebut (2/3 dari 1/2)
 * - mengalikan hanya pembilangnya (3/2)
 */
const pecahanSenilai: QuestionFamily = {
  id: "mtk4-pecahan-senilai",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-pecahan",
  type: "multiple_choice",
  count: 55,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const denominator = rng.pick(denominatorsFor(difficulty));
    // Pembilang dijaga di antara 1 dan penyebut-1, dan bukan pembagi penyebut,
    // supaya pecahannya benar-benar perlu disederhanakan.
    let numerator = rng.range(1, denominator - 1);
    while (denominator % numerator === 0 && numerator !== 1) {
      numerator = rng.range(1, denominator - 1);
    }

    const multiplier = rng.range(2, difficulty <= 2 ? 3 : 5);

    const correct = frac(numerator * multiplier, denominator * multiplier);

    // Pengecoh 1: pembilang dan penyebut ditukar.
    const swapped = frac(denominator * multiplier, numerator * multiplier);

    // Pengecoh 2: angka yang sama ditambahkan ke kedua bagian — kesalahan yang
    // sangat lazim, dan menghasilkan pecahan yang nilainya BERUBAH.
    const addSame = multiplier;
    const added = frac(numerator + addSame, denominator + addSame);

    // Pengecoh 3: hanya pembilang yang dikalikan.
    const halfScaled = frac(numerator * multiplier, denominator);

    const distractors = padDistractors(
      rng,
      correct,
      [swapped, added, halfScaled],
      difficulty
    );

    const { options, correctId } = buildChoices(rng, correct, distractors);

    return {
      question: {
        id: `mtk4-pecahan-senilai-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${promptVariant(rng, [
          "Pecahan mana yang senilai dengan",
          "Pecahan mana yang nilainya sama dengan",
          "Manakah pecahan yang senilai dengan",
        ])} ${frac(numerator, denominator)}?`,
        options,
        objectiveId: "mtk-4-pecahan",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Pecahan senilai didapat dengan mengalikan pembilang DAN penyebut ` +
          `dengan bilangan yang sama. Di sini ${frac(numerator, denominator)} ` +
          `dikali ${multiplier}/${multiplier}, sehingga menjadi ${correct}. ` +
          `Nilainya tidak berubah karena yang dikalikan adalah bentuk 1.`,
        hint:
          `Kalikan pembilang dan penyebut dengan bilangan yang sama. ` +
          `Bila hanya salah satu yang dikalikan, nilainya berubah.`,
      },
      key: { questionId: `mtk4-pecahan-senilai-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KELUARGA 2: MENYEDERHANAKAN PECAHAN
// ============================================================

/**
 * "Bentuk paling sederhana dari a/b adalah?"
 *
 * Pengecoh mewakili kesalahan menyederhanakan: membagi hanya salah satu bagian,
 * atau membagi dengan bilangan yang bukan faktor persekutuan.
 */
const pecahanSederhana: QuestionFamily = {
  id: "mtk4-pecahan-sederhana",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-pecahan",
  type: "multiple_choice",
  count: 50,
  difficultyMix: { 1: 20, 2: 30, 3: 28, 4: 14, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const base = rng.pick(denominatorsFor(difficulty));
    const factor = rng.range(2, difficulty <= 2 ? 4 : 9);

    // Pastikan pembilang dan penyebut hasil sederhana tetap relatif prima.
    let simpleNum = rng.range(1, base - 1);
    while (gcd(simpleNum, base) !== 1) {
      simpleNum = rng.range(1, base - 1);
    }

    const numerator = simpleNum * factor;
    const denominator = base * factor;
    const correct = frac(simpleNum, base);

    // Pengecoh: membagi hanya penyebutnya.
    const onlyDenominator = frac(numerator, base);
    // Pengecoh: membagi hanya pembilangnya.
    const onlyNumerator = frac(simpleNum, denominator);
    // Pengecoh: membagi keduanya dengan bilangan yang salah (faktor-1).
    const wrongFactor = factor > 2 ? factor - 1 : factor + 1;
    const wrongDivisor =
      numerator % wrongFactor === 0 && denominator % wrongFactor === 0
        ? frac(numerator / wrongFactor, denominator / wrongFactor)
        : frac(numerator, denominator - factor);

    const distractors = padDistractors(
      rng,
      correct,
      [onlyDenominator, onlyNumerator, wrongDivisor],
      difficulty
    );

    const { options, correctId } = buildChoices(rng, correct, distractors);

    return {
      question: {
        id: `mtk4-pecahan-sederhana-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${promptVariant(rng, [
          "Bentuk paling sederhana dari",
          "Bentuk sederhana dari",
        ])} ${frac(numerator, denominator)} adalah?`,
        options,
        objectiveId: "mtk-4-pecahan",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `${frac(numerator, denominator)} disederhanakan dengan membagi ` +
          `pembilang dan penyebut dengan faktor persekutuan terbesarnya, ` +
          `yaitu ${factor}. Hasilnya ${correct}, dan ${simpleNum} dan ${base} ` +
          `sudah tidak punya faktor persekutuan selain 1.`,
        hint:
          `Carilah bilangan yang dapat membagi pembilang DAN penyebut dengan ` +
          `hasil bulat. Keduanya harus dibagi, bukan salah satu saja.`,
      },
      key: { questionId: `mtk4-pecahan-sederhana-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KELUARGA 3: MEMBANDINGKAN PECAHAN
// ============================================================

/**
 * "Manakah yang lebih besar?"
 *
 * Dua pecahan dipilih agar jawabannya TIDAK dapat ditebak dari penyebutnya
 * saja — kesalahan paling lazim adalah mengira penyebut lebih besar berarti
 * pecahan lebih besar.
 */
const pecahanBandingkan: QuestionFamily = {
  id: "mtk4-pecahan-banding",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-pecahan",
  type: "multiple_choice",
  count: 50,
  difficultyMix: { 1: 20, 2: 28, 3: 30, 4: 14, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Penyebut harus MENGIKUTI tingkat kesulitan.
    //
    // Versi sebelumnya memakai satu daftar penyebut yang sama untuk semua
    // tingkat. Akibatnya soal berlabel "Mudah" justru memakai angka lebih besar
    // (13/15) daripada soal "Sulit" (2/9) — tingkat kesulitannya terbalik, dan
    // labelnya menjadi tidak bermakna. Untuk mengukur capaian, label kesulitan
    // harus benar-benar mencerminkan kesulitan.
    const denominators = denominatorsFor(difficulty);

    // Pada tingkat 1, kedua pecahan memakai penyebut SAMA. Anak cukup
    // membandingkan pembilangnya — langkah paling dasar, dan itu memang yang
    // pantas disebut mudah. Mulai tingkat 2 penyebutnya berbeda, sehingga
    // dibutuhkan penyamaan penyebut atau perkalian silang.
    const sameDenominator = difficulty === 1;

    let d1 = 0;
    let d2 = 0;
    let n1 = 0;
    let n2 = 0;
    let left = 0;
    let right = 0;

    // Cari pasangan yang nilainya BENAR-BENAR berbeda. Bila nilainya sama,
    // pertanyaan "mana yang lebih besar" menjadi tidak punya jawaban, jadi
    // pasangan seperti itu harus dibuang — bukan dijadikan soal.
    for (let attempt = 0; attempt < 50; attempt += 1) {
      d1 = rng.pick(denominators);
      d2 = sameDenominator ? d1 : rng.pick(denominators);
      if (!sameDenominator && d1 === d2) continue;

      n1 = rng.range(1, d1 - 1);
      n2 = rng.range(1, d2 - 1);

      // Dibandingkan dengan perkalian silang, bukan dengan membandingkan
      // penyebut — justru itulah konsep yang sedang diuji.
      left = n1 * d2;
      right = n2 * d1;

      if (left !== right) break;
    }

    // Bila lima puluh percobaan gagal (praktis tidak terjadi), mundur ke
    // pasangan yang dijamin berbeda.
    if (left === right) {
      d1 = 2;
      d2 = 3;
      n1 = 1;
      n2 = 1;
      left = 1 * 3;
      right = 1 * 2;
    }

    const leftText = frac(n1, d1);
    const rightText = frac(n2, d2);

    // DUA BENTUK PERTANYAAN: mana yang lebih besar, dan mana yang lebih kecil.
    // Keduanya menguji konsep yang sama dan sama-sama berguna, tetapi menuntut
    // arah berpikir yang berlawanan — anak yang menjawab benar pada satu bentuk
    // belum tentu benar pada bentuk lainnya. Ini juga melipatgandakan variasi
    // soal yang tersedia.
    const askLarger = rng.chance(0.5);
    const correct = askLarger
      ? left > right
        ? leftText
        : rightText
      : left < right
        ? leftText
        : rightText;
    const wrong = correct === leftText ? rightText : leftText;

    const { options, correctId } = buildChoices(rng, correct, [
      wrong,
      "Keduanya sama besar",
      "Tidak dapat dibandingkan",
    ]);

    const bigger = left > right ? leftText : rightText;
    const smaller = left > right ? rightText : leftText;
    const relation = left > right ? ">" : "<";

    return {
      question: {
        id: `mtk4-pecahan-banding-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: askLarger
          ? `Manakah pecahan yang lebih besar, ${leftText} atau ${rightText}?`
          : `Manakah pecahan yang lebih kecil, ${leftText} atau ${rightText}?`,
        options,
        objectiveId: "mtk-4-pecahan",
        subjectId: "matematika",
        grade: 4,
        explanation: sameDenominator
          ? `Kedua pecahan berpenyebut sama, yaitu ${d1}, sehingga cukup ` +
            `bandingkan pembilangnya: ${n1} ${relation} ${n2}. Karena itu ` +
            `${bigger} lebih besar daripada ${smaller}. Bila penyebutnya ` +
            `sama, tiap bagian berukuran sama besar, jadi yang menentukan ` +
            `adalah banyaknya bagian.`
          : `Bandingkan dengan perkalian silang: ${n1} × ${d2} = ${left}, ` +
            `sedangkan ${n2} × ${d1} = ${right}. Karena ${left} ${relation} ` +
            `${right}, maka ${bigger} lebih besar daripada ${smaller}. ` +
            `Penyebut yang lebih besar TIDAK berarti pecahannya lebih besar — ` +
            `justru sebaliknya, makin banyak bagian berarti makin kecil tiap ` +
            `bagiannya.`,
        hint:
          `Samakan penyebutnya lebih dulu, atau kalikan silang: pembilang ` +
          `pecahan pertama dikali penyebut pecahan kedua, lalu bandingkan.`,
      },
      key: { questionId: `mtk4-pecahan-banding-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KELUARGA 4: PENJUMLAHAN PECAHAN BERPENYEBUT SAMA
// ============================================================

const pecahanJumlah: QuestionFamily = {
  id: "mtk4-pecahan-jumlah",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-pecahan-operasi",
  type: "multiple_choice",
  count: 50,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const denominator = rng.pick(denominatorsFor(difficulty));
    const a = rng.range(1, denominator - 1);
    const b = rng.range(1, denominator - 1);
    const konteks = rng.pick(CERITA_KONTEKS);

    const sumNumerator = a + b;
    const correct = frac(sumNumerator, denominator);

    // Pengecoh: menjumlahkan penyebutnya juga — kesalahan paling lazim.
    const addedBoth = frac(sumNumerator, denominator * 2);
    // Pengecoh: menjumlahkan penyebut lalu memakai penyebut itu.
    const addedDenominator = frac(sumNumerator, denominator + denominator);
    // Pengecoh: hanya pembilangnya dijumlah, penyebutnya dikali.
    const multipliedDenominator = frac(sumNumerator, denominator * denominator);

    const distractors = padDistractors(
      rng,
      correct,
      [addedBoth, addedDenominator, multipliedDenominator],
      difficulty
    );

    const { options, correctId } = buildChoices(rng, correct, distractors);

    // Bila hasilnya dapat disederhanakan, sebutkan di pembahasan — anak perlu
    // tahu bahwa jawaban belum tentu bentuk paling sederhana.
    const g = gcd(sumNumerator, denominator);
    const simplifyNote =
      g > 1
        ? ` Hasil ${frac(sumNumerator, denominator)} masih dapat disederhanakan ` +
          `menjadi ${frac(sumNumerator / g, denominator / g)}.`
        : "";

    return {
      question: {
        id: `mtk4-pecahan-jumlah-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        // Pada tingkat sulit, soal disajikan sebagai cerita: anak harus
        // mengenali sendiri bahwa situasinya adalah penjumlahan pecahan.
        // Kemampuan itu tidak terukur oleh soal hitungan telanjang.
        prompt:
          difficulty >= 4 && rng.chance(0.5)
            ? `${konteks.pelaku} memakai ${frac(a, denominator)} ${konteks.satuan}, ` +
              `lalu memakai lagi ${frac(b, denominator)} ${konteks.satuan}. ` +
              `Berapa ${konteks.satuan} yang dipakai seluruhnya?`
            : `${frac(a, denominator)} + ${frac(b, denominator)} = ?`,
        options,
        objectiveId: "mtk-4-pecahan-operasi",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Penyebutnya sudah sama, yaitu ${denominator}, sehingga yang ` +
          `dijumlahkan hanya pembilangnya: ${a} + ${b} = ${sumNumerator}. ` +
          `Hasilnya ${correct}. Penyebut TIDAK ikut dijumlahkan, karena ` +
          `penyebut menunjukkan besar tiap bagian, bukan banyaknya bagian.` +
          simplifyNote,
        hint:
          `Penyebutnya sama, jadi cukup jumlahkan angka atasnya. Angka bawah ` +
          `tetap.`,
      },
      key: { questionId: `mtk4-pecahan-jumlah-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KELUARGA 5: PENGURANGAN PECAHAN BERPENYEBUT SAMA
// ============================================================

const pecahanKurang: QuestionFamily = {
  id: "mtk4-pecahan-kurang",
  subjectId: "matematika",
  grade: 4,
  objectiveId: "mtk-4-pecahan-operasi",
  type: "multiple_choice",
  count: 45,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Pengurangan menuntut penyebut minimal 3. Dengan penyebut 2 hanya ada satu
    // pembilang yang sah (1), sehingga tidak mungkin menyusun pengurangan yang
    // hasilnya positif — dan memaksakannya membuat rentang angka menjadi
    // terbalik.
    const denominator = Math.max(3, rng.pick(denominatorsFor(difficulty)));

    // Pastikan hasilnya positif: a harus lebih besar dari b.
    const a = rng.range(2, denominator - 1);
    const b = rng.range(1, a - 1);

    const diffNumerator = a - b;
    const correct = frac(diffNumerator, denominator);

    // Pengecoh dibangun dari kesalahan yang wajar saat mengurangkan pecahan:
    // menjumlahkan pembilang alih-alih mengurangkan, memakai pembilang pertama
    // apa adanya, dan membalik urutan pengurangan.
    const distractors = padDistractors(
      rng,
      correct,
      [
        frac(a + b, denominator),
        frac(a, denominator),
        frac(diffNumerator + 1, denominator),
      ],
      difficulty
    );

    const { options, correctId } = buildChoices(rng, correct, distractors);

    const g = gcd(diffNumerator, denominator);
    const simplifyNote =
      g > 1
        ? ` Hasil ${frac(diffNumerator, denominator)} dapat disederhanakan ` +
          `menjadi ${frac(diffNumerator / g, denominator / g)}.`
        : "";

    return {
      question: {
        id: `mtk4-pecahan-kurang-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt: `${frac(a, denominator)} − ${frac(b, denominator)} = ?`,
        options,
        objectiveId: "mtk-4-pecahan-operasi",
        subjectId: "matematika",
        grade: 4,
        explanation:
          `Penyebutnya sama, yaitu ${denominator}, sehingga yang dikurangkan ` +
          `hanya pembilangnya: ${a} − ${b} = ${diffNumerator}. Hasilnya ` +
          `${correct}. Penyebut tetap, karena besar tiap bagiannya tidak ` +
          `berubah.` +
          simplifyNote,
        hint:
          `Penyebutnya sama, jadi kurangkan angka atasnya saja. Angka bawah ` +
          `tetap.`,
      },
      key: { questionId: `mtk4-pecahan-kurang-${index + 1}`, correctOptionId: correctId },
    };
  },
};

export const PECAHAN_FAMILIES: readonly QuestionFamily[] = [
  pecahanSenilai,
  pecahanSederhana,
  pecahanBandingkan,
  pecahanJumlah,
  pecahanKurang,
];
