/**
 * Lapisan akses data permainan.
 *
 * Halaman dan Server Action tidak memanggil Supabase secara langsung. Seluruh
 * kueri lewat sini, sehingga:
 *   - Aturan akses berada di satu tempat, bukan tersebar di setiap halaman.
 *   - Kegagalan database dapat ditangani seragam.
 *   - Skema dapat berubah tanpa menyentuh komponen.
 *
 * PENTING: modul ini tidak pernah membaca `question_keys`. Kunci hanya
 * disentuh oleh RPC `grade_answer` di database. Menambahkan kueri ke tabel itu
 * di sini akan merusak isolasi kunci jawaban.
 */

import { createClient } from "@/lib/supabase/server";
import type { Question, DifficultyLevel, QuestionType } from "@/lib/game/types";

export interface CurriculumQuestion extends Question {
  readonly objectiveCode: string;
  readonly contextRef?: string;
}

export interface PlayerSummary {
  readonly xp: number;
  readonly level: number;
  readonly streakDays: number;
}

/**
 * Mengambil soal yang boleh dilihat pengguna saat ini.
 *
 * Soal yang belum diterbitkan hanya terlihat oleh guru dan admin — kebijakan
 * RLS `questions_select_published_or_staff` yang menegakkannya, bukan kode ini.
 */
export async function fetchQuestionsForGrade(
  grade: number,
  subjectId?: string,
  expeditionStopId?: string
): Promise<CurriculumQuestion[]> {
  const supabase = await createClient();

  let query = supabase
    .from("questions")
    .select(
      "id, prompt, options, question_type, difficulty, grade_level, subject_id, context_ref, objective_id"
    )
    .eq("grade_level", grade)
    .order("difficulty", { ascending: true });

  if (subjectId) {
    query = query.eq("subject_id", subjectId);
  }
  if (expeditionStopId) {
    query = query.eq("context_ref", `expedition-${expeditionStopId}`);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Gagal mengambil soal dari database:", error);
    return [];
  }
  if (!data) {
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    type: row.question_type as QuestionType,
    difficulty: row.difficulty as DifficultyLevel,
    prompt: row.prompt,
    options: Array.isArray(row.options)
      ? (row.options as { id: string; text: string }[])
      : [],
    objectiveId: row.objective_id,
    objectiveCode: row.objective_id,
    subjectId: row.subject_id,
    grade: row.grade_level,
    contextRef: row.context_ref ?? undefined,
  })).filter((question) =>
    expeditionStopId
      ? question.contextRef === `expedition-${expeditionStopId}`
      : !question.contextRef?.startsWith("expedition-")
  );
}

/**
 * Menilai satu jawaban lewat RPC security definer.
 *
 * Mengembalikan boolean saja. Kunci jawaban tidak pernah meninggalkan
 * database — inilah alasan penilaian harus lewat RPC, bukan dibandingkan di
 * aplikasi.
 */
export async function gradeAnswer(
  questionId: string,
  response: string,
  sessionId?: string
): Promise<boolean> {
  if (!sessionId) {
    throw new Error("Sesi diperlukan untuk menilai jawaban.");
  }
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("grade_answer", {
    target_question: questionId,
    submitted_response: response,
    target_session: sessionId,
  });

  if (error) {
    throw error;
  }

  return data === true;
}

/** Membuat sesi permainan baru dan mengembalikan id-nya. */
export async function createSession(input: {
  mode: string;
  gradeLevel: number;
  seed: number;
  config: Record<string, unknown>;
}): Promise<string | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("game_sessions")
    .insert({
      user_id: user.id,
      mode: input.mode,
      grade_level: input.gradeLevel,
      seed: input.seed,
      config: input.config,
      status: "in_progress",
    })
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data.id;
}

/** Membuat sesi ekspedisi melalui RPC yang memvalidasi urutan pos di database. */
export async function createExpeditionSession(input: {
  stopId: string;
  gradeLevel: number;
  seed: number;
  config: Record<string, unknown>;
}): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_expedition_session", {
    target_stop_id: input.stopId,
    target_grade_level: input.gradeLevel,
    target_seed: input.seed,
    base_config: input.config,
  });

  if (error) {
    throw error;
  }
  if (typeof data !== "string") {
    throw new Error("RPC sesi ekspedisi mengembalikan respons yang tidak valid.");
  }

  return data;
}

