import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261230130000_phase_2_p0_integrity.sql"),
  "utf8"
);
const SESSION_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql"),
  "utf8"
);
const EXPEDITION_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261229080234_place_based_expedition.sql"),
  "utf8"
);
const AVATAR_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231100000_private_profile_avatars.sql"),
  "utf8"
);
const REPOSITORY = readFileSync(
  join(process.cwd(), "src/lib/game/repository.ts"),
  "utf8"
);
const ACTIONS = readFileSync(
  join(process.cwd(), "src/app/play/actions.ts"),
  "utf8"
);
const PROGRESS = readFileSync(
  join(process.cwd(), "src/lib/learning/progress.server.ts"),
  "utf8"
);

describe("kontrak keamanan Phase 2 P0 (pemeriksaan sumber, bukan tes DB)", () => {
  it("menolak pembuatan manifest dengan kredensial authenticated", () => {
    expect(SESSION_MIGRATION).toContain("auth.uid()");
    expect(SESSION_MIGRATION).toContain("set search_path = ''");
    expect(SESSION_MIGRATION).toMatch(/start_game_session\([\s\S]*?\) to authenticated;/);
    expect(SESSION_MIGRATION).toContain("revoke all on table public.session_question_manifest from public, anon, authenticated, service_role");
    expect(SESSION_MIGRATION).toContain("start_request_id");
  });

  it("1. menolak grading untuk soal yang tidak tercantum di manifest", () => {
    expect(MIGRATION).toContain("join public.session_question_manifest manifest");
    expect(MIGRATION).toContain("manifest.question_id = target_question");
    expect(MIGRATION).toContain("session.status = 'in_progress'");
  });

  it("2. menolak attempt untuk soal published lain yang bukan anggota manifest", () => {
    expect(MIGRATION).toContain("Soal bukan bagian manifest sesi");
    expect(MIGRATION).toContain("and manifest.question_id = new.question_id");
    expect(MIGRATION).toContain("question.is_published");
    expect(MIGRATION).toContain("Jawaban tidak cocok dengan manifest sesi");
  });

  it("3. menolak soal sama yang diulang dengan indeks berbeda", () => {
    expect(MIGRATION).toContain("Indeks attempt tidak sesuai manifest");
    expect(MIGRATION).toContain("Evidence soal ini sudah tercatat");
    expect(MIGRATION).toContain("session_question_manifest_unique_question unique (session_id, question_id)");
    expect(REPOSITORY).not.toMatch(/itemIndex:\s*index/);
  });

  it("4. menerima retry identik dan menolak retry dengan response berbeda", () => {
    expect(MIGRATION).toContain("Retry berbeda dari jawaban yang sudah disimpan");
    expect(MIGRATION).toContain("return manifest_count;");
    expect(ACTIONS).toContain("fetchSessionAttempts(sessionId!, user!.id)");
    expect(ACTIONS).toContain("isExactRetry");
  });

  it("5. menolak penyelesaian sesi kosong", () => {
    expect(MIGRATION).toContain("manifest_count = 0");
    expect(MIGRATION).toContain("Sesi belum memiliki seluruh jawaban manifest");
  });

  it("6. menolak penyelesaian sesi parsial", () => {
    expect(MIGRATION).toContain("Sesi belum memiliki seluruh jawaban manifest");
    expect(MIGRATION).toContain("attempt_count <> manifest_count");
  });

  it("7. membuat grading sesi selesai menghasilkan false", () => {
    expect(MIGRATION).toContain("session.status = 'in_progress'");
  });

  it("8. menolak siswa membaca snapshot siswa lain", () => {
    expect(PROGRESS).toContain('scope === "personal" && user.id !== userId');
    expect(PROGRESS).toContain('.eq("user_id", userId)');
    expect(PROGRESS).toContain('.in("game_sessions.config->>manifestVersion", ["1", "2"])');
  });

  it("membuat sesi akun dari database dan submit memakai manifest tersimpan", () => {
    expect(REPOSITORY).toContain('rpc("start_game_session"');
    expect(REPOSITORY).toContain('rpc("get_session_manifest"');
    expect(REPOSITORY).toContain("fetchManifestQuestions");
    expect(REPOSITORY).not.toContain("createAdminClient");
    expect(ACTIONS).toContain("fetchOwnedSessionManifest(sessionId)");
    expect(ACTIONS).toContain("saved.manifest.flatMap");
    expect(ACTIONS).toContain("buildSession(mode, pool");
  });

  it("menetapkan mode, difficulty, urutan final, dan versi algoritme di SQL", () => {
    expect(SESSION_MIGRATION).toContain("when 'quick_mission' then wanted_count := 5; target_difficulty := 2");
    expect(SESSION_MIGRATION).toContain("when 'random_practice' then wanted_count := 10; target_difficulty := 2");
    expect(SESSION_MIGRATION).toContain("when 'academy_exam' then wanted_count := 20; target_difficulty := 3");
    expect(SESSION_MIGRATION).toContain("when 'duel_arena' then wanted_count := 10; target_difficulty := 3");
    expect(SESSION_MIGRATION).toContain("selectionAlgorithmVersion");
    expect(SESSION_MIGRATION).toContain("row_number() over (order by pg_catalog.md5(generated_seed::text || ':final:'");
  });

  it("9. menolak guru membaca siswa di luar organisasi/kelas yang berwenang", () => {
    expect(PROGRESS).toContain('"can_view_student_competency"');
    expect(MIGRATION).toContain("staff_class.member_role = 'teacher'");
    expect(MIGRATION).toContain("student_class.user_id = target_student");
    expect(MIGRATION).toContain("staff.role in ('owner', 'admin')");
  });

  it("10. guru berwenang mendapat snapshot satu siswa dengan identitas, bukan progres guru", () => {
    expect(PROGRESS).toContain('scope === "student"');
    expect(PROGRESS).toContain("studentId: userId");
    expect(PROGRESS).toContain('.eq("user_id", userId)');
  });
});

describe("kontrak sumber urutan pos ekspedisi (bukan tes DB)", () => {
  it("start RPC mengunci progres akun dan menolak lompat pos", () => {
    expect(SESSION_MIGRATION).toContain("actor_id::text || ':expedition'");
    expect(SESSION_MIGRATION).toContain("expedition_sequence <> completed_count + 1");
    expect(SESSION_MIGRATION).toContain("target_expedition_stop_id");
    expect(SESSION_MIGRATION).toContain("actual_count <> 5");
  });

  it("completion RPC masih memvalidasi urutan pos dan lima attempt", () => {
    expect(MIGRATION).toContain("stop_sequence <> completed_count + 1");
    expect(MIGRATION).toContain("manifest_count = 0 or attempt_count <> manifest_count");
    expect(EXPEDITION_MIGRATION).toContain("insert into public.expedition_progress");
  });
});

describe("kontrak sumber privasi avatar (bukan tes DB)", () => {
  it("mengunci bucket privat dan menghilangkan policy public-read", () => {
    expect(AVATAR_MIGRATION).toContain("set public = false");
    expect(AVATAR_MIGRATION).toContain("drop policy if exists avatars_public_read");
    expect(AVATAR_MIGRATION).toContain("avatars_owner_manage");
  });
});
