/**
 * Aturan kepatuhan privasi untuk pengguna anak.
 *
 * Misi Nusantara melayani anak-anak, sehingga UU No. 27 Tahun 2022 tentang
 * Pelindungan Data Pribadi (UU PDP) menempatkan "data anak" sebagai kategori
 * Data Pribadi yang Spesifik — kategori yang memerlukan perlindungan lebih
 * ketat daripada data pribadi umum.
 *
 * Modul ini menerjemahkan kewajiban hukum menjadi aturan yang dapat dieksekusi
 * kode, agar kepatuhan tidak bergantung pada ingatan pengembang.
 *
 * CATATAN PENTING — bukan nasihat hukum:
 * Modul ini mengkodekan aturan produk yang diturunkan dari prinsip UU PDP.
 * Penafsiran pasal dan penentuan ambang usia memerlukan tinjauan penasihat
 * hukum. Nilai di bawah adalah keputusan produk yang dapat diaudit dan diubah
 * di satu tempat, bukan kutipan pasal.
 */

/**
 * Ambang usia persetujuan mandiri.
 *
 * Di bawah usia ini, pemrosesan data pribadi memerlukan persetujuan orang tua
 * atau wali. UU PDP menempatkan data anak sebagai data pribadi spesifik, dan
 * UU Perlindungan Anak mendefinisikan anak sebagai di bawah 18 tahun.
 *
 * Misi Nusantara memilih 18 sebagai ambang, dengan catatan bahwa jenjang
 * SMP (12-15 tahun) dan SMA hampir seluruhnya memerlukan persetujuan wali.
 * Angka ini adalah keputusan produk yang konservatif, bukan kutipan pasal.
 */
export const GUARDIAN_CONSENT_AGE_THRESHOLD = 18;

export type ConsentStatus =
  | "not_required"
  | "pending"
  | "granted"
  | "revoked";

export interface ConsentRecord {
  readonly userId: string;
  readonly status: ConsentStatus;
  readonly guardianEmail: string | null;
  readonly grantedAt: string | null;
  readonly revokedAt: string | null;
}

/**
 * Menentukan apakah persetujuan wali diperlukan untuk seorang pengguna.
 * `birthYear` null berarti usia belum diketahui — dan ketidaktahuan harus
 * diperlakukan sebagai "perlu persetujuan", bukan sebagai "boleh diproses".
 */
export function requiresGuardianConsent(
  birthYear: number | null,
  currentYear: number
): boolean {
  if (birthYear === null) {
    return true;
  }

  const age = currentYear - birthYear;

  if (age < 0) {
    // Tahun lahir di masa depan menandakan data tidak valid.
    return true;
  }

  return age < GUARDIAN_CONSENT_AGE_THRESHOLD;
}

/**
 * Menentukan apakah pemrosesan data pribadi anak boleh dilanjutkan.
 *
 * Aturannya sengaja gagal-tertutup (fail-closed): hanya status "granted" yang
 * mengizinkan pemrosesan. Status "pending" dan "revoked" sama-sama memblokir.
 */
export function canProcessPersonalData(
  record: ConsentRecord | null,
  birthYear: number | null,
  currentYear: number
): boolean {
  if (!requiresGuardianConsent(birthYear, currentYear)) {
    return true;
  }

  return record?.status === "granted";
}

/**
 * Data minimum yang benar-benar diperlukan platform. Apa pun di luar daftar ini
 * tidak boleh dikumpulkan — prinsip minimisasi data.
 *
 * Yang sengaja TIDAK dikumpulkan: nomor telepon, alamat rumah, NISN, tanggal
 * lahir lengkap (hanya tahun), foto wajah, dan geolokasi.
 */
export const MINIMUM_REQUIRED_DATA = [
  "display_name",
  "email",
  "birth_year",
] as const;

export type RequiredDataField = (typeof MINIMUM_REQUIRED_DATA)[number];

/**
 * Hak subjek data yang wajib dapat dipenuhi platform. Setiap hak memetakan ke
 * kemampuan teknis yang harus ada — bukan sekadar pernyataan kebijakan.
 */
export interface DataSubjectRight {
  readonly id: string;
  readonly name: string;
  readonly capability: string;
  readonly implemented: boolean;
}

export const DATA_SUBJECT_RIGHTS: readonly DataSubjectRight[] = [
  {
    id: "akses",
    name: "Hak mengakses data pribadi",
    capability: "Pengguna dapat mengunduh seluruh data pribadinya",
    implemented: false,
  },
  {
    id: "koreksi",
    name: "Hak memperbaiki data pribadi",
    capability: "Pengguna dapat menyunting nama tampilan dan tahun lahir",
    implemented: false,
  },
  {
    id: "penghapusan",
    name: "Hak menghapus data pribadi",
    capability: "Penghapusan akun menghapus profil dan keanggotaan terkait",
    implemented: false,
  },
  {
    id: "penarikan-persetujuan",
    name: "Hak menarik persetujuan",
    capability: "Wali dapat mencabut persetujuan dan memblokir pemrosesan",
    implemented: false,
  },
  {
    id: "keberatan",
    name: "Hak mengajukan keberatan atas pemrosesan",
    capability: "Pengguna dapat menolak pemrosesan untuk tujuan tertentu",
    implemented: false,
  },
] as const;

/**
 * Apakah platform siap melayani pengguna anak menurut aturan di modul ini?
 * Dipakai sebagai gerbang rilis: jangan buka pendaftaran siswa sebelum true.
 */
export function isChildPrivacyCompliant(): boolean {
  return DATA_SUBJECT_RIGHTS.every((right) => right.implemented);
}

export function getUnimplementedRights(): readonly DataSubjectRight[] {
  return DATA_SUBJECT_RIGHTS.filter((right) => !right.implemented);
}
