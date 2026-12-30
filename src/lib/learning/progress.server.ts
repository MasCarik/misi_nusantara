import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  buildCompetencyProgress,
  type CompetencyEvidence,
  type CompetencyProgress,
} from "@/lib/learning/competency";

const MAX_RECENT_ATTEMPTS = 1000;

export type CompetencySnapshot =
  | {
      readonly available: false;
      readonly reason: "error" | "unauthorized";
    }
  | {
      readonly available: true;
      readonly scope: "personal";
      readonly ownerId: string;
      readonly items: readonly (CompetencyProgress & {
        readonly description: string;
      })[];
      readonly evidenceWindow: "recent-1000";
    }
  | {
      readonly available: true;
      readonly scope: "student";
      readonly studentId: string;
      readonly items: readonly (CompetencyProgress & {
        readonly description: string;
      })[];
      readonly evidenceWindow: "recent-1000";
    };

/**
 * Menyusun progres dari jawaban terbaru akun yang sedang login.
 *
 * Satu kueri memakai RLS attempts/sessions/questions. Hanya sesi selesai yang
 * masuk; jawaban ganda dibuang oleh evaluator domain. Error dibedakan dari
 * data kosong agar aplikasi tidak keliru menyebut siswa belum mulai.
 */
async function fetchSnapshotForOwner(
  userId: string,
  scope: "personal" | "student"
): Promise<CompetencySnapshot> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { available: false, reason: "unauthorized" };

  if (scope === "personal" && user.id !== userId) {
    return { available: false, reason: "unauthorized" };
  }
  if (scope === "student" && user.id !== userId) {
    const { data: allowed, error: authorizationError } = await supabase.rpc(
      "can_view_student_competency",
      { target_student: userId }
    );
    if (authorizationError || allowed !== true) {
      return { available: false, reason: "unauthorized" };
    }
  }

  const { data, error } = await supabase
    .from("attempts")
    .select(
      "user_id, session_id, question_id, is_correct, game_sessions!inner(status, config), questions!inner(objective_id, subject_id, grade_level, difficulty, learning_objectives!inner(description))"
    )
    .eq("user_id", userId)
    .eq("game_sessions.status", "completed")
    .in("game_sessions.config->>manifestVersion", ["1", "2"])
    .order("answered_at", { ascending: false })
    .limit(MAX_RECENT_ATTEMPTS);

  if (error || !data) {
    console.error("Gagal membaca bukti belajar untuk ringkasan kompetensi.");
    return { available: false, reason: "error" };
  }

  const evidence: CompetencyEvidence[] = data.map((row) => {
    const question = row.questions;
    return {
      objectiveId: question.objective_id,
      sessionId: row.session_id,
      questionId: row.question_id,
      difficulty: question.difficulty,
      isCorrect: row.is_correct,
      grade: question.grade_level,
      subjectId: question.subject_id,
    };
  });

  const descriptionByObjective = new Map(
    data.map((row) => [row.questions.objective_id, row.questions.learning_objectives.description])
  );

  const items = buildCompetencyProgress(evidence).map((item) => ({
      ...item,
      description: descriptionByObjective.get(item.objectiveId) ?? item.objectiveId,
    }));
  if (scope === "personal") {
    return {
      available: true,
      scope,
      ownerId: userId,
      items,
      evidenceWindow: "recent-1000",
    };
  }
  return {
    available: true,
    scope,
    studentId: userId,
    items,
    evidenceWindow: "recent-1000",
  };
}

/** Snapshot hanya untuk akun siswa yang sedang terautentikasi. */
export function fetchCompetencySnapshot(userId: string): Promise<CompetencySnapshot> {
  return fetchSnapshotForOwner(userId, "personal");
}

/** Snapshot satu siswa tertentu setelah otorisasi database berbasis kelas/organisasi. */
export function fetchStudentCompetencySnapshot(
  studentId: string
): Promise<CompetencySnapshot> {
  return fetchSnapshotForOwner(studentId, "student");
}
