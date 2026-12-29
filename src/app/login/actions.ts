"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/auth/session";
import { canRegister, currentYear } from "@/lib/privacy/consent.server";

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
  const rawBirthYear = String(formData.get("birth_year") ?? "").trim();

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

  // ============================================================
  // TAHUN LAHIR — WAJIB, DAN MENENTUKAN APAKAH PENDAFTARAN BOLEH LANJUT
  // ============================================================
  //
  // Tahun lahir bukan sekadar data profil. Ia menentukan apakah pengguna ini
  // anak, dan karenanya apakah data pribadinya boleh diproses tanpa
  // persetujuan wali. Karena itu ia diminta SEBELUM akun dibuat, bukan
  // sesudahnya — meminta setelahnya berarti data sudah terlanjur tersimpan.
  //
  // Nilai yang tidak wajar DITOLAK, bukan diperlakukan sebagai "tidak
  // diketahui". Keduanya berujung pada penolakan yang sama, tetapi alasannya
  // berbeda bagi pengguna, dan pesan yang jelas lebih baik daripada penolakan
  // yang membingungkan.
  if (!/^[0-9]{4}$/.test(rawBirthYear)) {
    return {
      error: "Masukkan tahun lahirmu dalam 4 angka, misalnya 2012.",
      message: null,
    };
  }

  const birthYear = Number(rawBirthYear);
  const year = currentYear();

  if (birthYear < 1900 || birthYear > year) {
    return {
      error: `Tahun lahir harus antara 1900 dan ${year}.`,
      message: null,
    };
  }

  const registration = canRegister(birthYear);

  if (!registration.allowed) {
    return {
      error:
        "Karena kamu masih di bawah 18 tahun, pendaftaran akun memerlukan " +
        "persetujuan orang tua atau wali. Kamu tetap bisa bermain tanpa akun — " +
        "progresmu tersimpan di perangkat ini.",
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
        // Disimpan oleh trigger handle_new_user() ke profiles.birth_year.
        birth_year: birthYear,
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
