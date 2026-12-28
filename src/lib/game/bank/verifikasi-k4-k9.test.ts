/**
 * VERIFIKASI BANK MATEMATIKA KELAS 4–9.
 *
 * ============================================================
 * MENGAPA BERKAS INI MENGHITUNG ULANG JAWABANNYA SENDIRI
 * ============================================================
 *
 * Pemeriksaan yang hanya memastikan "ada empat pilihan dan ada kunci" TIDAK
 * akan menangkap kesalahan yang paling berbahaya pada bank soal: jawaban yang
 * salah tetapi tampak wajar.
 *
 * Dua kesalahan seperti itu benar-benar terjadi saat bank ini dibangun:
 *
 *   1. Volume kerucut dihitung dengan r sebagai tinggi, padahal tingginya 3r.
 *      Jawabannya menjadi sepertiga dari yang seharusnya, DAN pembahasannya
 *      menyatakan persamaan yang keliru — anak yang membacanya belajar hal
 *      yang salah.
 *
 *   2. Titik puncak fungsi kuadrat dihitung dengan tanda yang terbalik.
 *      SELURUH 33 soal titik puncak memberi nilai y yang berlawanan dengan
 *      kenyataan: untuk parabola yang membuka ke atas dan jelas punya nilai
 *      minimum, kuncinya menulis nilai positif. Anak yang menjawab benar
 *      menurut matematika justru dinyatakan salah.
 *
 * Keduanya lolos dari pemeriksaan struktural. Yang menangkapnya adalah tes
 * yang MENGHITUNG ULANG jawabannya dari soalnya — dan itulah yang dilakukan
 * berkas ini untuk setiap keluarga soal yang dapat diverifikasi.
 */

import { describe, expect, it } from "vitest";
import { assembleBank } from "@/lib/game/bank/assemble";
import { MATEMATIKA_K5_FAMILIES } from "@/lib/game/bank/families/matematika-k5";
import { MATEMATIKA_K6_FAMILIES } from "@/lib/game/bank/families/matematika-k6";
import { MATEMATIKA_K7_FAMILIES } from "@/lib/game/bank/families/matematika-k7";
import { MATEMATIKA_K8_FAMILIES } from "@/lib/game/bank/families/matematika-k8";
import { MATEMATIKA_K9_FAMILIES } from "@/lib/game/bank/families/matematika-k9";
import {
  MATEMATIKA_COUNT,
  MATEMATIKA_COUNT_BY_GRADE,
  MATEMATIKA_QUESTIONS,
  MATEMATIKA_EXPLANATIONS,
} from "@/lib/game/bank/matematika";
import type { BankEntry } from "@/lib/game/bank/types";
import { BUILT_IN_QUESTIONS, findAnswerKey } from "@/lib/game/question-pool.server";
import { objectivePhrase } from "@/lib/game/objectives";
import { selectQuestionPool } from "@/lib/game/question-pool.server";
import { SUBJECTS } from "@/lib/curriculum/framework";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";

/**
 * Membaca angka bergaya Indonesia ("1.234,5") menjadi bilangan.
 *
 * Dua hal yang wajib ditangani, dan keduanya pernah membuat tes ini memberi
 * hasil yang menyesatkan:
 *
 *   1. Bank soal memakai MINUS TIPOGRAFIS (U+2212, "−"), bukan tanda hubung
 *      ASCII ("-"). `Number("−6")` adalah NaN, sehingga setiap jawaban
 *      negatif tampak salah — padahal banknya benar dan TESNYA yang keliru.
 *
 *   2. Titik adalah PEMISAH RIBUAN dalam bahasa Indonesia, bukan tanda
 *      desimal. Membuang semua titik tanpa pandang bulu akan membaca "1.188"
 *      sebagai 1188 dengan benar, tetapi juga membaca "0.25" sebagai 25.
 *      Karena itu titik hanya dibuang bila ia benar-benar pola ribuan
 *      (diikuti tepat tiga angka).
 */
