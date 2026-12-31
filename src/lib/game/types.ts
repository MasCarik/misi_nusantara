/**
 * Tipe inti mesin permainan Misi Nusantara.
 *
 * Mesin ini sengaja dibuat sebagai logika murni dan deterministik:
 * - Tidak mengakses jaringan, jam, atau angka acak secara langsung.
 * - Seluruh sumber ketidakpastian (waktu, urutan acak) disuntikkan sebagai
 *   parameter, sehingga hasil dapat direproduksi dan diuji.
 *
 * Konsekuensi keamanan yang penting: karena mesin ini murni, ia dapat
 * dijalankan di server tanpa perubahan. Skor TIDAK boleh dihitung di klien —
 * klien hanya mengirim jawaban, server yang menilai. Lihat `scoreSession()`.
 */

export type QuestionType = "multiple_choice" | "true_false" | "short_answer";

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

/** Mode permainan. Setiap mode adalah konfigurasi, bukan implementasi terpisah. */
export type GameModeId =
  | "quick_mission"
  | "random_practice"
  | "academy_exam"
  | "duel_arena";

export interface QuestionOption {
  readonly id: string;
  readonly text: string;
}

/**
 * Soal sebagaimana terlihat oleh siswa — TANPA kunci jawaban.
 *
 * Ini pemisahan tipe yang disengaja: kunci jawaban hidup di `AnswerKey`, dan
 * hanya fungsi penilaian server-side yang boleh menyentuhnya. Dengan cara ini
 * kesalahan "kirim seluruh objek soal ke klien" menjadi kesalahan tipe, bukan
 * kebocoran yang tidak terlihat.
 */
export interface Question {
  readonly id: string;
  readonly type: QuestionType;
  readonly difficulty: DifficultyLevel;
  readonly prompt: string;
  readonly options: readonly QuestionOption[];
  /** Rujukan kurikulum — wajib agar materi dapat diaudit. */
  readonly objectiveId: string;
  readonly subjectId: string;
  readonly grade: number;
  /** Konteks Nusantara opsional: id entri budaya/spesies/peristiwa. */
  readonly contextRef?: string;
  /** Rujukan faktual yang aman dibuka siswa, bila soal memakainya. */
  readonly sourceUrl?: string;
}

/** Kunci jawaban. Hanya boleh diakses server-side. */
export interface AnswerKey {
  readonly questionId: string;
  readonly correctOptionId: string | null;
  /** Untuk tipe short_answer: daftar jawaban yang diterima (sudah dinormalisasi). */
  readonly acceptedAnswers?: readonly string[];
}

export interface SessionConfig {
  readonly mode: GameModeId;
  readonly questionCount: number;
  readonly difficulty: DifficultyLevel | "adaptive";
  /** Batas waktu per soal dalam detik; null berarti tanpa batas. */
  readonly timeLimitSeconds: number | null;
  /** Apakah umpan balik diberikan segera setelah tiap jawaban. */
  readonly immediateFeedback: boolean;
  /**
   * Jumlah nyawa, atau null bila mode ini tidak memakai nyawa.
   *
   * KEPUTUSAN DESAIN — nyawa TIDAK diberikan ke semua mode:
   * Nyawa adalah pengungkit gamifikasi terkuat, dan juga yang paling
   * menghukum. Pada mode latihan, menghukum kesalahan salah arah: anak yang
   * sedang belajar justru harus banyak mencoba. Karena itu nyawa hanya dipakai
   * pada mode yang memang punya taruhan — Ujian Akademi dan Arena Duel —
   * dan tidak pada Misi Kilat maupun Latihan Acak.
   */
  readonly lives: number | null;
}

/** Jawaban yang dikirim klien. Tidak memuat skor apa pun. */
export interface SubmittedAnswer {
  readonly questionId: string;
  readonly response: string;
  /** Milidetik sejak soal ditampilkan, diukur server-side bila memungkinkan. */
  readonly elapsedMs: number;
}

export interface ScoredAnswer {
  readonly questionId: string;
  readonly isCorrect: boolean;
  readonly awardedPoints: number;
  readonly elapsedMs: number;
  /** Umpan balik untuk siswa — tidak pernah memuat kunci jawaban. */
  readonly feedback: string;
  /** Panjang rantai jawaban benar saat soal ini dijawab (0 bila salah). */
  readonly comboCount: number;
  /** Pengganda yang benar-benar diterapkan pada poin soal ini. */
  readonly multiplier: number;
}

export interface SessionResult {
  readonly mode: GameModeId;
  readonly answers: readonly ScoredAnswer[];
  readonly totalPoints: number;
  readonly maxPoints: number;
  readonly correctCount: number;
  readonly accuracy: number;
  readonly xpAwarded: number;
  /** Rantai benar terpanjang dalam sesi ini — bahan perayaan di layar hasil. */
  readonly longestCombo: number;
}

/**
 * Satu pilihan mata pelajaran yang siap ditampilkan di antarmuka.
 *
 * Diletakkan di sini, bukan di berkas server, karena komponen klien perlu
 * menyebut tipenya. Mengimpor tipe dari berkas `.server` memang tidak
 * membawa kodenya ke bundel klien — tetapi berkas itu MEMUAT kunci jawaban,
 * dan satu impor nilai yang keliru sudah cukup untuk membocorkannya. Tipe
 * yang dipakai bersama sebaiknya tidak tinggal serumah dengan rahasia.
 */
export interface SubjectOption {
  readonly id: string;
  readonly name: string;
  /** Jumlah soal yang tersedia untuk jenjang ini. */
  readonly questionCount: number;
}
