import "server-only";

import { createClient } from "@/lib/supabase/server";
import { MINIMUM_REQUIRED_DATA } from "@/lib/privacy/child-data";
import {
  DATA_EXPORT_FORMAT_VERSION,
  USER_DATA_TABLES,
} from "@/lib/privacy/data-export-tables";

/**
 * HAK AKSES — MENGUMPULKAN SELURUH DATA PRIBADI SEORANG PENGGUNA.
 *
 * Ini hak yang paling jarang diminta anak, tetapi paling sering diminta orang
 * tua: "data apa saja yang kalian simpan tentang anak saya?" Jawaban yang
 * dapat dipercaya adalah jawaban yang dihasilkan dari database, bukan dari
 * daftar yang ditulis tangan di dokumentasi — daftar seperti itu akan basi
 * setiap kali ada tabel baru.
 *
 * Karena itu modul ini membaca SEMUA tabel yang menyimpan data atas nama
 * pengguna. Bila kelak ada tabel baru, ia harus ditambahkan di sini — dan
 * test di `data-export.test.ts` memeriksa bahwa daftar tabelnya sengaja
 * lengkap, bukan terlewat.
 *
 * SELURUH pembacaan bergantung pada RLS: setiap query menyaring `user_id` dan
 * kebijakan database memastikan hanya baris milik pemanggil yang terbaca.
 * Penyaringan ganda ini disengaja — RLS adalah jaminan, penyaringan eksplisit
 * adalah niat yang terbaca.
 */

export interface DataExport {
  readonly exportedAt: string;
  readonly formatVersion: number;
  readonly profile: Record<string, unknown> | null;
  readonly progress: Record<string, unknown> | null;
  readonly consent: Record<string, unknown> | null;
  readonly memberships: readonly Record<string, unknown>[];
  readonly classMemberships: readonly Record<string, unknown>[];
  readonly sessions: readonly Record<string, unknown>[];
  readonly attempts: readonly Record<string, unknown>[];
  readonly xpEvents: readonly Record<string, unknown>[];
  readonly achievements: readonly Record<string, unknown>[];
  readonly expeditionProgress: readonly Record<string, unknown>[];
}

/** Versi format ekspor. Dinaikkan bila bentuknya berubah. */
// DATA_EXPORT_FORMAT_VERSION diimpor dari data-export-tables.ts agar test
// dapat memeriksanya tanpa memuat modul server-only ini.
export { DATA_EXPORT_FORMAT_VERSION, USER_DATA_TABLES };
export type { UserDataTable } from "@/lib/privacy/data-export-tables";

/**
 * Mengumpulkan seluruh data pribadi pengguna.
 *
 * Kegagalan satu tabel tidak menggagalkan seluruh ekspor. Alasannya: hak
 * akses yang menghasilkan "sebagian data" jauh lebih berguna daripada hak
 * akses yang gagal total karena satu tabel bermasalah. Tabel yang gagal
 * dilaporkan sebagai array kosong, dan `errors` mencatatnya agar tidak
 * diam-diam tampak seperti "tidak ada data".
 */
export async function collectUserData(userId: string): Promise<{
  readonly data: DataExport;
  readonly errors: readonly string[];
}> {
  const supabase = await createClient();
  const errors: string[] = [];

  /** Membaca satu tabel, mencatat kegagalannya alih-alih melempar. */
  async function readRows(
    table: string,
    column = "user_id"
  ): Promise<Record<string, unknown>[]> {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq(column, userId);

    if (error) {
      errors.push(`${table}: ${error.message}`);
      return [];
    }

    return (data ?? []) as Record<string, unknown>[];
  }

  // Profil memakai `id`, bukan `user_id` — satu-satunya tabel yang berbeda.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) errors.push(`profiles: ${profileError.message}`);

  const [
    progress,
    consent,
    memberships,
    classMemberships,
    sessions,
    attempts,
    xpEvents,
    achievements,
    expeditionProgress,
  ] = await Promise.all([
    supabase
      .from("player_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          errors.push(`player_profiles: ${error.message}`);
          return null;
        }
        return data as Record<string, unknown> | null;
      }),
    supabase
      .from("guardian_consents")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          errors.push(`guardian_consents: ${error.message}`);
          return null;
        }
        return data as Record<string, unknown> | null;
      }),
    readRows("organization_memberships"),
    readRows("class_memberships"),
    readRows("game_sessions"),
    readRows("attempts"),
    readRows("xp_events"),
    readRows("user_achievements"),
    readRows("expedition_progress"),
  ]);

  return {
    data: {
      exportedAt: new Date().toISOString(),
      formatVersion: DATA_EXPORT_FORMAT_VERSION,
      profile: (profile as Record<string, unknown> | null) ?? null,
      progress,
      consent,
      memberships,
      classMemberships,
      sessions,
      attempts,
      xpEvents,
      achievements,
      expeditionProgress,
    },
    errors,
  };
}

/**
 * Data minimum yang benar-benar dikumpulkan platform.
 *
 * Dihasilkan dari `MINIMUM_REQUIRED_DATA` yang sudah ada, supaya ekspor dan
 * pernyataan privasi tidak dapat saling bertentangan.
 */
export function declaredMinimumData(): readonly string[] {
  return MINIMUM_REQUIRED_DATA;
}