function bacaAngka(teks: string): number {
  const bersih = teks.replace(/−/g, "-").trim();
  return Number(
    bersih
      .replace(/\.(?=\d{3}\b)/g, "") // titik pemisah ribuan
      .replace(",", ".")
  );
}

/**
 * Apakah teks memuat desimal yang ditulis dengan TITIK?
 *
 * Dipakai untuk memastikan pembahasan tidak mencampur gaya penulisan.
 * Pemeriksaannya harus cermat: "1.188" adalah ribuan yang sah, sedangkan
 * "392.86" adalah desimal bergaya asing yang tidak boleh muncul di teks
 * berbahasa Indonesia.
 */
function adaDesimalBertitik(teks: string): boolean {
  return /\d\.\d{1,2}\b/.test(teks);
}

/** Jawaban benar sebuah soal, sebagai teks. */
function jawabanBenar(entry: BankEntry): string {
  if (entry.key.correctOptionId === null) {
    return entry.key.acceptedAnswers?.[0] ?? "";
  }
  return (
    entry.question.options.find((o) => o.id === entry.key.correctOptionId)?.text ?? ""
  );
}

/** Memastikan kunci yang ditulis memang ada di antara pilihannya. */
function kunciAdaDiPilihan(entry: BankEntry): boolean {
  if (entry.question.type === "short_answer") return true;
  return entry.question.options.some((o) => o.id === entry.key.correctOptionId);
}

