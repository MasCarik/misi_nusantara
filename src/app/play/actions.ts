"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth/session";
import { buildSession, resolveDifficulty } from "@/lib/game/session";
import {
  basePointsForDifficulty,
  buildFeedback,
  comboMultiplier,
  isAnswerCorrect,
  scoreSession,
} from "@/lib/game/scoring";
import {
  BUILT_IN_QUESTIONS,
  findAnswerKey,
  findBuiltInExplanation,
  findBuiltInQuestion,
  findCorrectAnswerText,
  selectQuestionPool,
} from "@/lib/game/question-pool.server";
import { SEMUA_KUNCI_BANK } from "@/lib/game/bank/answer-keys.server";
import {
  awardSessionXp,
  completeSession,
  createSession,
  fetchOwnedSessionManifest,
  fetchManifestQuestions,
  fetchPlayerSummary,
  abandonSession,
  fetchSessionAttempts,
  fetchSessionQuestionFeedback,
  fetchQuestionsForGrade,
  gradeAnswer,
  recordAttempts,
} from "@/lib/game/repository";
import { isKnownSubjectId, normalizeGrade } from "@/lib/curriculum/framework";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";
import { getExpeditionStop } from "@/lib/expedition/itinerary";
import { getGameModeActivityAdapter } from "@/lib/activities/registry";
import type { DifficultyLevel, GameModeId, Question, SubmittedAnswer } from "@/lib/game/types";

/**
 * Server Actions untuk permainan.
 *
 * PRINSIP KEAMANAN YANG DIPEGANG:
 * - Klien TIDAK PERNAH menerima kunci jawaban. Soal dikirim tanpa kunci.
 * - Skor dihitung di server dari jawaban + kunci yang hanya ada di server.
 * - Klien tidak dapat mengirim skor; yang dikirim hanya pilihan jawaban.
 *
 * CATATAN PENTING tentang sumber soal:
 * Bila tabel kurikulum sudah ada di database, soal diambil dari sana. Bila
 * belum (migrasi belum dijalankan), sistem jatuh ke bank soal lokal sehingga
 * permainan tetap berfungsi. Fallback ini ditandai di respons agar antarmuka
 * dapat memberi tahu pengguna bahwa progres belum tersimpan.
 */

export interface PlayableQuestion {
  readonly id: string;
  readonly type: Question["type"];
  readonly difficulty: Question["difficulty"];
  readonly prompt: string;
  readonly options: readonly { id: string; text: string }[];
  readonly subjectId: string;
  readonly grade: number;
  readonly contextRef?: string;
  readonly sourceUrl?: string;
}

export interface SessionPayload {
  readonly mode: GameModeId;
  readonly questions: readonly PlayableQuestion[];
  readonly immediateFeedback: boolean;
  readonly timeLimitSeconds: number | null;
  /** Jumlah nyawa mode ini, atau null bila tidak memakai nyawa. */
  readonly lives: number | null;
  /** Id sesi tersimpan, atau null bila database belum siap. */
  readonly sessionId: string | null;
  /** True bila progres TIDAK dapat disimpan (database belum siap). */
  readonly isEphemeral: boolean;
}

export interface ScorePayload {
  /** Mode yang baru dimainkan — dipakai layar hasil untuk menawarkan ulangan
   *  pada mode yang sama, bukan memaksa anak memilih ulang dari awal. */
  readonly mode: GameModeId;
  readonly totalPoints: number;
  readonly maxPoints: number;
  readonly correctCount: number;
  readonly accuracy: number;
  readonly xpAwarded: number;
  readonly totalXp: number | null;
  /** True only when every required item in this run was submitted and finalized. */
  readonly sessionCompleted: boolean;
  readonly longestCombo: number;
  readonly answers: readonly {
    readonly questionId: string;
    readonly isCorrect: boolean;
    readonly awardedPoints: number;
    readonly feedback: string;
    /** Pembahasan baru dikirim setelah seluruh sesi selesai dinilai. */
    readonly explanation: string | null;
    readonly correctAnswer: string | null;
    readonly comboCount: number;
    readonly multiplier: number;
  }[];
}

