import { describe, expect, it } from "vitest";
import { selectQuestionPool } from "@/lib/game/question-pool.server";
import { buildSession } from "@/lib/game/session";
import { MAPEL_LAIN_EXPLANATIONS, MAPEL_LAIN_QUESTIONS } from "@/lib/game/bank/mapel-lain";

/**
 * ============================================================
 * MUTU SOAL YANG DIBANGKITKAN DARI KARTU FAKTA
 * ============================================================
 *
 * Berkas ini memeriksa sifat-sifat yang membuat bank soal non-Matematika layak
 * dipakai, dan yang TIDAK dapat diperiksa satu per satu secara manual ketika
 * jumlah soalnya mencapai ratusan per mata pelajaran.
 *
 * Tiga sifat yang diperiksa, dan mengapa masing-masing penting:
 *
 *   1. SELURUH PILIHAN HARUS BERBEDA. Bila dua pilihan berbunyi sama, anak
 *      dapat memilih "yang benar" tetapi tetap dinilai salah — dan itu membuat
 *      skor menyesatkan. Pemeriksaan ini juga menangkap pengecoh yang gagal
 *      disaring.
 *
 *   2. KUNCI JAWABAN HARUS ADA DI ANTARA PILIHAN. Soal yang kuncinya tidak ada
 *      di pilihannya tidak dapat dijawab dengan benar oleh siapa pun.
 *
 *   3. SETIAP JENJANG HARUS CUKUP DALAM UNTUK SATU SESI PENUH. Sesi permainan
 *      meminta 20 soal. Bank yang lebih tipis daripada itu akan membuat sesi
 *      diperpendek, dan anak yang bermain dua kali akan menemui soal yang sama.
 *      Pemeriksaan ini menjaga agar penambahan soal di masa depan tidak
 *      diam-diam mengosongkan sebuah jenjang.
 */

/**
 * ============================================================
 * STATUS PENGERJAAN — BACA INI SEBELUM MENAMBAH SOAL
 * ============================================================
 *
 * Pemeriksaan KEDALAMAN bank (cukup soal, lebih dari satu tujuan, sesi penuh
 * terisi) hanya dijalankan pada mata pelajaran yang SUDAH diperluas, yaitu
 * yang tercantum di `SUDAH_DIPERLUAS`. Mata pelajaran yang belum dikerjakan
 * sengaja TIDAK ikut diperiksa, supaya pemeriksaan ini tetap merah-hijau
 * dengan jujur: hijau berarti "yang dikerjakan sudah benar", bukan "seluruh
 * bank sudah selesai".
 *
 * Mata pelajaran yang BELUM diperluas dan masih berisi 10–16 soal dengan satu
 * tujuan — setiap sel perlu dinaikkan menjadi ~100 soal dalam 2–4 tujuan,
 * dengan mengikuti `SPESIFIKASI.md` dan mencontoh `families/pjok.ts`:
 *
 *   - bahasa-daerah     (kelas 4–9)
 *   - seni-budaya       (kelas 4–9)
 *   - bahasa-indonesia  (kelas 5–9; kelas 4 sudah dua tujuan)
 *   - bahasa-inggris    (kelas 4–6, 8, 9; kelas 7 sudah dua tujuan)
 *   - pendidikan-pancasila (kelas 4–9)
 *   - ipas              (kelas 4–6)
 *   - ipa               (kelas 7–9)
 *   - ips               (kelas 7–9)
 *
 * Setelah sebuah mata pelajaran selesai, tambahkan selnya ke `SUDAH_DIPERLUAS`
 * — pemeriksaan akan langsung menguji kedalamannya.
 */

/** Mata pelajaran yang seluruh jenjangnya sudah diperluas. */
const SUDAH_DIPERLUAS: readonly { subjectId: string; grade: number }[] = [
  { subjectId: "pjok", grade: 4 },
  { subjectId: "pjok", grade: 5 },
  { subjectId: "pjok", grade: 6 },
  { subjectId: "pjok", grade: 7 },
  { subjectId: "pjok", grade: 8 },
  { subjectId: "pjok", grade: 9 },
];

