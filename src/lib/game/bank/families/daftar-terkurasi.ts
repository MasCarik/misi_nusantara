/**
 * POLA SOAL BAHASA INDONESIA KELAS 4–9.
 *
 * Melayani tujuan:
 *   bi-4-ide-pokok        — menemukan ide pokok dalam paragraf
 *   bi-4-kosakata         — sinonim dan antonim
 *   bi-5-kalimat-efektif  — kalimat efektif dan tidak efektif
 *   bi-6-kata-baku        — kata baku dan tidak baku
 *   bi-7-jenis-teks       — jenis teks berdasarkan tujuannya
 *   bi-8-teks-berita      — unsur dan ciri teks berita
 *   bi-9-teks-pidato      — struktur dan ciri teks pidato persuasif
 *
 * ============================================================
 * MENGAPA BERKAS INI BERBEDA DARI BANK MATEMATIKA
 * ============================================================
 *
 * Soal matematika dapat DIBANGUN dari angka acak: hasilnya selalu dapat
 * dihitung, jadi jawabannya selalu sah. Soal bahasa tidak demikian. Menyusun
 * kalimat acak menghasilkan soal yang jawabannya dapat diperdebatkan — dan
 * soal bahasa yang jawabannya dapat diperdebatkan LEBIH BURUK daripada tidak
 * ada soal, karena ia mengajarkan bahwa bahasa punya satu jawaban mutlak
 * padahal yang diuji adalah kesepakatan pemakaian.
 *
 * Karena itu berkas ini tidak mengacak kalimat. Ia memakai DAFTAR TERKURASI:
 * setiap butir ditulis dan diperiksa manusia, lalu pola hanya memilih butir
 * mana yang ditampilkan dan butir mana yang menjadi pengecoh. Dengan cara itu
 * setiap soal dapat dipertanggungjawabkan, sementara jumlahnya tetap dapat
 * diperbanyak.
 *
 * Pengecoh diambil dari butir LAIN dalam daftar yang sama. Karena itu setiap
 * daftar harus memuat cukup butir berbeda, dan setiap keluarga menyediakan
 * pengecoh LEBIH BANYAK daripada yang diperlukan — bila satu kebetulan sama
 * dengan jawaban benarnya, penyaring di `choices` membuangnya dan sisanya
 * tetap cukup.
 */

