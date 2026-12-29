import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  type ConsentRecord,
  type ConsentStatus,
  canProcessPersonalData,
  requiresGuardianConsent,
} from "@/lib/privacy/child-data";

/**
 * MEMBACA PERSETUJUAN WALI DARI DATABASE.
 *
 * Modul `child-data.ts` memuat ATURANNYA sebagai fungsi murni — mudah diuji,
 * tetapi tidak tahu apa-apa tentang database. Modul ini menyediakan sisi
 * sebaliknya: membaca kenyataannya, lalu menyerahkannya ke aturan itu.
 *
 * Pemisahan ini disengaja. Aturan consent adalah keputusan produk yang perlu
 * ditinjau dan diubah di satu tempat; cara membacanya dari database adalah
 * urusan teknis yang dapat berubah tanpa menyentuh aturannya.
 */

/** Tahun berjalan menurut zona waktu Indonesia. */
export function currentYear(): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
    }).format(new Date())
  );
}

/**
 * Membaca catatan persetujuan seorang pengguna.
 *
 * Mengembalikan `null` bila tidak ada baris — yang berarti persetujuan tidak
 * pernah diminta, dan bagi anak itu setara dengan belum diberikan.
 *
 * RLS membatasi pembacaan pada baris milik pemanggil, jadi fungsi ini tidak
 * memerlukan penyaringan tambahan. Penyaringan `user_id` tetap ditulis agar
 * niatnya jelas dan tidak bergantung pada kebijakan yang mungkin berubah.
 */
export async function fetchConsentRecord(
  userId: string
): Promise<ConsentRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guardian_consents")
    .select("user_id, status, guardian_email, granted_at, revoked_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as {
    user_id: string;
    status: string;
    guardian_email: string | null;
    granted_at: string | null;
    revoked_at: string | null;
  };

  return {
    userId: row.user_id,
    status: row.status as ConsentStatus,
    guardianEmail: row.guardian_email,
    grantedAt: row.granted_at,
    revokedAt: row.revoked_at,
  };
}

export interface ConsentDecision {
  /** True bila data pribadi pengguna ini boleh diproses. */
  readonly allowed: boolean;
  /** True bila persetujuan wali memang diperlukan untuk pengguna ini. */
  readonly requiresConsent: boolean;
  readonly birthYear: number | null;
}

/**
 * Memutuskan apakah pemrosesan data pribadi boleh berjalan untuk seorang
 * pengguna.
 *
 * GAGAL-TERTUTUP. Bila tahun lahir tidak diketahui, atau catatan persetujuan
 * tidak terbaca, keputusannya adalah TIDAK BOLEH. Ini mengikuti aturan yang
 * sudah ditetapkan `requiresGuardianConsent()`: ketidaktahuan diperlakukan
 * sebagai "perlu persetujuan", bukan sebagai "boleh diproses".
 *
 * Kesalahan membaca database karena itu tidak pernah berubah menjadi izin.
 */
export async function decideConsent(userId: string): Promise<ConsentDecision> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("birth_year")
    .eq("id", userId)
    .maybeSingle();

  // Profil tidak terbaca: tidak ada dasar untuk mengizinkan pemrosesan.
  if (error) {
    return { allowed: false, requiresConsent: true, birthYear: null };
  }

  const birthYear =
    typeof (data as { birth_year?: number | null } | null)?.birth_year ===
    "number"
      ? (data as { birth_year: number }).birth_year
      : null;

  const year = currentYear();
  const needsConsent = requiresGuardianConsent(birthYear, year);

  if (!needsConsent) {
    return { allowed: true, requiresConsent: false, birthYear };
  }

  const record = await fetchConsentRecord(userId);

  return {
    allowed: canProcessPersonalData(record, birthYear, year),
    requiresConsent: true,
    birthYear,
  };
}

/**
 * Apakah seorang pendaftar baru boleh melanjutkan pendaftaran?
 *
 * Dipanggil SEBELUM akun dibuat, jadi belum ada `user_id` untuk membaca
 * catatan persetujuan. Karena itu aturannya lebih sederhana: pengguna yang
 * memerlukan persetujuan wali tidak dapat menyelesaikan pendaftaran sendiri,
 * karena persetujuan itu harus datang dari pihak lain — dan verifikasinya
 * belum tersedia.
 *
 * Mengembalikan alasan yang dapat ditampilkan, bukan sekadar boolean, supaya
 * pesan ke pengguna menjelaskan APA yang kurang, bukan sekadar menolak.
 */
export function canRegister(birthYear: number | null): {
  readonly allowed: boolean;
  readonly reason: "ok" | "needs_guardian_consent";
} {
  const needsConsent = requiresGuardianConsent(birthYear, currentYear());
  return needsConsent
    ? { allowed: false, reason: "needs_guardian_consent" }
    : { allowed: true, reason: "ok" };
}