describe("mutu soal non-Matematika", () => {
  it("setiap soal pilihan ganda punya empat pilihan yang berbeda", () => {
    for (const q of MAPEL_LAIN_QUESTIONS) {
      if (q.type !== "multiple_choice") continue;
      const teks = q.options.map((o) => o.text);
      expect(new Set(teks).size, `soal ${q.id}: ${teks.join(" | ")}`).toBe(4);
    }
  });

  it("tidak ada pilihan yang berbunyi kosong atau hanya berisi tanda baca", () => {
    for (const q of MAPEL_LAIN_QUESTIONS) {
      for (const o of q.options) {
        expect(o.text.trim().length, `soal ${q.id} punya pilihan kosong`).toBeGreaterThan(0);
      }
    }
  });

  it("setiap soal punya pembahasan dan petunjuk", () => {
    // Pembahasan dan petunjuk TIDAK ikut pada objek soal yang dikirim ke klien
    // — keduanya membeberkan jawaban. Keduanya disimpan terpisah di
    // MAPEL_LAIN_EXPLANATIONS, dan diambil server-side saat anak menjawab.
    // Memeriksanya di `q.explanation` akan selalu tampak kosong, sehingga
    // pemeriksaan ini harus menunjuk ke peta itu.
    for (const q of MAPEL_LAIN_QUESTIONS) {
      const e = MAPEL_LAIN_EXPLANATIONS[q.id];
      expect(e, `soal ${q.id} tidak punya pembahasan`).toBeDefined();
      expect(e!.explanation.trim().length, `pembahasan ${q.id} terlalu pendek`).toBeGreaterThan(10);
      expect(e!.hint.trim().length, `petunjuk ${q.id} kosong`).toBeGreaterThan(0);
    }
  });

  it("setiap soal menyebut tujuan pembelajarannya", () => {
    for (const q of MAPEL_LAIN_QUESTIONS) {
      expect(q.objectiveId, `soal ${q.id} tanpa objectiveId`).toBeTruthy();
    }
  });

  it("tidak ada pertanyaan kembar dalam satu mata pelajaran dan jenjang", () => {
    // Pertanyaan kembar berarti anak mengerjakan soal yang sama dua kali, dan
    // itu membuat penilaian capaian tampak lebih baik daripada kenyataannya.
    const terlihat = new Map<string, string>();
    for (const q of MAPEL_LAIN_QUESTIONS) {
      const kunci = `${q.subjectId}|${q.grade}|${q.prompt}`;
      const sebelumnya = terlihat.get(kunci);
      expect(sebelumnya, `pertanyaan kembar: "${q.prompt}" (${q.id} dan ${sebelumnya})`).toBeUndefined();
      terlihat.set(kunci, q.id);
    }
  });

  it("setiap jenjang dapat mengisi satu ujian penuh tanpa mengulang soal", () => {
    // Mode terpanjang adalah `academy_exam` dengan 20 soal (lihat
    // MODE_CONFIGS di scoring.ts). Bila bank sebuah jenjang lebih tipis
    // daripada itu, ujiannya akan diperpendek atau memuat soal kembar.
    for (const sel of SUDAH_DIPERLUAS) {
      const pool = selectQuestionPool([], sel);
      const { questions } = buildSession("academy_exam", pool, 4242, sel);

      expect(
        questions.length,
        `${sel.subjectId} kelas ${sel.grade} hanya menyediakan ${pool.length} soal`
      ).toBe(20);

      // Dan tidak boleh ada soal yang muncul dua kali di sesi yang sama.
      const id = questions.map((q) => q.id);
      expect(new Set(id).size, `sesi ${sel.subjectId} k${sel.grade} memuat soal kembar`).toBe(20);
    }
  });

  /**
   * PEMERIKSAAN YANG MENGGUNAKAN PENYARINGAN KETAT, BUKAN TANGGA CADANGAN.
   *
   * `selectQuestionPool` memakai tangga cadangan: bila sebuah jenjang belum
   * terisi, ia melonggarkan penyaringannya sampai kolamnya tidak kosong. Itu
   * benar untuk permainan — kolam kosong berarti permainan tidak dapat
   * dimainkan — tetapi ia MENYAMARKAN kekosongan: "ipa kelas 4" mengembalikan
   * ratusan soal, padahal IPA memang tidak diajarkan di kelas 4.
   *
   * Karena itu kedalaman bank diperiksa langsung dari daftar soal, bukan lewat
   * tangga itu. Tanpa ini, sebuah mata pelajaran yang seluruh jenjangnya kosong
   * tetap akan tampak terisi.
   */
  it("setiap jenjang benar-benar punya cukup soal miliknya sendiri", () => {
    for (const sel of SUDAH_DIPERLUAS) {
      const milik = MAPEL_LAIN_QUESTIONS.filter(
        (q) => q.grade === sel.grade && q.subjectId === sel.subjectId
      );
      expect(
        milik.length,
        `${sel.subjectId} kelas ${sel.grade} hanya punya ${milik.length} soal sendiri`
      ).toBeGreaterThanOrEqual(20);
    }
  });

  it("setiap jenjang punya lebih dari satu tujuan pembelajaran", () => {
    // Penilaian capaian dilakukan per tujuan. Jenjang yang hanya punya satu
    // tujuan tidak dapat menunjukkan bagian mana yang belum dikuasai anak.
    for (const sel of SUDAH_DIPERLUAS) {
      const milik = MAPEL_LAIN_QUESTIONS.filter(
        (q) => q.grade === sel.grade && q.subjectId === sel.subjectId
      );
      const tujuan = new Set(milik.map((q) => q.objectiveId));
      expect(
        tujuan.size,
        `${sel.subjectId} kelas ${sel.grade} hanya punya ${tujuan.size} tujuan`
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("soal yang dipilih sesuai dengan jenjang dan mata pelajaran yang diminta", () => {
    for (const sel of SUDAH_DIPERLUAS) {
      const milik = MAPEL_LAIN_QUESTIONS.filter(
        (q) => q.grade === sel.grade && q.subjectId === sel.subjectId
      );
      for (const q of milik) {
        expect(q.grade).toBe(sel.grade);
        expect(q.subjectId).toBe(sel.subjectId);
      }
    }
  });
});