describe("bank Matematika kelas 4–9", () => {
  it("setiap jenjang 4–9 terisi cukup soal untuk satu sesi penuh", () => {
    // Sesi terpanjang meminta 20 soal. Sebuah jenjang dengan kurang dari itu
    // akan mengulang soal, dan pengulangan membuat skor menyesatkan.
    for (const grade of [4, 5, 6, 7, 8, 9]) {
      expect(
        MATEMATIKA_COUNT_BY_GRADE[grade],
        `kelas ${grade} hanya punya ${MATEMATIKA_COUNT_BY_GRADE[grade]} soal`
      ).toBeGreaterThanOrEqual(20);
    }
  });

  it("bank berisi lebih dari dua ribu soal", () => {
    expect(MATEMATIKA_COUNT).toBeGreaterThan(2000);
    expect(MATEMATIKA_QUESTIONS.length).toBe(MATEMATIKA_COUNT);
  });

  it("setiap soal punya pembahasan dan petunjuk", () => {
    const tanpaPembahasan = MATEMATIKA_QUESTIONS.filter((q) => {
      const teks = MATEMATIKA_EXPLANATIONS[q.id];
      return !teks || teks.explanation.length < 20 || teks.hint.length < 5;
    });
    expect(tanpaPembahasan.map((q) => q.id).slice(0, 5)).toEqual([]);
  });

  it("setiap soal tercatat pada mata pelajaran yang benar", () => {
    // Pernah terjadi: penyusun soal menuliskan "bahasa-indonesia" secara tetap,
    // sehingga 60 soal Bahasa Inggris tercatat sebagai soal Bahasa Indonesia.
    // Karena pemilihan soal per sesi menyaring menurut mata pelajaran, soal
    // Bahasa Inggris TIDAK PERNAH MUNCUL sama sekali — dan tidak ada yang
    // menyadarinya, karena banknya tetap terlihat penuh.
    //
    // Pemeriksaan ini memastikan setiap soal muncul pada mata pelajaran yang
    // dimaksud, dengan mencocokkan awalan id-nya.
    const AWALAN: Readonly<Record<string, string>> = {
      mtk: "matematika",
      bi: "bahasa-indonesia",
      eng: "bahasa-inggris",
      ipa: "ipa",
      ips: "ips",
      ipas: "ipas",
    };

    const salah = BUILT_IN_QUESTIONS.filter((q) => {
      const awalan = q.id.split("-")[0] ?? "";
      const seharusnya = AWALAN[awalan];
      return seharusnya !== undefined && q.subjectId !== seharusnya;
    });

    expect(
      salah.map((q) => `${q.id} tercatat sebagai ${q.subjectId}`).slice(0, 5)
    ).toEqual([]);
  });

  it("SETIAP kombinasi mapel dan jenjang yang didukung kurikulum punya soal", () => {
    // Pernah terjadi: kolam soal untuk sejumlah kombinasi kosong, sehingga
    // aturan cadangan menyajikan soal dari jenjang lain — mapelnya benar,
    // tetapi tingkatnya meleset. Anak kelas 5 mendapat soal kelas 8, dan
    // tidak ada yang menyadarinya karena permainannya tetap berjalan.
    //
    // Pemeriksaan ini menelusuri SETIAP kombinasi yang didukung kurikulum,
    // bukan hanya yang kebetulan terisi.
    const FASE_JENJANG: Readonly<Record<number, string>> = {
      4: "B",
      5: "C",
      6: "C",
      7: "D",
      8: "E",
      9: "F",
    };

    const kosong: string[] = [];
    for (const subject of SUBJECTS) {
      for (const grade of [4, 5, 6, 7, 8, 9]) {
        // Kombinasi yang tidak diajarkan kurikulum memang tidak perlu soal.
        if (!subject.phases.includes(FASE_JENJANG[grade] as never)) continue;

        const kolam = selectQuestionPool([], { grade, subjectId: subject.id });
        const tepat = kolam.filter(
          (q) => q.grade === grade && q.subjectId === subject.id
        ).length;
        if (tepat === 0) kosong.push(`${subject.name} kelas ${grade}`);
      }
    }

    expect(kosong).toEqual([]);
  });

  it("SETIAP mapel yang ditawarkan menghasilkan soal mapel itu sendiri", () => {
    // Pernah terjadi: pemain memilih Bahasa Indonesia, lalu mendapat soal
    // matematika. Penyebabnya penyaring mapel hanya memeriksa keabsahan
    // menurut kurikulum, sehingga mapel yang sah tetapi belum berisi soal
    // tetap diterima — lalu pemilihan soal turun ke aturan cadangan dan
    // menyajikan soal dari mapel LAIN.
    //
    // Pemeriksaan ini menelusuri setiap mapel yang BENAR-BENAR ditawarkan ke
    // pemain, sehingga janji "pilih mapel ini, dapat soal mapel ini" tidak
    // dapat dilanggar tanpa ketahuan.
    for (const grade of [4, 5, 6, 7, 8, 9]) {
      for (const option of getPlayableSubjects(grade)) {
        const pool = selectQuestionPool([], { grade, subjectId: option.id });

        const mapelLain = pool.filter((q) => q.subjectId !== option.id);
        const jenjangLain = pool.filter((q) => q.grade !== grade);

        expect(
          mapelLain.map((q) => q.id),
          `${option.name} kelas ${grade} memuat soal mapel lain`
        ).toEqual([]);
        expect(
          jenjangLain.map((q) => q.id),
          `${option.name} kelas ${grade} memuat soal jenjang lain`
        ).toEqual([]);
      }
    }
  });

  it("SETIAP tujuan pembelajaran punya deskripsi", () => {
    // Deskripsi tujuan dipakai menyusun kalimat umpan balik setelah anak
    // menjawab. Tanpa deskripsinya, umpan balik itu tampil kosong — dan anak
    // tidak diberi tahu apa yang sebenarnya sedang diuji.
    const hilang = [
      ...new Set(
        BUILT_IN_QUESTIONS.filter((q) => !objectivePhrase(q.objectiveId)).map(
          (q) => q.objectiveId
        )
      ),
    ];

    expect(hilang).toEqual([]);
  });

  it("SETIAP soal punya kunci jawaban yang terdaftar", () => {
    // Pernah terjadi: soal kelas 5–9 disambungkan ke sumber soal, tetapi
    // kuncinya tidak pernah didaftarkan — 1.415 soal tampil dan dapat dijawab
    // anak, tetapi setiap jawaban dinilai "tidak ada kunci". Soal yang tidak
    // dapat dinilai lebih buruk daripada soal yang tidak ada: anak
    // mengerjakannya dengan sungguh-sungguh, lalu tidak diberi tahu apa pun.
    //
    // Pemeriksaan ini menjaganya di tingkat SELURUH bank, sehingga mata
    // pelajaran berikutnya tidak dapat mengulangi kekeliruan yang sama.
    const tanpaKunci = MATEMATIKA_QUESTIONS.filter((q) => !findAnswerKey(q.id));
    expect(tanpaKunci.map((q) => q.id).slice(0, 5)).toEqual([]);
  });

  it("kunci jawaban selalu ada di antara pilihan yang ditawarkan", () => {
    // Kunci yang menunjuk pilihan tidak ada membuat soal mustahil dijawab
    // benar — anak dapat memilih dengan tepat dan tetap dinyatakan salah.
    const semua = [
      ...MATEMATIKA_K5_FAMILIES,
      ...MATEMATIKA_K6_FAMILIES,
      ...MATEMATIKA_K7_FAMILIES,
      ...MATEMATIKA_K8_FAMILIES,
      ...MATEMATIKA_K9_FAMILIES,
    ];
    const bank = assembleBank(semua);
    const rusak = bank.entries.filter((e) => !kunciAdaDiPilihan(e));
    expect(rusak.map((e) => e.question.id).slice(0, 5)).toEqual([]);
  });

  it("tidak ada pilihan jawaban yang berbentuk sampah", () => {
    // Mekanisme cadangan pernah menghasilkan pilihan seperti "⁴8" — sisa dari
    // menempelkan angka baru di belakang pangkat. Bagi anak, pilihan seperti
    // itu tidak berarti apa pun dan langsung tampak sebagai soal yang rusak.
    const bank = assembleBank([
      ...MATEMATIKA_K5_FAMILIES,
      ...MATEMATIKA_K6_FAMILIES,
      ...MATEMATIKA_K7_FAMILIES,
      ...MATEMATIKA_K8_FAMILIES,
      ...MATEMATIKA_K9_FAMILIES,
    ]);
    const rusak = bank.entries.filter((e) =>
      e.question.options.some(
        (o) =>
          !o.text ||
          o.text.includes("NaN") ||
          o.text.includes("undefined") ||
          // Berawalan pangkat hanya sah bila SELURUH pilihannya berbentuk
          // pangkat — itu memang jawaban yang diharapkan.
          (/^[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(o.text) &&
            !e.question.options.every((x) => /^\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(x.text)))
      )
    );
    expect(rusak.map((e) => `${e.question.id}: ${e.question.options.map((o) => o.text).join("|")}`).slice(0, 5)).toEqual([]);
  });

  it("tanda minus dan angka nol ditulis SERAGAM di seluruh bank", () => {
    // Dua kekeliruan penulisan yang pernah lolos ke soal yang dibaca anak:
    //
    //   1. Satu soal berbunyi "7x − 6 = -27" — minus tipografis dan tanda
    //      hubung ASCII bercampur dalam satu baris. Anak yang sedang belajar
    //      membaca lambang bilangan justru diajari keduanya boleh ditukar.
    //
    //   2. Pilihan jawaban berbunyi "-0" — muncul karena `String(-0)` memberi
    //      "0" tetapi `(-0).toLocaleString("id-ID")` memberi "-0". Pilihan
    //      itu tidak berarti apa pun dan langsung tampak sebagai soal rusak.
    //
    // Keduanya kini dicegah di perakit bank, sehingga pola soal baru pun
    // otomatis patuh. Tes ini memastikan pencegahan itu tetap bekerja.
    const bank = assembleBank([
      ...MATEMATIKA_K5_FAMILIES,
      ...MATEMATIKA_K6_FAMILIES,
      ...MATEMATIKA_K7_FAMILIES,
      ...MATEMATIKA_K8_FAMILIES,
      ...MATEMATIKA_K9_FAMILIES,
    ]);

    // Tanda hubung yang SAH adalah yang menyambung kata ("ke-3", "se-"), atau
    // yang berada di dalam kata. Yang tidak sah adalah tanda hubung yang
    // berdiri sendiri sebagai tanda negatif di depan angka.
    const minusSalah = (teks: string): boolean =>
      /(?:^|[\s(=+×:>])-\d/.test(teks) && !/ke-\d/.test(teks);

    const cacat: string[] = [];
    for (const e of bank.entries) {
      const bidang = [e.question.prompt, e.question.explanation, e.question.hint];
      if (bidang.some(minusSalah)) cacat.push(`${e.question.id}:minus`);
      if (e.question.options.some((o) => minusSalah(o.text))) {
        cacat.push(`${e.question.id}:minus-opsi`);
      }
      if (e.question.options.some((o) => /−?0(?![\d,.])/.test(o.text) && /−0/.test(o.text))) {
        cacat.push(`${e.question.id}:nol-negatif`);
      }
    }
    expect(cacat.slice(0, 5)).toEqual([]);
  });

  it("soal pilihan ganda selalu punya empat pilihan yang berbeda", () => {
    const bank = assembleBank([
      ...MATEMATIKA_K5_FAMILIES,
      ...MATEMATIKA_K6_FAMILIES,
      ...MATEMATIKA_K7_FAMILIES,
      ...MATEMATIKA_K8_FAMILIES,
      ...MATEMATIKA_K9_FAMILIES,
    ]);
    const cacat = bank.entries.filter((e) => {
      if (e.question.type === "short_answer") return false;
      const teks = e.question.options.map((o) => o.text);
      return teks.length !== 4 || new Set(teks).size !== 4;
    });
    expect(cacat.map((e) => e.question.id).slice(0, 5)).toEqual([]);
  });
});

describe("verifikasi matematika kelas 5 — desimal dan persen", () => {
  const bank = assembleBank(MATEMATIKA_K5_FAMILIES);

  it("penjumlahan dan pengurangan desimal benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^([\d.,]+) ([+−]) ([\d.,]+) = \?$/);
      if (!m) continue;
      const a = bacaAngka(m[1]!);
      const b = bacaAngka(m[3]!);
      const harusnya = m[2] === "+" ? a + b : a - b;
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("perkalian desimal menempatkan koma dengan benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^([\d.,]+) × (\d+) = \?$/);
      if (!m) continue;
      const harusnya = bacaAngka(m[1]!) * Number(m[2]!);
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("persen dari suatu bilangan benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^Berapakah (\d+)% dari ([\d.]+)\?$/);
      if (!m) continue;
      const harusnya = (Number(m[1]!) / 100) * bacaAngka(m[2]!);
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.05) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("mencari bilangan asal dari persen benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^([\d.]+) adalah (\d+)% dari bilangan berapa\?$/);
      if (!m) continue;
      const harusnya = bacaAngka(m[1]!) / (Number(m[2]!) / 100);
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.05) salah += 1;
    }
    expect(salah).toBe(0);
  });
});

describe("verifikasi matematika kelas 6 — bilangan bulat dan bangun ruang", () => {
  const bank = assembleBank(MATEMATIKA_K6_FAMILIES);

  it("volume kubus dan balok benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const kubus = e.question.prompt.match(/rusuk (\d+) cm\. Berapakah volumenya/);
      if (kubus) {
        const s = Number(kubus[1]!);
        if (bacaAngka(jawabanBenar(e)) !== s ** 3) salah += 1;
        continue;
      }
      const balok = e.question.prompt.match(
        /panjang (\d+) cm, lebar (\d+) cm, dan tinggi (\d+) cm/
      );
      if (balok) {
        const harusnya = Number(balok[1]!) * Number(balok[2]!) * Number(balok[3]!);
        if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
      }
    }
    expect(salah).toBe(0);
  });

  it("volume kerucut memakai TINGGI, bukan jari-jari", () => {
    // Kesalahan yang pernah terjadi: memakai r sebagai tinggi, padahal
    // tingginya 3r. Jawabannya menjadi sepertiga dari yang seharusnya, dan
    // pembahasannya ikut salah.
    let salah = 0;
    let diperiksa = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(
        /jari-jari (\d+) cm dan tinggi (\d+) cm\. Berapakah volumenya\? \(π = ([^)]+)\)/
      );
      if (!m) continue;
      diperiksa += 1;
      const r = Number(m[1]!);
      const t = Number(m[2]!);
      const phi = m[3] === "22/7" ? 22 / 7 : 3.14;
      const harusnya = (1 / 3) * phi * r * r * t;

      const kunci = bacaAngka(jawabanBenar(e));
      if (Math.abs(kunci - harusnya) > 0.05) salah += 1;

      // Pembahasan HARUS menyebut hasil yang sama dengan kuncinya. Pernah
      // terjadi pembahasan menyatakan persamaan yang tidak menghasilkan
      // kuncinya sendiri.
      const angkaRapi = harusnya.toLocaleString("id-ID", { maximumFractionDigits: 2 });
      if (!e.question.explanation.includes(angkaRapi)) salah += 1;
    }
    expect(diperiksa).toBeGreaterThan(5);
    expect(salah).toBe(0);
  });

  it("urutan operasi campuran benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^(\d+) \+ (\d+) × (\d+) = \?$/);
      if (!m) continue;
      const harusnya = Number(m[1]!) + Number(m[2]!) * Number(m[3]!);
      if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("pembahasan tidak pernah memakai titik sebagai tanda desimal", () => {
    // Anak membaca "392,86" pada pilihan dan "392.86" pada pembahasan untuk
    // bilangan yang sama — dua penulisan berbeda membingungkan, dan pada
    // pelajaran tentang aturan penulisan bilangan itu mengajarkan hal salah.
    const cacat = bank.entries.filter((e) => adaDesimalBertitik(e.question.explanation));
    expect(cacat.map((e) => e.question.id).slice(0, 5)).toEqual([]);
  });
});

