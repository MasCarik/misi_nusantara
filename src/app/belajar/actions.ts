"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/session";
import {
  parseLearningPostImportFile,
  type LearningPostImportRow,
} from "@/lib/learning-path/import.server";
import { createClient } from "@/lib/supabase/server";

const CONTENT_ROLES = new Set(["superadmin", "admin", "operator"]);
const PUBLISH_ROLES = new Set(["superadmin", "admin"]);

async function getAuthorizedClient(allowed: ReadonlySet<string>) {
  const supabase = await createClient();
  const { data: role, error } = await supabase.rpc("get_question_bank_role");
  if (error || !role || !allowed.has(role)) throw new Error("Akses pusat materi ditolak.");
  return { supabase, role };
}

export async function saveLearningPostProgressAction(
  postId: string,
  stageIndex: number,
  markCompleted: boolean,
) {
  await requireAuth("/belajar");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(postId) || !Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex > 5 || typeof markCompleted !== "boolean") {
    return { ok: false as const, message: "Tahap belajar tidak valid." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_learning_post_progress", {
    target_post_id: postId,
      target_stage: stageIndex,
    mark_completed: markCompleted,
  });
  if (error) return { ok: false as const, message: error.message };
  revalidatePath("/belajar");
  return { ok: true as const, completed: Boolean(data?.[0]?.completed_at) };
}

export async function checkLearningPostActivityAction(postId: string, submittedAnswer: string) {
  await requireAuth("/belajar");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(postId) || typeof submittedAnswer !== "string" || submittedAnswer.trim().length < 1 || submittedAnswer.length > 4096) {
    return { ok: false as const, message: "Jawaban belum valid." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("check_learning_post_activity", {
    target_post_id: postId,
    submitted_option_id: submittedAnswer,
  });
  if (error || !data?.[0]) return { ok: false as const, message: "Cek pemahaman belum dapat diperiksa. Periksa susunanmu, lalu coba lagi." };
  return { ok: true as const, ...data[0] };
}

export async function previewLearningPostImportAction(formData: FormData) {
  await requireAuth("/admin/materi");
  try {
    const { supabase } = await getAuthorizedClient(CONTENT_ROLES);
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false as const, message: "Pilih berkas XLSX, CSV, atau TSV." };
    const { data: references, error } = await supabase.rpc("get_learning_post_import_reference");
    if (error) throw error;
    return { ok: true as const, ...await parseLearningPostImportFile(file, references ?? []) };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Berkas materi belum dapat diperiksa." };
  }
}

export async function importLearningPostBatchAction(
  requestId: string,
  fileName: string,
  rows: LearningPostImportRow[],
) {
  await requireAuth("/admin/materi");
  try {
    const { supabase } = await getAuthorizedClient(CONTENT_ROLES);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
      return { ok: false as const, message: "ID permintaan tidak valid. Pratinjau berkas lagi." };
    }
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > 100 || typeof fileName !== "string" || !fileName.trim()) {
      return { ok: false as const, message: "Impor harus berisi 1 sampai 100 pos yang valid." };
    }
    const { data, error } = await supabase.rpc("import_learning_post_batch", {
      p_request_id: requestId,
      p_file_name: fileName.replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 200),
      p_posts: rows,
    });
    if (error) return { ok: false as const, message: error.message || "Pos belum berhasil diimpor." };
    revalidatePath("/admin/materi");
    revalidatePath("/belajar");
    return { ok: true as const, imported: data ?? rows.length };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Impor materi belum berhasil." };
  }
}

export async function setLearningPostPublicationAction(formData: FormData): Promise<never> {
  await requireAuth("/admin/materi");
  const { supabase } = await getAuthorizedClient(PUBLISH_ROLES);
  const postId = String(formData.get("post_id") ?? "");
  const publish = String(formData.get("publish") ?? "") === "true";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(postId)) redirect("/admin/materi?status=invalid");
  const { data, error } = await supabase.rpc("set_learning_post_publication", {
    target_post_id: postId,
    should_publish: publish,
  });
  if (error || !data) redirect("/admin/materi?status=failed");
  revalidatePath("/admin/materi");
  revalidatePath("/belajar");
  revalidatePath(`/belajar/pos/${postId}`);
  redirect(`/admin/materi?status=${publish ? "published" : "draft"}`);
}