/** Membuang kunci jawaban sebelum dikirim ke klien. */
function toPlayable(question: Question): PlayableQuestion {
  return {
    id: question.id,
    type: question.type,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options.map((o) => ({ id: o.id, text: o.text })),
    subjectId: question.subjectId,
    grade: question.grade,
    contextRef: question.contextRef,
    sourceUrl: question.sourceUrl,
  };
}

/**
 * Menentukan jenjang kelas pengguna.
 *
 * Diambil dari keanggotaan kelas yang sebenarnya. Tamu memakai kelas 7 sebagai
 * contoh agar alur dapat dicoba sebelum onboarding selesai.
 */
async function resolveGrade(userId: string | null): Promise<number> {
  if (!userId) return JENJANG_CONTOH;

  const supabase = await createClient();
  const { data } = await supabase
    .from("class_memberships")
    .select("class_id, classes(grade_level)")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  const classRow = data as
    | { classes?: { grade_level?: number } | null }
    | null
    | undefined;
  const memberGrade = classRow?.classes?.grade_level;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profileGrade = user?.id === userId
    ? user.user_metadata?.preferred_grade
    : undefined;

  // Preferensi profil menjadi titik awal; jenjang dari kelas menjadi cadangan.
  // Keduanya dinormalkan supaya data tidak sah tidak sampai ke pemilih soal.
  return normalizeGrade(
    profileGrade,
    normalizeGrade(memberGrade, JENJANG_CONTOH)
  );
}

/**
 * Jenjang contoh untuk tamu dan untuk pengguna yang belum terhubung ke kelas.
 * Kelas 7 dipilih karena berada di tengah rentang 4–9.
 */
const JENJANG_CONTOH = 7;

/** Seed tetap: sesi dapat direproduksi, sehingga guru bisa memutar ulang. */
const SESSION_SEED = 20261223;

/**
 * Menyusun jawaban menurut URUTAN SOAL YANG DISAJIKAN SERVER.
 *
 * MENGAPA INI PENTING:
 * Combo dihitung mengikuti urutan jawaban. Bila server memakai urutan kiriman
 * klien, seorang siswa dapat mengurutkan jawaban benarnya di depan dan
 * menumpuk pengganda 2× secara tidak sah. Karena itu urutan harus berasal dari
 * server.
 *
 * Server dapat membangun ulang urutan itu karena mesin sesi bersifat
 * deterministik: seed yang sama dengan kumpulan soal yang sama selalu
 * menghasilkan urutan yang sama. Jadi urutan kanonik dihitung ulang di sini,
 * bukan dipercaya dari klien.
 *
 * Jawaban untuk soal di luar sesi dibuang, bukan dinilai salah.
 */
function orderAnswersBySession(
  mode: GameModeId,
  pool: readonly Question[],
  grade: number,
  subjectId: string | undefined,
  answers: readonly { questionId: string; response: string; elapsedMs: number }[]
): SubmittedAnswer[] {
  const { questions } = buildSession(mode, pool, SESSION_SEED, {
    grade,
    subjectId,
  });

  const byQuestionId = new Map(answers.map((a) => [a.questionId, a]));

  const ordered: SubmittedAnswer[] = [];

  for (const question of questions) {
    const answer = byQuestionId.get(question.id);
    if (!answer) continue;

    ordered.push({
      questionId: answer.questionId,
      response: answer.response,
      elapsedMs: Number.isFinite(answer.elapsedMs)
        ? Math.max(0, answer.elapsedMs)
        : 0,
    });
  }

  return ordered;
}

