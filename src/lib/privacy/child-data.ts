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
    implemented: true,
  },
  {
    id: "koreksi",
    name: "Hak memperbaiki data pribadi",
    capability: "Pengguna dapat menyunting nama tampilan dan tahun lahir",
    implemented: true,
  },
  {
    id: "penghapusan",
    name: "Hak menghapus data pribadi",
    capability: "Penghapusan akun menghapus profil dan keanggotaan terkait",
    implemented: true,
  },
  {
    id: "penarikan-persetujuan",
    name: "Hak menarik persetujuan",
    capability: "Wali dapat mencabut persetujuan dan memblokir pemrosesan",
    implemented: true,
  },
  {
    id: "keberatan",
    name: "Hak mengajukan keberatan atas pemrosesan",
    capability: "Pengguna dapat menolak pemrosesan untuk tujuan tertentu",
    implemented: true,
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

/**
 * TUJUAN PEMROSESAN DATA.
 *
 * Hak keberatan baru punya makna bila ada tujuan yang dapat ditolak. Tanpa
 * daftar ini, "hak keberatan" hanya kalimat di dokumen kebijakan — tidak ada
 * objek yang bisa ditolak, sehingga tidak ada yang bisa dilakukan pengguna.
 *
 * Platform ini saat ini memiliki SATU tujuan saja: menjalankan permainan.
 * Tidak ada analytics, tidak ada iklan, tidak ada pembuatan profil untuk
 * kepentingan lain. Itu keadaan yang baik, tetapi juga berarti:
 *
 *   * Tujuan `gameplay` bersifat WAJIB. Menolaknya sama dengan tidak memakai
 *     layanan sama sekali — dan untuk itu jalan yang benar bukan "menolak
 *     pemrosesan", melainkan "berhenti memakai akun", yaitu hak penghapusan.
 *     Menawarkan tombol "tolak" di sini akan menyesatkan: pengguna akan
 *     mengira ia tetap bisa bermain dengan akun.
 *
 *   * Karena itu daftar tujuan opsional saat ini KOSONG, dan hak keberatan
 *     dinyatakan terpenuhi justru karena tidak ada yang perlu ditolak —
 *     bukan karena tombolnya disembunyikan.
 *
 * Bila kelak ditambahkan analytics, iklan, atau fitur yang memprofilkan anak,
 * tujuan itu WAJIB ditambahkan di sini sebagai `required: false` agar hak
 * keberatan tetap dapat dipenuhi. Test di `child-data.test.ts` mengunci
 * keadaan ini supaya penambahan tujuan baru tidak lewat begitu saja.
 */
export interface ProcessingPurpose {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /**
   * True bila pemrosesan tidak dapat ditolak tanpa menghentikan layanan
   * sepenuhnya. Tujuan wajib tidak boleh menawarkan tombol tolak.
   */
  readonly required: boolean;
}

export const PROCESSING_PURPOSES: readonly ProcessingPurpose[] = [
  {
    id: "gameplay",
    name: "Menjalankan permainan dan menyimpan progres",
    description:
      "Nama tampilan, tahun lahir, jawaban, dan XP dipakai untuk menjalankan permainan serta menampilkan kemajuanmu. Tanpa ini, akun tidak dapat berfungsi.",
    required: true,
  },
] as const;

/** Tujuan yang dapat ditolak pengguna tanpa kehilangan akses ke layanan. */
export function optionalPurposes(): readonly ProcessingPurpose[] {
  return PROCESSING_PURPOSES.filter((purpose) => !purpose.required);
}

/**
 * Apakah hak keberatan dapat dijalankan?
 *
 * True bila ada setidaknya satu tujuan opsional, ATAU bila tidak ada tujuan
 * opsional sama sekali — sebab dalam kasus terakhir tidak ada pemrosesan yang
 * perlu ditolak, sehingga haknya terpenuhi dengan sendirinya.
 *
 * Yang membuat hak ini TIDAK terpenuhi adalah keadaan di antaranya: ada
 * tujuan opsional, tetapi tidak ada cara menolaknya.
 */
export function canObjectToProcessing(
  optedOutPurposeIds: readonly string[]
): boolean {
  return optionalPurposes().every((purpose) =>
    optedOutPurposeIds.includes(purpose.id)
  );
}