describe("verifikasi matematika kelas 7 — bilangan bulat dan aljabar", () => {
  const bank = assembleBank(MATEMATIKA_K7_FAMILIES);

  it("pengurangan bilangan bulat benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/^(−?[\d.]+) − (−?[\d.]+) = \?$/);
      if (!m) continue;
      const harusnya = bacaAngka(m[1]!) - bacaAngka(m[2]!);
      if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("perkalian dan pembagian bilangan bulat menghormati aturan tanda", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const kali = e.question.prompt.match(/^(−?[\d.]+) × (−?[\d.]+) = \?$/);
      if (kali) {
        const harusnya = bacaAngka(kali[1]!) * bacaAngka(kali[2]!);
        if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
        continue;
      }
      const bagi = e.question.prompt.match(/^(−?[\d.]+) : (−?[\d.]+) = \?$/);
      if (bagi) {
        const harusnya = bacaAngka(bagi[1]!) / bacaAngka(bagi[2]!);
        if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
      }
    }
    expect(salah).toBe(0);
  });

  it("substitusi nilai ke bentuk aljabar benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/nilai (\d+)x ([+−]) (\d+) bila x = (−?\d+)/);
      // Nilai x dapat berupa minus tipografis; bacaAngka menanganinya.
      if (!m) continue;
      const a = Number(m[1]!);
      const c = m[2] === "+" ? Number(m[3]!) : -Number(m[3]!);
      const x = bacaAngka(m[4]!);
      const harusnya = a * x + c;
      if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
    }
    expect(salah).toBe(0);
  });
});