/**
 * Menyiapkan sesi permainan.
 *
 * Soal diambil dari database bila tersedia; bila tidak, dari bank lokal.
 * Mode dengan kuota lebih besar dari bank soal akan diperpendek — bukan
 * mengulang soal, karena mengulang membuat skor menyesatkan.
 */
export async function startSessionAction(
  mode: GameModeId,
  subjectId?: string,
  requestedGrade?: number,
  expeditionStopId?: string,
  requestId?: string
): Promise<SessionPayload> {
  if (!getGameModeActivityAdapter(mode)) {
    throw new Error("Jenis aktivitas belum tersedia.");
  }
  const expeditionStop = expeditionStopId
    ? getExpeditionStop(expeditionStopId)
    : undefined;
  if (expeditionStopId && (!expeditionStop || mode !== "quick_mission")) {
    throw new Error("Pos ekspedisi atau mode misi tidak valid.");
  }

  const user = await getAuthUser();
  const jenjangKelas = await resolveGrade(user?.id ?? null);

  // ============================================================
  // JENJANG YANG DIMINTA PEMILIH KELAS
  // ============================================================
  //
  // Pemain bebas memilih jenjang mana pun dari 4 sampai 9, termasuk jenjang
  // di atas jenjangnya. Membuka seluruh pilihan adalah keputusan produk yang
  // disengaja: aplikasi ini dipakai lintas jenjang, dan seorang kakak yang
  // mendampingi adiknya, atau guru yang menyiapkan bahan, perlu dapat melihat
  // soal di luar jenjangnya sendiri.
  //
  // Membukanya TIDAK melemahkan apa pun, karena yang dilindungi bukan soalnya
  // melainkan KUNCI JAWABANNYA. Kunci hidup di `answer-keys.server.ts`, tidak
  // pernah dikirim ke browser, dan setiap jawaban tetap dinilai di server.
  // Membuka pilihan jenjang hanya membuka materi latihan, bukan jawabannya.
  //
  // Nilai yang tidak sah tetap ditolak dan dikembalikan ke jenjang pemain —
  // jadi masukan yang aneh tidak dapat menyimpangkan sesi.
  const grade = normalizeGrade(requestedGrade, jenjangKelas);
  const requestedSubjectId = expeditionStop
    ? grade <= 6
      ? "ipas"
      : "ips"
    : subjectId;

  // ============================================================
  // MATA PELAJARAN YANG DIMINTA
  // ============================================================
  //
  // Hanya mata pelajaran yang PUNYA SOAL untuk jenjang ini yang diterima.
  //
  // Sebelumnya penyaringnya hanya memeriksa keabsahan menurut kurikulum.
  // Akibatnya mata pelajaran yang sah tetapi belum berisi soal — misalnya
  // Bahasa Daerah sebelum banknya dibangun — tetap diterima, lalu pemilihan
  // soal turun ke aturan cadangan dan menyajikan soal dari mata pelajaran
  // LAIN. Pemain memilih Bahasa Indonesia dan mendapat soal matematika, tanpa
  // ada tanda apa pun bahwa permintaannya tidak terpenuhi.
  //
  // Nilai yang tidak sah dikembalikan menjadi `undefined`, dan `undefined`
  // berarti "seluruh mata pelajaran untuk jenjang ini" — bukan "tidak ada".
  const bolehDimainkan = getPlayableSubjects(grade).map((s) => s.id);
  const resolvedSubject =
    isKnownSubjectId(requestedSubjectId) &&
    bolehDimainkan.includes(requestedSubjectId)
      ? requestedSubjectId
      : undefined;

  let config: ReturnType<typeof buildSession>["config"];
  let questions: readonly Question[];
  let sessionId: string | null = null;

  if (user) {
    if (!requestId) throw new Error("ID permintaan sesi tidak tersedia. Silakan mulai ulang.");
    try {
      const started = await createSession({
        requestId,
        mode,
        gradeLevel: grade,
        subjectId: resolvedSubject,
        expeditionStopId: expeditionStop?.id,
      });
      const manifestQuestions = await fetchManifestQuestions(started.manifest, grade);
      const cfg = started.config;
      config = {
        mode: started.mode as GameModeId,
        questionCount: Number(cfg.questionCount ?? started.manifest.length),
        difficulty: Number(cfg.targetDifficulty ?? 2) as DifficultyLevel,
        timeLimitSeconds: typeof cfg.timeLimitSeconds === "number" ? cfg.timeLimitSeconds : null,
        immediateFeedback: cfg.immediateFeedback === true,
        lives: typeof cfg.lives === "number" ? cfg.lives : null,
      };
      questions = manifestQuestions;
      sessionId = started.sessionId;
    } catch (error) {
      console.error("Gagal membuat sesi akun beserta manifest.", error);
      if (expeditionStop) {
        throw new Error("Pos ekspedisi belum terbuka atau penyimpanan progres akun belum siap.");
      }
      throw new Error("Sesi akun tidak dapat disimpan dengan aman.");
    }
  } else {
    const dbQuestions = expeditionStop
      ? []
      : await fetchQuestionsForGrade(grade, resolvedSubject);
    const pool = selectQuestionPool(dbQuestions, { grade, subjectId: resolvedSubject });
    const guestSession = buildSession(mode, pool, SESSION_SEED, { grade, subjectId: resolvedSubject });
    config = guestSession.config;
    questions = guestSession.questions;
    if (expeditionStop && questions.length !== 5) {
      throw new Error("Pos ekspedisi membutuhkan lima soal. Bank soal belum cukup.");
    }
  }

  return {
    mode: config.mode,
    questions: questions.map(toPlayable),
    immediateFeedback: config.immediateFeedback,
    timeLimitSeconds: config.timeLimitSeconds,
    lives: config.lives,
    sessionId,
    isEphemeral: sessionId === null,
  };
}

