"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  isKnownSubjectId,
  JENJANG_MAKSIMUM,
  JENJANG_MINIMUM,
} from "@/lib/curriculum/framework";
import { isLearningGoal } from "@/lib/profile/preferences";
import { currentYear } from "@/lib/privacy/consent.server";
import { ACTIVE_GRADE_COOKIE } from "@/lib/curriculum/active-grade";

export interface ProfileActionState {
  error: string | null;
  message: string | null;
}

export interface AvatarActionState {
  error: string | null;
  avatarUrl: string | null;
  storedAvatarUrl: string | null;
}

export async function saveUploadedAvatarAction(
  objectPath: string
): Promise<AvatarActionState> {
  const user = await requireAuth("/profile");
  const expectedPath = `${user.id}/avatar`;
  if (objectPath !== expectedPath) {
    return { error: "Lokasi foto profil tidak valid.", avatarUrl: null, storedAvatarUrl: null };
  }

  const supabase = await createClient();
  const { data: files, error: listError } = await supabase.storage
    .from("avatars")
    .list(user.id, { search: "avatar", limit: 100 });
  if (listError || !files?.some((file) => file.name === "avatar")) {
    return {
      error: "Foto belum ditemukan di penyimpanan. Coba unggah sekali lagi.",
      avatarUrl: null,
      storedAvatarUrl: null,
    };
  }

  const { data } = supabase.storage.from("avatars").getPublicUrl(expectedPath);
  const storedAvatarUrl = data.publicUrl;
  const { data: signed, error: signingError } = await supabase.storage
    .from("avatars")
    .createSignedUrl(expectedPath, 60 * 60);
  if (signingError || !signed?.signedUrl) {
    return {
      error: "Foto terunggah, tetapi tautan privat gagal dibuat. Muat ulang profil untuk mencoba lagi.",
      avatarUrl: null,
      storedAvatarUrl: null,
    };
  }
  const { data: profile, error } = await supabase
    .from("profiles")
    .update({ avatar_url: storedAvatarUrl })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !profile) {
    return {
      error: "Foto berhasil diunggah, tetapi belum terpasang ke profil. Coba lagi.",
      avatarUrl: null,
      storedAvatarUrl: null,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { error: null, avatarUrl: signed.signedUrl, storedAvatarUrl };
}

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const user = await requireAuth("/profile");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const rawAvatarUrl = String(formData.get("avatar_url") ?? "").trim();
  const rawPreferredGrade = String(formData.get("preferred_grade") ?? "");
  const preferredGrade = Number(rawPreferredGrade);
  const rawFavoriteSubject = String(formData.get("favorite_subject") ?? "");
  const favoriteSubject = rawFavoriteSubject || null;
  const rawLearningGoal = String(formData.get("learning_goal") ?? "");
  const rawBirthYear = String(formData.get("birth_year") ?? "").trim();

  if (displayName.length < 2 || displayName.length > 100) {
    return {
      error: "Nama tampilan harus terdiri dari 2 sampai 100 karakter.",
      message: null,
    };
  }

  if (
    !Number.isInteger(preferredGrade) ||
    preferredGrade < JENJANG_MINIMUM ||
    preferredGrade > JENJANG_MAKSIMUM
  ) {
    return { error: "Pilih jenjang kelas 4 sampai 9.", message: null };
  }
  if (favoriteSubject && !isKnownSubjectId(favoriteSubject)) {
    return { error: "Pilih mata pelajaran yang tersedia.", message: null };
  }
  if (!isLearningGoal(rawLearningGoal)) {
    return { error: "Pilih tujuan belajar yang tersedia.", message: null };
  }

  // ============================================================
  // HAK KOREKSI — TAHUN LAHIR DAPAT DIPERBAIKI
  // ============================================================
  //
  // Tahun lahir menentukan apakah akun ini memerlukan persetujuan wali, jadi
  // ia justru data yang paling mungkin salah dan paling perlu dapat diperbaiki
  // — misalnya anak yang salah mengetik tahunnya saat mendaftar dan mendapati
  // dirinya terblokir.
  //
  // Mengosongkan kolom diperbolehkan dan berarti "tidak diketahui", yang
  // diperlakukan fail-closed sebagai "perlu persetujuan". Itu lebih aman
  // daripada memaksa anak memasukkan angka yang tidak ia ketahui.
  let birthYear: number | null = null;
  if (rawBirthYear !== "") {
    if (!/^[0-9]{4}$/.test(rawBirthYear)) {
      return {
        error: "Tahun lahir harus 4 angka, misalnya 2012.",
        message: null,
      };
    }

    const parsed = Number(rawBirthYear);
    const year = currentYear();

    if (parsed < 1900 || parsed > year) {
      return {
        error: `Tahun lahir harus antara 1900 dan ${year}.`,
        message: null,
      };
    }

    birthYear = parsed;
  }

  let avatarUrl: string | null = null;
  if (rawAvatarUrl) {
    if (rawAvatarUrl.length > 500) {
      return {
        error: "Tautan foto profil maksimal 500 karakter.",
        message: null,
      };
    }

    try {
      const parsedUrl = new URL(rawAvatarUrl);
      if (
        parsedUrl.protocol !== "https:" ||
        !parsedUrl.hostname ||
        parsedUrl.username ||
        parsedUrl.password
      ) {
        throw new Error("A public HTTPS image URL is required");
      }
      avatarUrl = parsedUrl.toString();
    } catch {
      return {
        error: "Gunakan tautan foto yang valid dan diawali https://.",
        message: null,
      };
    }
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      avatar_url: avatarUrl,
      birth_year: birthYear,
    })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      error: "Profil belum berhasil disimpan. Coba lagi sebentar lagi.",
      message: null,
    };
  }

  const { error: preferencesError } = await supabase.auth.updateUser({
    data: {
      preferred_grade: preferredGrade,
      favorite_subject: favoriteSubject,
      learning_goal: rawLearningGoal,
    },
  });

  if (preferencesError) {
    revalidatePath("/profile");
    return {
      error: "Nama dan foto tersimpan, tetapi preferensi belajar belum. Coba simpan sekali lagi.",
      message: null,
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_GRADE_COOKIE, String(preferredGrade), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/play");
  revalidatePath("/belajar");
  revalidatePath("/");

  return { error: null, message: "Profil petualang berhasil diperbarui." };
}
