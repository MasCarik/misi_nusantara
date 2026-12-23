"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/auth/session";

export interface AuthActionState {
  error: string | null;
  message: string | null;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeRedirectPath(
    typeof formData.get("next") === "string"
      ? String(formData.get("next"))
      : null,
    "/dashboard"
  );

  if (!email || !password) {
    return {
      error: "Email dan kata sandi wajib diisi.",
      message: null,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: "Email atau kata sandi tidak sesuai.",
      message: null,
    };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (displayName.length < 2 || displayName.length > 100) {
    return {
      error: "Nama tampilan harus antara 2 hingga 100 karakter.",
      message: null,
    };
  }

  if (!email || !email.includes("@")) {
    return {
      error: "Masukkan alamat email yang valid.",
      message: null,
    };
  }

  if (password.length < 8) {
    return {
      error: "Kata sandi minimal 8 karakter.",
      message: null,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
      },
    },
  });

  if (error) {
    return {
      error: "Pendaftaran gagal. Pastikan email belum terdaftar dan coba lagi.",
      message: null,
    };
  }

  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/dashboard");
  }

  return {
    error: null,
    message:
      "Akun berhasil dibuat. Silakan periksa email kamu untuk konfirmasi sebelum masuk.",
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
