"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/session";
import { parseQuestionImportFile } from "@/lib/admin/question-import.server";
import type { QuestionImportRow } from "@/lib/admin/question-import.server";
import { createClient } from "@/lib/supabase/server";

const BANK_ROLES = new Set(["superadmin", "admin", "operator"]);
const MANAGER_ROLES = new Set(["superadmin", "admin"]);

async function getAuthorizedClient(allowed: ReadonlySet<string>) {
  const supabase = await createClient();
  const { data: role, error } = await supabase.rpc("get_question_bank_role");
  if (error || !role || !allowed.has(role)) {
    throw new Error("Akses pusat bank soal ditolak.");
  }
  return { supabase, role };
}

export async function previewQuestionImportAction(formData: FormData) {
  await requireAuth("/admin/bank-soal");
  try {
    const { supabase } = await getAuthorizedClient(BANK_ROLES);
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false as const, message: "Pilih berkas XLSX, CSV, atau TSV." };
    }
    const { data: references, error } = await supabase.rpc("get_question_bank_import_reference");
    if (error) throw error;

    const result = await parseQuestionImportFile(file, references ?? []);
    return {
      ok: true as const,
      fileName: result.fileName,
      rows: result.rows,
      errors: result.errors,
    };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error
        ? error.message
        : "Berkas belum dapat dipratinjau. Periksa format dan coba lagi.",
    };
  }
}

export async function importQuestionBatchAction(
  requestId: string,
  fileName: string,
  rows: QuestionImportRow[]
) {
  await requireAuth("/admin/bank-soal");
  try {
    const { supabase } = await getAuthorizedClient(BANK_ROLES);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) {
      return { ok: false as const, message: "ID impor tidak valid. Pratinjau berkas lagi." };
    }
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > 500) {
      return { ok: false as const, message: "Impor harus berisi 1 sampai 500 soal." };
    }
    if (typeof fileName !== "string" || fileName.length < 1 || fileName.length > 200) {
      return { ok: false as const, message: "Nama berkas tidak valid." };
    }

    const { data, error } = await supabase.rpc("import_question_batch", {
      p_request_id: requestId,
      p_file_name: fileName.replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 200),
      p_rows: rows,
    });
    if (error) {
      return { ok: false as const, message: error.message || "Soal tidak berhasil diimpor." };
    }

    revalidatePath("/admin/bank-soal");
    return { ok: true as const, imported: data ?? rows.length };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error ? error.message : "Impor tidak berhasil.",
    };
  }
}

export async function setQuestionPublicationAction(formData: FormData) {
  const { supabase, role } = await getAuthorizedClient(MANAGER_ROLES);
  const questionId = String(formData.get("question_id") ?? "");
  const shouldPublish = String(formData.get("publish") ?? "") === "true";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(questionId)) {
    redirect("/admin/bank-soal?error=question");
  }
  const { error } = await supabase.rpc("set_question_publication", {
    p_target_question_id: questionId,
    p_should_publish: shouldPublish,
  });
  if (error) {
    redirect("/admin/bank-soal?error=publish");
  }

  revalidatePath("/admin/bank-soal");
  revalidatePath("/play");
  redirect(`/admin/bank-soal?updated=${shouldPublish ? "published" : "draft"}&role=${role}`);
}

export async function setQuestionBankStaffAction(formData: FormData) {
  const { supabase, role } = await getAuthorizedClient(new Set(["superadmin"]));
  const email = String(formData.get("email") ?? "").trim();
  const targetRole = String(formData.get("role") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!email || email.length > 320 || !["admin", "operator"].includes(targetRole)) {
    redirect("/admin/bank-soal?staff=invalid");
  }
  const { error } = await supabase.rpc("set_question_bank_staff", {
    p_target_email: email,
    p_target_role: targetRole,
    p_should_be_active: active,
  });
  if (error) {
    const issue = error.message.includes("belum terdaftar")
      ? "unregistered"
      : error.message.includes("email tidak valid")
        ? "invalid"
        : "save";
    redirect(`/admin/bank-soal?staff=${issue}`);
  }

  revalidatePath("/admin/bank-soal");
  redirect(`/admin/bank-soal?staff=${active ? "saved" : "revoked"}&role=${role}`);
}