describe("verifikasi matematika kelas 8 — persamaan, Pythagoras, statistika", () => {
  const bank = assembleBank(MATEMATIKA_K8_FAMILIES);

  it("penyelesaian persamaan linear benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/persamaan (\d+)x ([+−]) (\d+) = (\d+)\./);
      if (!m) continue;
      const a = Number(m[1]!);
      const b = m[2] === "+" ? Number(m[3]!) : -Number(m[3]!);
      const kanan = Number(m[4]!);
      const harusnya = (kanan - b) / a;
      if (bacaAngka(jawabanBenar(e)) !== harusnya) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("teorema Pythagoras benar untuk KETIGA arah pencarian", () => {
    let salah = 0;
    let diperiksa = 0;
    for (const e of bank.entries) {
      const miring = e.question.prompt.match(
        /sisi tegak (\d+) cm dan (\d+) cm\. Berapakah panjang sisi miringnya\?/
      );
      if (miring) {
        diperiksa += 1;
        const harusnya = Math.sqrt(Number(miring[1]!) ** 2 + Number(miring[2]!) ** 2);
        if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
        continue;
      }
      const tegak = e.question.prompt.match(
        /sisi miring (\d+) cm dan salah satu sisi tegaknya (\d+) cm/
      );
      if (tegak) {
        diperiksa += 1;
        const harusnya = Math.sqrt(Number(tegak[1]!) ** 2 - Number(tegak[2]!) ** 2);
        if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
      }
    }
    expect(diperiksa).toBeGreaterThan(10);
    expect(salah).toBe(0);
  });

  it("rata-rata dan median benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/data berikut: ([\d, ]+)\. Berapakah (rata-ratanya|mediannya)\?/);
      if (!m) continue;
      const data = m[1]!.split(",").map((v) => Number(v.trim()));
      const harusnya =
        m[2] === "rata-ratanya"
          ? data.reduce((s, v) => s + v, 0) / data.length
          : [...data].sort((x, y) => x - y)[Math.floor(data.length / 2)]!;
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("modus benar-benar nilai yang paling sering muncul", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/data berikut: ([\d, ]+)\. Berapakah modusnya\?/);
      if (!m) continue;
      const data = m[1]!.split(",").map((v) => Number(v.trim()));
      const frek = new Map<number, number>();
      for (const v of data) frek.set(v, (frek.get(v) ?? 0) + 1);
      const maks = Math.max(...frek.values());
      const modusBenar = [...frek.entries()]
        .filter(([, f]) => f === maks)
        .map(([v]) => v)
        .sort((x, y) => x - y)[0]!;
      if (bacaAngka(jawabanBenar(e)) !== modusBenar) salah += 1;
    }
    expect(salah).toBe(0);
  });
});