/** Pos akun dibaca dari ledger yang hanya dapat ditulis RPC penyelesaian sesi. */
export async function fetchCompletedExpeditionStops(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expedition_progress")
    .select("stop_id")
    .order("completed_at", { ascending: true });

  if (error) {
    throw error;
  }

  return data.map((row) => row.stop_id);
}

/**
 * Menyimpan jawaban satu per satu saat siswa menjawab.
 *
 * Tabel `attempts` bersifat append-only: siswa tidak memiliki kebijakan UPDATE
 * atau DELETE, sehingga riwayat tidak dapat diubah setelah tercatat.
 */
export async function recordAttempt(input: {
  sessionId: string;
  questionId: string;
  itemIndex: number;
  response: string;
  isCorrect: boolean;
  awardedPoints: number;
  elapsedMs: number;
}): Promise<boolean> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { error } = await supabase.from("attempts").insert({
    session_id: input.sessionId,
    user_id: user.id,
    question_id: input.questionId,
    item_index: input.itemIndex,
    response: input.response,
    is_correct: input.isCorrect,
    awarded_points: input.awardedPoints,
    elapsed_ms: Math.max(0, Math.round(input.elapsedMs)),
  });

  return !error;
}

/** Menyimpan seluruh jawaban sesi dalam satu permintaan database. */
export async function recordAttempts(
  inputs: readonly {
    sessionId: string;
    questionId: string;
    itemIndex: number;
    response: string;
    isCorrect: boolean;
    awardedPoints: number;
    elapsedMs: number;
  }[]
): Promise<boolean> {
  if (inputs.length === 0) return true;
  const sessionId = inputs[0]?.sessionId;
  if (!sessionId) return false;

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_session_attempts", {
    target_session: sessionId,
    submitted_attempts: inputs.map((input, index) => ({
      questionId: input.questionId,
      itemIndex: index,
      response: input.response,
      elapsedMs: Math.max(0, Math.round(input.elapsedMs)),
    })),
  });

  return !error;
}

/** Menandai sesi selesai. Skor tetap tidak dapat diubah dari sini. */
export async function completeSession(sessionId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("complete_session", {
    target_session: sessionId,
  });
  if (error) return false;
  return data === true;
}

/**
 * Memberikan XP untuk sesi yang sudah selesai.
 *
 * XP dihitung di dalam database dari `attempts` yang sudah terekam, bukan dari
 * nilai yang dikirim aplikasi. Fungsi ini idempoten per sesi, jadi memanggilnya
 * dua kali tidak menggandakan XP.
 */
export async function awardSessionXp(sessionId: string): Promise<number> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("award_session_xp", {
    target_session: sessionId,
  });

  if (error) {
    throw error;
  }

  if (typeof data !== "number") {
    throw new Error("RPC pemberian XP mengembalikan respons yang tidak valid.");
  }

  return data;
}

/** Ringkasan progres pemain. XP di sini adalah cache dari ledger. */
export async function fetchPlayerSummary(): Promise<PlayerSummary | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("player_profiles")
    .select("xp, level, streak_days")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) {
    return { xp: 0, level: 1, streakDays: 0 };
  }

  return {
    xp: data.xp,
    level: data.level,
    streakDays: data.streak_days,
  };
}

/** Mengambil tujuan pembelajaran yang sah untuk sebuah jenjang. */
export async function fetchObjectivesForGrade(
  grade: number,
  subjectId?: string
): Promise<{ id: string; description: string; subjectId: string }[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("learning_objectives")
    .select("id, description, topics!inner(subject_id, grade_level)")
    .eq("topics.grade_level", grade);

  if (error || !data) {
    return [];
  }

  return data
    .map((row) => {
      const topic = row.topics as { subject_id?: string } | null;
      return {
        id: row.id,
        description: row.description,
        subjectId: topic?.subject_id ?? "",
      };
    })
    .filter((o) => (subjectId ? o.subjectId === subjectId : true));
}