/**
 * Menilai SATU jawaban seketika, untuk mode dengan umpan balik langsung.
 *
 * KEAMANAN: mengembalikan benar/salah dan kalimat umpan balik saja — tidak
 * pernah kunci jawaban, dan tidak pernah menyebut opsi mana yang benar.
 * Mengungkap kunci pada jawaban salah akan membuka enumerasi seluruh bank soal.
 *
 * Ini tidak membocorkan apa pun yang belum diketahui siswa: dalam kuis satu
 * percobaan, mengetahui jawaban sendiri benar atau salah adalah bagian dari
 * pengalaman belajar, bukan kebocoran. Tidak ada percobaan ulang per soal, jadi
 * ini juga tidak dapat dipakai menebak berulang.
 */
export async function checkAnswerAction(
  questionId: string,
  response: string,
  comboCount = 0,
  sessionId: string | null = null
): Promise<{
  isCorrect: boolean;
  feedback: string;
  awardedPoints: number;
  explanation: string | null;
  correctAnswer: string | null;
}> {
  // Soal dicari dari SELURUH sumber, bukan hanya soal lama. Tanpa ini, soal
  // dari bank baru tidak akan dikenali dan selalu dinilai salah.
  const question = findBuiltInQuestion(questionId);

  if (!question && !sessionId) {
    return {
      isCorrect: false,
      feedback: "Soal tidak dikenali. Lanjutkan ke soal berikutnya.",
      awardedPoints: 0,
      explanation: null,
      correctAnswer: null,
    };
  }

  const isCorrect = sessionId
    ? await gradeAnswer(questionId, response, sessionId)
    : question
      ? isAnswerCorrect(question, findAnswerKey(questionId), response)
      : false;

  // Poin dihitung SERVER dan dikirim untuk ditampilkan. Klien tidak pernah
  // menghitung sendiri: angka di layar harus sama dengan angka yang dicatat.
  const awardedPoints = isCorrect
    ? Math.round(
        basePointsForDifficulty(question?.difficulty ?? 1) *
          comboMultiplier(comboCount)
      )
    : 0;

  return {
    isCorrect,
    feedback: question
      ? buildFeedback(question, isCorrect)
      : isCorrect
        ? "Tepat sekali! Jawabanmu benar."
        : "Belum tepat. Coba ingat kembali materi yang dipelajari.",
    awardedPoints,
    explanation: null,
    correctAnswer: null,
  };
}