import { choices } from "../choices";
import type { BankEntry, QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

/** Satu butir daftar terkurasi. */
interface Butir {
  /** Yang ditanyakan atau ditampilkan kepada anak. */
  readonly tanya: string;
  /** Jawaban benarnya. */
  readonly jawab: string;
  /** Mengapa jawaban itu benar — dipakai menyusun pembahasan. */
  readonly alasan: string;
  /**
   * Pengecoh yang ditulis khusus untuk butir ini.
   *
   * Diperlukan ketika pengecoh dari butir LAIN akan membuat soalnya terlalu
   * mudah — misalnya pada soal gagasan utama, ketika paragrafnya ditampilkan
   * di soal. Bila pengecohnya berasal dari paragraf lain, anak dapat menjawab
   * benar hanya dengan MENCOCOKKAN KATA KUNCI, tanpa memahami apa itu gagasan
   * utama. Soal seperti itu mengukur kemampuan mencocokkan teks, bukan
   * kemampuan membaca.
   *
   * Bila diisi, pengecoh inilah yang dipakai, bukan pengecoh dari daftar.
   */
  readonly pengecoh?: readonly string[];
}

/**
 * Memilih pengecoh dari butir lain dalam daftar yang sama.
 *
 * Dikembalikan LEBIH BANYAK daripada tiga, supaya penyaringan di `choices`
 * tidak pernah membuat jumlah pilihan menjadi kurang.
 */
function pengecohDari(daftar: readonly Butir[], indeksBenar: number, jumlah = 5): string[] {
  const hasil: string[] = [];
  for (let langkah = 1; langkah <= daftar.length && hasil.length < jumlah; langkah += 1) {
    const butir = daftar[(indeksBenar + langkah) % daftar.length]!;
    if (butir.jawab !== daftar[indeksBenar]!.jawab && !hasil.includes(butir.jawab)) {
      hasil.push(butir.jawab);
    }
  }
  return hasil;
}

/**
 * Membangun satu keluarga soal dari daftar terkurasi.
 *
 * Bentuk soal seluruhnya sama: tampilkan `tanya`, tanyakan `jawab`. Yang
 * berbeda hanya kalimat pembukanya dan cara pembahasannya, dan keduanya
 * diberikan pemanggil.
 */
function keluargaDariDaftar(opsi: {
  id: string;
  /**
   * Mata pelajaran soal ini.
   *
   * WAJIB diberikan pemanggil. Versi pertama helper ini menuliskan
   * "bahasa-indonesia" secara tetap, sehingga seluruh soal Bahasa Inggris
   * salah tercatat sebagai soal Bahasa Indonesia — dan karena pemilihan soal
   * per sesi menyaring menurut mata pelajaran, soal Bahasa Inggris tidak
   * pernah muncul sama sekali.
   */
  subjectId: string;
  grade: number;
  objectiveId: string;
  /**
   * Jumlah soal yang diminta.
   *
   * HARUS tidak melebihi panjang `daftar`. Satu butir terkurasi menghasilkan
   * TEPAT satu soal unik — perakitan bank membuang soal yang teksnya kembar,
   * dan itu memang yang diinginkan: mengulang butir yang sama dengan kalimat
   * berbeda akan membuat "60 soal" sebenarnya berarti 10 soal yang diulang,
   * dan skor menjadi menyesatkan. Bila daftarnya masih pendek, perbesar
   * daftarnya — jangan naikkan angka ini.
   */
  count: number;
  daftar: readonly Butir[];
  /** Kalimat yang mengantar soal, memakai isi butir. */
  prompt: (butir: Butir) => string;
  /** Kalimat pembuka pembahasan. */
  pembuka: string;
  /** Petunjuk singkat saat anak meminta bantuan. */
  hint: string;
  difficultyMix?: Readonly<Record<DifficultyLevel, number>>;
}): QuestionFamily {
  return {
    id: opsi.id,
    subjectId: opsi.subjectId,
    grade: opsi.grade,
    objectiveId: opsi.objectiveId,
    type: "multiple_choice",
    count: opsi.count,
    difficultyMix: opsi.difficultyMix ?? { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

    build(rng, index, difficulty): BankEntry {
      // Butir dipilih dari daftar; tingkat kesulitan tidak mengubah isinya
      // karena butir sudah ditulis tetap. Yang diubah hanyalah penanda
      // kesulitannya, sesuai campuran yang diminta.
      const indeks = (index + rng.int(opsi.daftar.length)) % opsi.daftar.length;
      const butir = opsi.daftar[indeks]!;

      // Pengecoh khusus butir dipakai lebih dahulu bila ada — lihat catatan
      // pada `Butir.pengecoh` tentang mengapa itu penting.
      const { options, correctId } = choices(
        rng,
        butir.jawab,
        butir.pengecoh ?? pengecohDari(opsi.daftar, indeks)
      );

      return {
        question: {
          id: `${opsi.id}-${index + 1}`,
          type: "multiple_choice",
          difficulty,
          prompt: opsi.prompt(butir),
          options,
          objectiveId: opsi.objectiveId,
          subjectId: opsi.subjectId,
          grade: opsi.grade,
          explanation: `${opsi.pembuka} ${butir.alasan}`,
          hint: opsi.hint,
        },
        key: { questionId: `${opsi.id}-${index + 1}`, correctOptionId: correctId },
      };
    },
  };
}

/**
 * Menyusun butir dari bentuk ringkas: [pertanyaan, jawaban, alasan].
 *
 * Dipakai untuk daftar yang panjang. Bentuk ini menjaga agar setiap butir
 * tetap terbaca sebagai satu baris utuh — pertanyaan, jawaban, dan alasannya
 * berdampingan — sehingga kekeliruan seperti jawaban yang tidak cocok dengan
 * alasannya langsung terlihat saat membaca.
 */
export function b(
  tanya: string,
  jawab: string,
  alasan: string,
  pengecoh?: readonly string[]
): Butir {
  return pengecoh ? { tanya, jawab, alasan, pengecoh } : { tanya, jawab, alasan };
}

export { keluargaDariDaftar, pengecohDari };
export type { Butir };
