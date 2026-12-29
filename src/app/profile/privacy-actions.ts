"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export interface PrivacyActionState {
  error: string | null;
  message: string | null;
}

/**
 * HAK PENGHAPUSAN.
 *
 * Penghapusan sengaja memerlukan pengetikan kata konfirmasi, bukan sekadar
 * satu klik. Alasannya bukan keamanan teknis, melainkan sifat tindakannya:
 * penghapusan tidak dapat dibatalkan, dan yang memakainya bisa jadi anak yang
 * menekan tombol karena penasaran. Satu kata yang harus diketik memberi jeda
 * yang cukup untuk berpikir.
 */
export async function deleteAccountAction(
  _previousState: PrivacyActionState,
  formData: FormData
): Promise<PrivacyActionState> {
  await requireAuth("/profile");

  const confirmation = String(formData.get("confirmation") ?? "").trim();

  if (confirmation !== "HAPUS") {
    return {
      error:
        'Ketik HAPUS (huruf besar semua) di kotak konfirmasi untuk melanjutkan.',
      message: null,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");

  if (error) {
    return {
      error:
        "Akun belum berhasil dihapus. Coba lagi sebentar lagi, atau hubungi kami bila terus gagal.",
      message: null,
    };
  }

  // Sesi tidak lagi valid setelah baris pengguna terhapus. Keluar secara
  // eksplisit agar cookie sesi yang sudah tidak bermakna tidak tertinggal di
  // peramban.
  await supabase.auth.signOut();
  revalidatePath("/", "layout");

  redirect("/?akun-dihapus=1");
}

/**
 * MENCATAT PERSETUJUAN WALI.
 *
 * Perlu diketahui batasnya: ini mencatat bahwa persetujuan dinyatakan, dan
 * hanya dapat dilakukan oleh pemilik akun yang sudah terautentikasi. Ia BELUM
 * membuktikan bahwa wali sungguh-sungguh menyetujui — verifikasi lewat email
 * memerlukan infrastruktur pengiriman email yang belum ada.
 *
 * Karena itu status persetujuan TIDAK ditampilkan sebagai "terverifikasi" di
 * antarmuka. Menampilkannya begitu akan melebih-lebihkan jaminan yang
 * sebenarnya dimiliki sistem.
 */
export async function grantConsentAction(
  _previousState: PrivacyActionState,
  formData: FormData
): Promise<PrivacyActionState> {
  const user = await requireAuth("/profile");
  const guardianEmail = String(formData.get("guardian_email") ?? "").trim();

  if (
    guardianEmail.length < 3 ||
    guardianEmail.length > 254 ||
    !guardianEmail.includes("@") ||
    guardianEmail.indexOf("@") < 1
  ) {
    return {
      error: "Masukkan alamat email orang tua atau wali yang valid.",
      message: null,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("grant_guardian_consent", {
    target_user: user.id,
    guardian_contact: guardianEmail,
  });

  if (error) {
    return {
      error:
        error.message ||
        "Persetujuan belum berhasil dicatat. Coba lagi sebentar lagi.",
      message: null,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    error: null,
    message:
      "Persetujuan wali sudah dicatat. Terima kasih — datamu kini dapat diproses.",
  };
}

/** HAK MENARIK PERSETUJUAN. */
export async function revokeConsentAction(
  _previousState: PrivacyActionState
): Promise<PrivacyActionState> {
  await requireAuth("/profile");

  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_guardian_consent");

  if (error) {
    return {
      error: error.message || "Persetujuan belum berhasil ditarik.",
      message: null,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    error: null,
    message:
      "Persetujuan sudah ditarik. Pemrosesan data pribadimu dihentikan. " +
      "Kamu tetap bisa bermain tanpa akun.",
  };
}