/**
 * Menilai sesi yang sudah dikerjakan.
 *
 * Menerima hanya id soal dan pilihan jawaban dari klien — tidak ada skor.
 * Bila sesi tersimpan, setiap jawaban dicatat ke `attempts` (append-only) dan
 * XP diberikan lewat RPC yang menghitungnya dari catatan tersebut.
 */
export async function submitSessionAction(
  mode: GameModeId,
  sessionId: string | null,
  answers: readonly { questionId: string; response: string; elapsedMs: number }[],
  subjectId?: string,
  requestedGrade?: number,
  expeditionStopId?: string
): Promise<ScorePayload> {
  const user = await getAuthUser();
  const expeditionStop = expeditionStopId
    ? getExpeditionStop(expeditionStopId)
    : undefined;
  if (expeditionStopId && (!expeditionStop || mode !== "quick_mission")) {
    throw new Error("Pos ekspedisi atau mode misi tidak valid.");
  }
  if (expeditionStop && user && !sessionId) {
    throw new Error("Sesi akun ekspedisi tidak tersimpan.");
  }

  let grade = normalizeGrade(
    requestedGrade,
    await resolveGrade(user?.id ?? null)
  );
  let requestedSubjectId = expeditionStop
    ? grade <= 6
      ? "ipas"
      : "ips"
    : subjectId;

  // ============================================================
  // MAPEL HARUS IKUT SAAT MENILAI — JANGAN DIABAIKAN
  // ============================================================
  //
  // Penilaian membangun ULANG daftar soal sesi untuk menentukan urutan
  // jawaban, dan pembangunan itu menyaring menurut mapel. Sebelumnya mapel
  // tidak diteruskan ke sini, sehingga sesi dibangun dari SELURUH mapel —
  // sementara yang disajikan hanya satu mapel.
  //
  // Akibatnya tidak ada satu pun soal yang cocok, seluruh jawaban tersaring
  // habis, dan layar hasil menampilkan "0 dari 0 soal benar". Permainan
  // tampak selesai, tetapi hasilnya kosong — persis seperti tidak ada yang
  // tercatat.
  //
  // Mapel dari klien tidak dapat dipakai untuk curang: nilai mapel hanya
  // menyaring soal mana yang BOLEH masuk hitungan. Mapel yang salah membuat
  // jawaban justru TERBUANG, bukan bertambah benar. Salah tebak hanya
  // merugikan diri sendiri, dan kuncinya tetap hanya ada di server.
  const mapelSah =
    isKnownSubjectId(requestedSubjectId) &&
    getPlayableSubjects(grade).some((s) => s.id === requestedSubjectId)
      ? requestedSubjectId
      : undefined;

  let canonicalMode = mode;
  let pool: readonly Question[];
  let submitted: SubmittedAnswer[];
  let manifestCount: number | null = null;

  if (user && sessionId) {
    const saved = await fetchOwnedSessionManifest(sessionId);
    if (saved.status !== "in_progress" && saved.status !== "completed" && saved.status !== "abandoned") {
      throw new Error("Status sesi tidak dikenal.");
    }
    canonicalMode = saved.mode as GameModeId;
    grade = saved.gradeLevel;
    requestedSubjectId = saved.subjectId ?? undefined;
    pool = await fetchManifestQuestions(saved.manifest, grade);
    const manifestIds = new Set(saved.manifest.map((entry) => entry.questionId));
    if (answers.some((answer) => !manifestIds.has(answer.questionId)) ||
        new Set(answers.map((answer) => answer.questionId)).size !== answers.length) {
      throw new Error("Jawaban tidak cocok dengan manifest sesi.");
    }
    const answerById = new Map(answers.map((answer) => [answer.questionId, answer]));
    submitted = saved.manifest.flatMap(({ questionId }) => {
      const answer = answerById.get(questionId);
      return answer ? [{ questionId, response: answer.response,
        elapsedMs: Number.isFinite(answer.elapsedMs) ? Math.max(0, answer.elapsedMs) : 0 }] : [];
    });
    manifestCount = saved.manifest.length;
  } else {
    const dbQuestions = expeditionStop && !user
      ? []
      : await fetchQuestionsForGrade(grade, mapelSah, expeditionStop?.id);
    if (expeditionStop && user && dbQuestions.length === 0) {
      throw new Error("Bank soal ekspedisi belum tersedia di penyimpanan akun.");
    }
    pool = selectQuestionPool(dbQuestions, { grade, subjectId: mapelSah, expeditionStopId: expeditionStop?.id });
    submitted = orderAnswersBySession(mode, pool, grade, mapelSah, answers);
  }

  // Penilaian mengikuti SUMBER SOAL, bukan selalu bank lokal.
  //
  // Bila sesi tersimpan di database, soal berasal dari tabel `questions` dan
  // kuncinya HANYA ada di tabel `question_keys` yang tertutup bagi klien.
  // Penilaian karena itu dilakukan lewat RPC `grade_answer`, sehingga kunci
  // tidak pernah meninggalkan database.
  //
  // Bila database belum siap (fallback), penilaian memakai bank lokal.
  const useDatabaseGrading = Boolean(user && sessionId);

  const graded = new Map<string, boolean>();
  const storedAttemptByQuestion = new Map<
    string,
    { questionId: string; response: string; isCorrect: boolean; awardedPoints: number }
  >();

  if (useDatabaseGrading) {
    const stored = await fetchSessionAttempts(sessionId!, user!.id);
    for (const item of stored) storedAttemptByQuestion.set(item.questionId, item);
    const isExactRetry =
      stored.length === submitted.length &&
      submitted.every(
        (answer) => storedAttemptByQuestion.get(answer.questionId)?.response === answer.response
      );

    if (isExactRetry) {
      for (const item of stored) graded.set(item.questionId, item.isCorrect);
    } else {
      const gradingResults = await Promise.all(
        submitted.map(async (answer) => ({
          questionId: answer.questionId,
          isCorrect: await gradeAnswer(
            answer.questionId,
            answer.response,
            sessionId ?? undefined
          ),
        }))
      );
      for (const item of gradingResults) {
        graded.set(item.questionId, item.isCorrect);
      }
    }
  }

  // Penilaian lokal memakai SELURUH kunci bawaan, termasuk kunci bank soal.
  // Tanpa ini, soal dari bank baru akan selalu dinilai salah pada jalur
  // tanpa database.
  // Kunci yang dipakai adalah SELURUH kunci bank, bukan hanya kunci lama dan
  // matematika. Daftar sebelumnya ketinggalan seluruh bank mata pelajaran
  // lain, sehingga soal Bahasa Inggris, IPA, IPS, Bahasa Daerah, Seni Budaya,
  // dan PJOK selalu dinilai SALAH pada jalur tanpa database — anak menjawab
  // benar tetapi dihitung salah, tanpa cara apa pun untuk menyadarinya.
  const result = scoreSession(
    [...BUILT_IN_QUESTIONS, ...pool],
    Object.values(SEMUA_KUNCI_BANK),
    submitted,
    canonicalMode
  );

  // Untuk jalur database, pakai hasil dari RPC — bukan hasil bank lokal.
  const answersWithGrading = result.answers.map((a) => {
    if (!useDatabaseGrading) return a;

    const isCorrect = graded.get(a.questionId) ?? false;
    const question = pool.find((item) => item.id === a.questionId) ?? findBuiltInQuestion(a.questionId);
    const savedAttempt = storedAttemptByQuestion?.get(a.questionId);
    const points =
      savedAttempt?.awardedPoints ??
      (isCorrect && question ? basePointsForDifficulty(question.difficulty) : 0);

    return {
      ...a,
      isCorrect,
      awardedPoints: points,
      feedback: question ? buildFeedback(question, isCorrect) : a.feedback,
    };
  });

  const correctCount = answersWithGrading.filter((a) => a.isCorrect).length;
  const totalPoints = answersWithGrading.reduce(
    (sum, a) => sum + a.awardedPoints,
    0
  );
  const accuracy =
    answersWithGrading.length === 0 ? 0 : correctCount / answersWithGrading.length;

  let totalXp: number | null = null;
  const expectedQuestionCount = manifestCount ?? pool.length;
  let sessionCompleted =
    expectedQuestionCount > 0 && submitted.length === expectedQuestionCount;

  if (user && sessionId) {
    // Catat seluruh jawaban dalam satu insert. attempts tetap append-only.
    const attempts = submitted.flatMap((answer) => {
      const question = pool.find((item) => item.id === answer.questionId) ?? findBuiltInQuestion(answer.questionId);
      if (!question) return [];

      const isCorrect = graded.get(answer.questionId) ?? false;

      return [{
        sessionId,
        questionId: answer.questionId,
        response: answer.response,
        isCorrect,
        awardedPoints: isCorrect
          ? basePointsForDifficulty(question.difficulty)
          : 0,
        elapsedMs: answer.elapsedMs,
      }];
    });
    if (!(await recordAttempts(attempts))) {
      throw new Error("Jawaban sesi gagal disimpan.");
    }
    if (manifestCount !== null && manifestCount > 0 && submitted.length === manifestCount) {
      if (!(await completeSession(sessionId))) throw new Error("Sesi gagal diselesaikan.");
      totalXp = await awardSessionXp(sessionId);
      sessionCompleted = true;
    } else if (!(await abandonSession(sessionId))) {
      throw new Error("Sesi parsial gagal ditutup.");
    } else {
      totalXp = (await fetchPlayerSummary())?.xp ?? 0;
      sessionCompleted = false;
    }
    // XP dihitung di database dari attempts yang baru dicatat — bukan dari
    // angka yang dikirim klien.
  }

  const persistedFeedback = user && sessionId
    ? await fetchSessionQuestionFeedback(sessionId)
    : [];
  const persistedFeedbackByQuestion = new Map(
    persistedFeedback.map((item) => [item.questionId, item])
  );

  return {
    totalPoints,
    maxPoints: result.maxPoints,
    correctCount,
    accuracy,
    mode: canonicalMode,
    xpAwarded: user && sessionId && submitted.length !== manifestCount ? 0 : result.xpAwarded,
    totalXp,
    sessionCompleted,
    longestCombo: result.longestCombo,
    answers: answersWithGrading.map((a) => ({
      questionId: a.questionId,
      isCorrect: a.isCorrect,
      awardedPoints: a.awardedPoints,
      feedback: a.feedback,
      explanation:
        persistedFeedbackByQuestion.get(a.questionId)?.explanation ??
        findBuiltInExplanation(a.questionId)?.explanation ??
        null,
      correctAnswer:
        persistedFeedbackByQuestion.get(a.questionId)?.correctAnswer ??
        findCorrectAnswerText(a.questionId),
      comboCount: a.comboCount,
      multiplier: a.multiplier,
    })),
  };
}

/**
 * Menentukan tingkat kesulitan berikutnya dari riwayat siswa.
 * Dipakai mode adaptif; mengembalikan nilai aman bila riwayat belum ada.
 */
export async function nextDifficultyAction(
  recentAccuracy: number | undefined
): Promise<number> {
  return resolveDifficulty("adaptive", recentAccuracy);
}
