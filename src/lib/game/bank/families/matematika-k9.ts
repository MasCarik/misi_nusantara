/**
 * POLA SOAL MATEMATIKA KELAS 9 — PERPANGKATAN, FUNGSI KUADRAT, KESEBANGUNAN.
 *
 * Melayani tujuan:
 *   mtk-9-perpangkatan   — bilangan berpangkat dan bentuk akar
 *   mtk-9-fungsi-kuadrat — fungsi kuadrat
 *   mtk-9-kesebangunan   — kesebangunan dan kekongruenan
 *
 * MENGAPA JENJANG INI MENUNTUT CARA BERPIKIR YANG BERBEDA:
 * Di jenjang sebelumnya, jawaban dapat diperoleh dengan menghitung langsung.
 * Di sini, banyak soal lebih cepat diselesaikan dengan MEMANFAATKAN SIFAT
 * (mis. 2⁵ × 2³ = 2⁸, bukan menghitung 32 × 8). Anak yang selalu menghitung
 * langsung akan kehabisan waktu dan gagal pada pangkat besar. Karena itu
 * pembahasan di berkas ini selalu menunjukkan sifat yang dipakai, bukan hanya
 * hasil akhirnya.
 */

import type { BankEntry, QuestionFamily } from "../types";
import { choices, choicesPangkat } from "../choices";

function n(value: number): string {
  // `(-0).toLocaleString("id-ID")` menghasilkan "-0", sedangkan
  // `String(-0)` menghasilkan "0". Perbedaan itu memunculkan pilihan jawaban
  // berbunyi "-0" pada soal yang jawabannya nol — pilihan yang tidak berarti
  // apa pun, dan bila jawaban benarnya "0", keduanya menjadi kembar.
  if (value === 0) return "0";
  return value.toLocaleString("id-ID");
}

function des(value: number): string {
  if (value === 0) return "0";
  return value.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

/** Menulis pangkat dengan angka atas yang sesungguhnya, bukan tanda ^. */
const SUPERSCRIPT: Readonly<Record<string, string>> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};

function pangkat(basis: number | string, eksponen: number): string {
  const e = String(eksponen)
    .split("")
    .map((c) => SUPERSCRIPT[c] ?? c)
    .join("");
  return `${basis}${e}`;
}


// ============================================================
// BILANGAN BERPANGKAT DAN BENTUK AKAR
// ============================================================