describe("verifikasi matematika kelas 9 — pangkat, kuadrat, kesebangunan", () => {
  const bank = assembleBank(MATEMATIKA_K9_FAMILIES);

  it("sifat pangkat benar untuk perkalian, pembagian, dan pangkat-dipangkatkan", () => {
    const atas: Record<string, number> = {
      "⁰": 0, "¹": 1, "²": 2, "³": 3, "⁴": 4,
      "⁵": 5, "⁶": 6, "⁷": 7, "⁸": 8, "⁹": 9,
    };
    const bacaPangkat = (teks: string) => {
      const basis = Number(teks.match(/^\d+/)?.[0] ?? "0");
      const eks = [...(teks.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/)?.[0] ?? "")]
        .map((c) => atas[c] ?? 0)
        .join("");
      return basis ** Number(eks);
    };

    let salah = 0;
    let diperiksa = 0;
    for (const e of bank.entries) {
      // Jawaban soal pangkat dapat berupa PANGKAT ("7¹⁵"), bukan angka biasa.
      // Karena itu perbandingannya memakai bacaPangkat — memakai bacaAngka
      // akan menghasilkan NaN dan menandai seluruh soal benar sebagai salah.
      const kali = e.question.prompt.match(/^([⁰¹²³⁴⁵⁶⁷⁸⁹\d]+) × ([⁰¹²³⁴⁵⁶⁷⁸⁹\d]+) = \?$/);
      if (kali) {
        diperiksa += 1;
        const harusnya = bacaPangkat(kali[1]!) * bacaPangkat(kali[2]!);
        if (bacaPangkat(jawabanBenar(e)) !== harusnya) salah += 1;
        continue;
      }
      const bagi = e.question.prompt.match(/^([⁰¹²³⁴⁵⁶⁷⁸⁹\d]+) : ([⁰¹²³⁴⁵⁶⁷⁸⁹\d]+) = \?$/);
      if (bagi) {
        diperiksa += 1;
        const harusnya = bacaPangkat(bagi[1]!) / bacaPangkat(bagi[2]!);
        if (bacaPangkat(jawabanBenar(e)) !== harusnya) salah += 1;
      }
    }
    expect(diperiksa).toBeGreaterThan(5);
    expect(salah).toBe(0);
  });

  it("akar-akar persamaan kuadrat benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/persamaan x² ([+−]) (\d+)x ([+−]) (\d+) = 0 adalah\?/);
      if (!m) continue;
      const b = m[1] === "+" ? Number(m[2]!) : -Number(m[2]!);
      const c = m[3] === "+" ? Number(m[4]!) : -Number(m[4]!);
      const diskriminan = b * b - 4 * c;
      if (diskriminan < 0) {
        salah += 1;
        continue;
      }
      const p = (-b + Math.sqrt(diskriminan)) / 2;
      const q = (-b - Math.sqrt(diskriminan)) / 2;
      const kunci = jawabanBenar(e);
      const angka = kunci.split(" dan ").map((v) => bacaAngka(v)).sort((x, y) => x - y);
      const harusnya = [p, q].sort((x, y) => x - y);
      if (angka[0] !== harusnya[0] || angka[1] !== harusnya[1]) salah += 1;
    }
    expect(salah).toBe(0);
  });

  it("titik puncak fungsi kuadrat punya TANDA yang benar", () => {
    // Kesalahan yang pernah terjadi: tanda terbalik pada SELURUH 33 soal.
    // Untuk parabola yang membuka ke atas, nilai puncaknya adalah MINIMUM —
    // jadi bila persamaannya memotong sumbu x, y puncaknya harus negatif.
    let salah = 0;
    let diperiksa = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/grafik y = x² ([+−]) (\d+)x ([+−]) (\d+)\?/);
      if (!m) continue;
      diperiksa += 1;
      const b = m[1] === "+" ? Number(m[2]!) : -Number(m[2]!);
      const c = m[3] === "+" ? Number(m[4]!) : -Number(m[4]!);
      const xp = -b / 2;
      const yp = xp * xp + b * xp + c;

      const kunci = jawabanBenar(e).replace(/[()]/g, "").split("; ");
      const yKunci = bacaAngka(kunci[1]!);
      if (Math.abs(yKunci - yp) > 0.02) salah += 1;
    }
    expect(diperiksa).toBeGreaterThan(5);
    expect(salah).toBe(0);
  });

  it("skala peta mengubah satuan cm ke km dengan benar", () => {
    let salah = 0;
    for (const e of bank.entries) {
      const m = e.question.prompt.match(/skala 1 : ([\d.]+), jarak dua kota tergambar (\d+) cm/);
      if (!m) continue;
      const skala = bacaAngka(m[1]!);
      const cm = Number(m[2]!);
      const harusnya = (cm * skala) / 100000;
      if (Math.abs(bacaAngka(jawabanBenar(e)) - harusnya) > 0.02) salah += 1;
    }
    expect(salah).toBe(0);
  });
});
