"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export interface JoinClassState {
  error: string | null;
  message: string | null;
}

/**
 * Memvalidasi format kode kelas SEBELUM dikirim ke server.
 *
 * Aturan ini sama dengan yang dipakai `classes_code_valid` di basis data.
 * Memeriksanya di sini bukan pengganti validasi server — RPC tetap memeriksa
 * ulang — melainkan agar kesalahan ketik yang jelas tidak menghasilkan
 * perjalanan bolak-balik ke server hanya untuk ditolak.
 */
const CLASS_CODE_PATTERN = /^[A-Z0-9-]{4,20}$/;

/**
 * Pesan galat dari RPC diterjemahkan ke bahasa yang dapat ditindaklanjuti
 * seorang anak. RPC sengaja melempar pesan yang spesifik; di sini pesan itu
 * dipetakan, bukan ditampilkan mentah-mentah, supaya tidak ada detail basis
 * data yang bocor ke layar.
 */
const ERROR_MESSAGES: Record<string, string> = {
  "Kode kelas tidak valid":
    "Kode kelas harus 4–20 karakter, hanya huruf, angka, dan tanda hubung.",
  "Kode kelas tidak ditemukan":
    "Kode kelas tidak ditemukan. Periksa kembali atau minta kode baru kepada gurumu.",
  "Kode kelas dipakai lebih dari satu sekolah. Minta kode baru kepada gurumu.":
    "Kode ini dipakai lebih dari satu sekolah. Minta kode baru kepada gurumu.",
  "Sekolah ini sedang tidak aktif. Hubungi gurumu.":
    "Sekolah ini sedang tidak aktif. Hubungi gurumu.",
  "Akunmu sudah terdaftar di sekolah ini dengan peran atau status berbeda. Hubungi gurumu.":
    "Akunmu sudah terdaftar di sekolah ini dengan peran atau status berbeda. Hubungi gurumu.",
};

/**
 * Bergabung ke kelas dengan kode dari guru.
 *
 * Seluruh keputusan ada di RPC `join_class_by_code`: ia yang memvalidasi kode,
 * memeriksa status sekolah, dan menulis keanggotaan. Server action ini hanya
 * menjembatani formulir dengan RPC dan menerjemahkan hasilnya.
 */
export async function joinClassAction(
  _previousState: JoinClassState,
  formData: FormData
): Promise<JoinClassState> {
  await requireAuth("/dashboard");

  const rawCode = String(formData.get("class_code") ?? "");
  const code = rawCode.trim().toUpperCase();

  if (!CLASS_CODE_PATTERN.test(code)) {
    return {
      error:
        "Kode kelas harus 4–20 karakter, hanya huruf, angka, dan tanda hubung.",
      message: null,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_class_by_code", {
    submitted_code: code,
  });

  if (error) {
    const translated = ERROR_MESSAGES[error.message];
    return {
      error:
        translated ??
        "Belum berhasil bergabung. Periksa kode kelasmu dan coba lagi.",
      message: null,
    };
  }

  // RPC mengembalikan jsonb; bentuknya diperiksa defensif karena tipe yang
  // dikirim Supabase belum tentu sesuai harapan.
  const result = data as
    | { status?: string; className?: string; organizationName?: string }
    | null;

  const className = result?.className ?? "kelas";
  const organizationName = result?.organizationName;

  revalidatePath("/dashboard");
  revalidatePath("/play");

  if (result?.status === "already_joined") {
    return {
      error: null,
      message: `Kamu sudah terdaftar di ${className}.`,
    };
  }

  return {
    error: null,
    message: organizationName
      ? `Berhasil bergabung ke ${className} — ${organizationName}.`
      : `Berhasil bergabung ke ${className}.`,
  };
}
