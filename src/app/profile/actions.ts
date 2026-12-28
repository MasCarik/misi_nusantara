"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export interface ProfileActionState {
  error: string | null;
  message: string | null;
}

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const user = await requireAuth("/profile");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const rawAvatarUrl = String(formData.get("avatar_url") ?? "").trim();

  if (displayName.length < 2 || displayName.length > 100) {
    return {
      error: "Nama tampilan harus terdiri dari 2 sampai 100 karakter.",
      message: null,
    };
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
    .update({ display_name: displayName, avatar_url: avatarUrl })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      error: "Profil belum berhasil disimpan. Coba lagi sebentar lagi.",
      message: null,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return { error: null, message: "Profil petualang berhasil diperbarui." };
}