const perpangkatan: QuestionFamily = {
  id: "mtk9-perpangkatan",
  subjectId: "matematika",
  grade: 9,
  objectiveId: "mtk-9-perpangkatan",
  type: "multiple_choice",
  count: 80,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bentuk = rng.int(difficulty <= 2 ? 3 : 4);

    let prompt: string;
    let correct: string;
    let pengecoh: string[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      // Perkalian pangkat dengan basis sama → eksponen dijumlahkan.
      const basis = rng.pick([2, 3, 5, 7]);
      const e1 = rng.range(2, difficulty <= 2 ? 5 : 9);
      const e2 = rng.range(2, difficulty <= 2 ? 4 : 8);
      correct = pangkat(basis, e1 + e2);
      prompt = `${pangkat(basis, e1)} × ${pangkat(basis, e2)} = ?`;
      // Pengecoh: mengalikan eksponen — kekeliruan paling sering.
      //
      // PERHATIAN: bila e1 × e2 KEBETULAN sama dengan e1 + e2 (terjadi pada
      // 2 × 2 = 2 + 2), pengecoh itu justru SAMA dengan jawaban benarnya.
      // Bila dibiarkan, ia terbuang saat penyaringan dan jumlah pilihan
      // menjadi kurang — lalu mekanisme cadangan mengisi sisanya dengan
      // sampah seperti "⁴8". Karena itu kesamaan itu diperiksa di sini.
      pengecoh = [
        e1 * e2 === e1 + e2
          ? pangkat(basis, e1 + e2 + 1)
          : pangkat(basis, e1 * e2),
        n(basis ** e1 * basis ** e2),
        pangkat(basis, Math.abs(e1 - e2) === e1 + e2 ? e1 + e2 - 1 : Math.abs(e1 - e2)),
      ];
      explanation =
        `Karena BASISNYA SAMA dan sedang DIKALI, eksponennya DIJUMLAHKAN: ` +
        `${pangkat(basis, e1)} × ${pangkat(basis, e2)} = ${pangkat(basis, e1 + e2)}. ` +
        `Mengalikan eksponennya (menjadi ${pangkat(basis, e1 * e2)}) adalah ` +
        `kekeliruan yang paling sering terjadi — aturan itu berlaku untuk ` +
        `pangkat DIPANGKAT, bukan untuk perkalian.`;
      hint = `Basisnya sama dan dikali, jadi jumlahkan eksponennya.`;
    } else if (bentuk === 1) {
      // Pembagian pangkat dengan basis sama → eksponen dikurangkan.
      const basis = rng.pick([2, 3, 5]);
      const e1 = rng.range(5, difficulty <= 2 ? 8 : 12);
      const e2 = rng.range(2, 4);
      correct = pangkat(basis, e1 - e2);
      prompt = `${pangkat(basis, e1)} : ${pangkat(basis, e2)} = ?`;
      pengecoh = [pangkat(basis, e1 + e2), pangkat(basis, Math.round(e1 / e2)), n(basis ** e1 / basis ** e2)];
      explanation =
        `Karena basisnya sama dan sedang DIBAGI, eksponennya DIKURANGKAN: ` +
        `${pangkat(basis, e1)} : ${pangkat(basis, e2)} = ${pangkat(basis, e1 - e2)}. ` +
        `Perhatikan arahnya — eksponen pembilang dikurangi eksponen penyebut.`;
      hint = `Basisnya sama dan dibagi, jadi kurangkan eksponennya.`;
    } else if (bentuk === 2) {
      // Pangkat dipangkatkan → eksponen dikalikan.
      const basis = rng.pick([2, 3, 5]);
      const e1 = rng.range(2, 4);
      const e2 = rng.range(2, 3);
      correct = pangkat(basis, e1 * e2);
      prompt = `(${pangkat(basis, e1)})${SUPERSCRIPT[String(e2)] ?? e2} = ?`;
      pengecoh = [pangkat(basis, e1 + e2), n(basis ** e1 * e2), pangkat(basis, e1)];
      explanation =
        `Pangkat yang DIPANGKATKAN lagi berarti eksponennya DIKALIKAN: ` +
        `(${pangkat(basis, e1)})${SUPERSCRIPT[String(e2)] ?? e2} = ` +
        `${pangkat(basis, e1 * e2)}. Aturan ini berbeda dari perkalian biasa ` +
        `yang menjumlahkan eksponen.`;
      hint = `Pangkat dipangkatkan berarti eksponennya dikalikan.`;
    } else {
      // Bentuk akar yang dapat disederhanakan.
      const faktor = rng.pick([2, 3, 5, 6, 7]);
      const kuadrat = rng.pick([4, 9, 16, 25]);
      const nilai = faktor * kuadrat;
      correct = `${Math.sqrt(kuadrat)}√${faktor}`;
      prompt = `Bentuk sederhana dari √${nilai} adalah?`;
      pengecoh = [`${faktor}√${kuadrat}`, `√${faktor}`, n(Math.round(Math.sqrt(nilai) * 100) / 100)];
      explanation =
        `Cari faktor kuadrat sempurna di dalam akarnya: √${nilai} = ` +
        `√(${kuadrat} × ${faktor}) = √${kuadrat} × √${faktor} = ` +
        `${Math.sqrt(kuadrat)}√${faktor}. Yang dikeluarkan dari akar adalah ` +
        `AKAR dari faktor kuadratnya, bukan faktornya sendiri — itulah sebabnya ` +
        `${faktor}√${kuadrat} keliru.`;
      hint = `Cari faktor kuadrat sempurna (4, 9, 16, 25, ...) di dalam akarnya.`;
    }

    // Jawaban soal perpangkatan berbentuk PANGKAT ("7⁴"), bukan hasil
    // hitungnya. Cadangan pilihan angka biasa akan menghasilkan sampah seperti
    // "⁴8", jadi di sini dipakai penyusun yang menaikkan EKSPONENNYA.
    const { options, correctId } = choicesPangkat(rng, correct, pengecoh);

    return {
      question: {
        id: `mtk9-perpangkatan-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-9-perpangkatan",
        subjectId: "matematika",
        grade: 9,
        explanation,
        hint,
      },
      key: { questionId: `mtk9-perpangkatan-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// FUNGSI KUADRAT
// ============================================================

const fungsiKuadrat: QuestionFamily = {
  id: "mtk9-fungsi-kuadrat",
  subjectId: "matematika",
  grade: 9,
  objectiveId: "mtk-9-fungsi-kuadrat",
  type: "multiple_choice",
  count: 75,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Akar-akar dibuat bulat, lalu persamaannya disusun dari akar itu. Cara
    // ini menjamin jawabannya rapi — kebalikan dari memilih koefisien acak
    // lalu berharap akarnya bulat.
    const p = rng.range(1, difficulty <= 2 ? 6 : 12) * (rng.chance(0.5) ? -1 : 1);
    let q = rng.range(1, difficulty <= 2 ? 6 : 12) * (rng.chance(0.5) ? -1 : 1);
    while (q === p) q = rng.range(1, 12) * (rng.chance(0.5) ? -1 : 1);

    const b = -(p + q);
    const c = p * q;

    // Bentuk persamaan: x² + bx + c = 0
    const sukuB =
      b === 0 ? "" : b === 1 ? " + x" : b === -1 ? " − x" : b > 0 ? ` + ${b}x` : ` − ${Math.abs(b)}x`;
    const sukuC = c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`;
    const persamaan = `x²${sukuB}${sukuC} = 0`;

    const bentuk = rng.int(difficulty <= 2 ? 2 : 3);

    let prompt: string;
    let correct: string;
    let pengecoh: string[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      correct = `${p} dan ${q}`;
      prompt = `Akar-akar dari persamaan ${persamaan} adalah?`;
      // Pengecoh: lupa membalik tanda — kekeliruan klasik pemfaktoran.
      pengecoh = [
        `${-p} dan ${-q}`,
        `${p} dan ${-q}`,
        `${b} dan ${c}`,
      ];
      explanation =
        `Faktorkan: ${persamaan} menjadi (x ${p > 0 ? "− " + p : "+ " + Math.abs(p)})(x ${q > 0 ? "− " + q : "+ " + Math.abs(q)}) = 0. ` +
        `Akar diperoleh dengan membuat setiap faktor sama dengan nol, sehingga ` +
        `x = ${p} atau x = ${q}. Perhatikan TANDANYA DIBALIK: karena bentuk ` +
        `faktornya (x − akar), maka akar ${p} muncul sebagai ${p > 0 ? "− " + p : "+ " + Math.abs(p)} di dalam kurung.`;
      hint = `Cari dua bilangan yang jika dikali menghasilkan ${c} dan jika dijumlahkan menghasilkan ${b}.`;
    } else if (bentuk === 1) {
      // Titik puncak: x = -b/2a, dengan a = 1.
      const xp = (p + q) / 2;

      // PERHITUNGAN INI PERNAH SALAH, DAN SELURUH SOALNYA IKUT SALAH.
      //
      // Versi pertama menulis `-(xp - p) * (xp - q)` — ada tanda minus di
      // depan yang membalik hasilnya. Akibatnya SELURUH 33 soal titik puncak
      // memberi nilai y dengan tanda yang berlawanan dengan kenyataan: untuk
      // y = x² + 7x − 60 yang membuka ke atas dan jelas punya nilai MINIMUM,
      // kuncinya menulis +72,25 padahal seharusnya −72,25.
      //
      // Anak yang menjawab benar menurut matematika justru dinyatakan salah.
      // Ini jenis kesalahan terburuk pada bank soal: bukan sekadar soal yang
      // sulit, melainkan soal yang MENGAJARKAN hal yang keliru.
      //
      // Rumus yang benar: y = (xp − p)(xp − q), karena y = (x − p)(x − q)
      // adalah bentuk faktornya, dan p, q adalah akar-akarnya.
      const yp = (xp - p) * (xp - q);
      // PEMISAH KOORDINAT MEMAKAI TITIK KOMA, BUKAN KOMA.
      //
      // Versi pertama menulis `(${des(xp)}, ${des(yp)})`, yang menghasilkan
      // "(-5,5, -0,25)". Karena bahasa Indonesia memakai KOMA sebagai tanda
      // desimal, tulisan itu terbaca sebagai TIGA bilangan: −5, 5, dan −0,25.
      // Anak tidak dapat mengetahui mana nilai x dan mana nilai y.
      //
      // Titik koma memisahkan koordinat tanpa bertabrakan dengan koma desimal.
      correct = `(${des(xp)}; ${des(yp)})`;
      prompt = `Berapakah koordinat titik puncak grafik y = ${persamaan.replace(" = 0", "")}?`;
      // Disediakan LEBIH BANYAK pengecoh daripada yang diperlukan.
      //
      // Versi pertama menyediakan tepat tiga, dan itu rapuh: ketika x puncaknya
      // nol (terjadi bila kedua akarnya berlawanan, mis. 1 dan −1), pengecoh
      // `(−xp; yp)` menjadi SAMA dengan jawaban benarnya, tersaring, dan
      // jumlah pilihan menjadi kurang. Menyediakan cadangan membuat keluarga
      // ini tetap utuh pada semua bentuk persamaan.
      pengecoh = [
        `(${des(-xp)}; ${des(yp)})`,
        `(${des(xp)}; ${des(-yp)})`,
        `(${p}; ${q})`,
        `(${des(xp + 1)}; ${des(yp)})`,
        `(${des(xp)}; ${des(yp + 1)})`,
        `(${des(yp)}; ${des(xp)})`, // x dan y tertukar
      ];
      explanation =
        `Titik puncak berada di tengah-tengah antara kedua akarnya. Akarnya ` +
        `${p} dan ${q}, sehingga x puncak = (${p} + ${q}) : 2 = ${des(xp)}. ` +
        `Substitusikan x itu ke persamaannya untuk mendapat y = ${des(yp)}. ` +
        `Jadi titik puncaknya (${des(xp)}; ${des(yp)}) — x dulu, lalu y.`;
      hint = `Titik puncak ada tepat di tengah kedua akarnya.`;
    } else {
      // Menyusun persamaan dari akar yang diketahui.
      correct = persamaan;
      prompt =
        `Persamaan kuadrat yang akar-akarnya ${p} dan ${q} adalah?`;
      const bSalah = p + q;
      const sukuBSalah =
        bSalah === 0 ? "" : bSalah > 0 ? ` + ${bSalah}x` : ` − ${Math.abs(bSalah)}x`;
      pengecoh = [
        `x²${sukuBSalah}${sukuC} = 0`,
        `x²${sukuB}${c > 0 ? ` − ${c}` : ` + ${Math.abs(c)}`} = 0`,
        `x²${sukuBSalah}${c > 0 ? ` − ${c}` : ` + ${Math.abs(c)}`} = 0`,
      ];
      explanation =
        `Bila akarnya ${p} dan ${q}, maka persamaannya (x − (${p}))(x − (${q})) = 0. ` +
        `Dijabarkan menjadi x² − (${p} + ${q})x + (${p} × ${q}) = 0, yaitu ` +
        `${persamaan}. Perhatikan: jumlah akarnya menjadi KOEFISIEN x dengan ` +
        `tanda DIBALIK, dan hasil kalinya menjadi konstanta.`;
      hint = `Gunakan (x − akar₁)(x − akar₂) = 0, lalu jabarkan.`;
    }

    const { options, correctId } = choices(rng, correct, pengecoh);

    return {
      question: {
        id: `mtk9-fungsi-kuadrat-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-9-fungsi-kuadrat",
        subjectId: "matematika",
        grade: 9,
        explanation,
        hint,
      },
      key: { questionId: `mtk9-fungsi-kuadrat-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// KESEBANGUNAN
// ============================================================

const kesebangunan: QuestionFamily = {
  id: "mtk9-kesebangunan",
  subjectId: "matematika",
  grade: 9,
  objectiveId: "mtk-9-kesebangunan",
  type: "multiple_choice",
  count: 70,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    // Perbandingan sisi dibuat dari bilangan sederhana agar hasilnya bulat.
    const faktor = rng.pick(difficulty <= 2 ? [2, 3] : [2, 3, 4, 5]);
    const a1 = rng.range(2, difficulty <= 2 ? 8 : 15);
    const b1 = rng.range(2, difficulty <= 2 ? 8 : 15);
    const a2 = a1 * faktor;
    const b2 = b1 * faktor;

    const bentuk = rng.int(2);

    let prompt: string;
    let correct: number;
    let pengecoh: number[];
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      correct = b2;
      prompt =
        `Dua segitiga sebangun. Segitiga pertama memiliki sisi ${a1} cm dan ` +
        `${b1} cm. Segitiga kedua memiliki sisi ${a2} cm yang bersesuaian ` +
        `dengan sisi ${a1} cm. Berapakah panjang sisi pada segitiga kedua yang ` +
        `bersesuaian dengan sisi ${b1} cm?`;
      // Pengecoh: menjumlahkan selisih alih-alih mengalikan perbandingan.
      pengecoh = [b1 + (a2 - a1), a2, b1 * a2];
      explanation =
        `Pada bangun sebangun, perbandingan sisi yang bersesuaian SELALU SAMA. ` +
        `Faktornya = ${a2} : ${a1} = ${faktor}. Jadi sisi yang dicari = ` +
        `${b1} × ${faktor} = ${correct} cm. Menambahkan selisihnya ` +
        `(${b1 + (a2 - a1)}) keliru, karena kesebangunan bekerja dengan ` +
        `PERBANDINGAN, bukan selisih.`;
      hint = `Cari faktornya lebih dahulu: ${a2} : ${a1}.`;
    } else {
      // Skala pada peta — penerapan kesebangunan yang paling nyata.
      const skala = rng.pick([100000, 200000, 500000, 1000000, 250000]);
      const cmPeta = rng.range(2, difficulty <= 2 ? 8 : 20);
      const kmNyata = (cmPeta * skala) / 100000;
      correct = kmNyata;
      prompt =
        `Pada peta berskala 1 : ${n(skala)}, jarak dua kota tergambar ` +
        `${cmPeta} cm. Berapakah jarak sebenarnya dalam kilometer?`;
      // Pengecoh: lupa mengubah cm ke km — kekeliruan satuan yang paling sering.
      pengecoh = [
        cmPeta * skala,
        (cmPeta * skala) / 1000,
        (cmPeta * skala) / 10000,
      ];
      explanation =
        `Skala 1 : ${n(skala)} berarti 1 cm pada peta mewakili ${n(skala)} cm ` +
        `pada kenyataannya. Jadi jarak nyata = ${cmPeta} × ${n(skala)} = ` +
        `${n(cmPeta * skala)} cm. Karena yang diminta KILOMETER, ubah satuannya: ` +
        `${n(cmPeta * skala)} cm = ${des(correct)} km (1 km = 100.000 cm). ` +
        `Melupakan perubahan satuan inilah kekeliruan yang paling sering terjadi.`;
      hint = `Kalikan dengan skalanya, lalu ubah cm menjadi km (bagi 100.000).`;
    }

    const { options, correctId } = choices(rng, des(correct), pengecoh.map(des));

    return {
      question: {
        id: `mtk9-kesebangunan-${index + 1}`,
        type: "multiple_choice",
        difficulty,
        prompt,
        options,
        objectiveId: "mtk-9-kesebangunan",
        subjectId: "matematika",
        grade: 9,
        explanation,
        hint,
      },
      key: { questionId: `mtk9-kesebangunan-${index + 1}`, correctOptionId: correctId },
    };
  },
};

// ============================================================
// ISIAN SINGKAT
// ============================================================

const isianPangkat: QuestionFamily = {
  id: "mtk9-isian",
  subjectId: "matematika",
  grade: 9,
  objectiveId: "mtk-9-perpangkatan",
  type: "short_answer",
  count: 60,
  difficultyMix: { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

  build(rng, index, difficulty): BankEntry {
    const bentuk = rng.int(3);

    let prompt: string;
    let jawaban: string;
    let explanation: string;
    let hint: string;

    if (bentuk === 0) {
      const basis = rng.pick([2, 3, 5, 7]);
      const e1 = rng.range(2, difficulty <= 2 ? 5 : 7);
      const e2 = rng.range(2, difficulty <= 2 ? 4 : 6);
      const hasil = basis ** (e1 + e2);
      jawaban = n(hasil);
      prompt = `Berapakah nilai dari ${pangkat(basis, e1)} × ${pangkat(basis, e2)}? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Eksponennya dijumlahkan lebih dahulu: ${pangkat(basis, e1)} × ` +
        `${pangkat(basis, e2)} = ${pangkat(basis, e1 + e2)} = ${n(hasil)}.`;
      hint = `Jumlahkan eksponennya, baru hitung hasilnya.`;
    } else if (bentuk === 1) {
      const p = rng.range(1, difficulty <= 2 ? 5 : 12);
      const q = rng.range(1, difficulty <= 2 ? 5 : 12);
      jawaban = String(p + q);
      prompt =
        `Diketahui persamaan kuadrat x² − ${p + q}x + ${p * q} = 0. ` +
        `Berapakah JUMLAH kedua akarnya? Tulis jawabanmu berupa angka saja.`;
      explanation =
        `Pada x² + bx + c = 0, jumlah akarnya = −b. Di sini b = −${p + q}, ` +
        `sehingga jumlah akarnya ${p + q}. (Akarnya sendiri ${p} dan ${q}, ` +
        `karena keduanya dikali menghasilkan ${p * q}.)`;
      hint = `Jumlah akar = −b, dengan b adalah koefisien x.`;
    } else {
      // Bentuk akar: menyederhanakan atau menghitung hasilnya.
      const faktor = rng.pick([2, 3, 5, 6, 7, 10, 11]);
      const kuadrat = rng.pick([4, 9, 16, 25, 36]);
      const nilai = faktor * kuadrat;
      const sederhana = `${Math.sqrt(kuadrat)}√${faktor}`;
      jawaban = sederhana;
      prompt =
        `Berapakah bentuk paling sederhana dari √${nilai}? ` +
        `Tulis jawabanmu dalam bentuk a√b (contoh: 3√5).`;
      explanation =
        `√${nilai} = √(${kuadrat} × ${faktor}) = √${kuadrat} × √${faktor} = ` +
        `${sederhana}. Faktor kuadrat sempurna dikeluarkan dari akar sebagai ` +
        `akar dari faktor itu.`;
      hint = `Cari faktor kuadrat sempurna di dalam akarnya, lalu keluarkan akarnya.`;
    }

    return {
      question: {
        id: `mtk9-isian-${index + 1}`,
        type: "short_answer",
        difficulty,
        prompt,
        options: [],
        objectiveId: "mtk-9-perpangkatan",
        subjectId: "matematika",
        grade: 9,
        explanation,
        hint,
      },
      key: {
        questionId: `mtk9-isian-${index + 1}`,
        correctOptionId: null,
        acceptedAnswers: [jawaban, jawaban.replace(/\./g, "").replace(",", ".")],
      },
    };
  },
};

export const MATEMATIKA_K9_FAMILIES: readonly QuestionFamily[] = [
  perpangkatan,
  fungsiKuadrat,
  kesebangunan,
  isianPangkat,
];
