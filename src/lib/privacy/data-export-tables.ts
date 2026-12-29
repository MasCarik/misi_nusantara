/**
 * Tabel yang memuat data pribadi pengguna.
 *
 * MENGAPA DIPISAH DARI `data-export.server.ts`:
 * Daftar ini adalah FAKTA tentang skema, bukan kode yang hanya boleh berjalan
 * di server. Memisahkannya memungkinkan test memeriksanya langsung — dan test
 * itulah yang menjaga hak akses tetap lengkap. Bila daftarnya tersembunyi di
 * dalam modul `server-only`, satu-satunya cara mengujinya adalah menyalinnya,
 * dan salinan akan cepat berbeda dari aslinya.
 *
 * Dipakai oleh `collectUserData()` untuk memastikan tidak ada tabel yang
 * terlewat, dan oleh `privacy-migrations.test.ts` untuk memastikan setiap nama
 * tabel benar-benar ada di migrasi.
 *
 * MENAMBAH TABEL BERISI DATA PENGGUNA? Tambahkan juga di sini. Tanpa itu,
 * ekspor data akan tampak wajar tetapi tidak lengkap — cacat yang paling sulit
 * terlihat, karena tidak ada yang gagal.
 */
export const USER_DATA_TABLES = [
  "profiles",
  "player_profiles",
  "guardian_consents",
  "organization_memberships",
  "class_memberships",
  "game_sessions",
  "attempts",
  "xp_events",
  "user_achievements",
  "expedition_progress",
] as const;

export type UserDataTable = (typeof USER_DATA_TABLES)[number];

/**
 * Kolom yang tidak boleh ikut terekspor karena bukan milik pengguna.
 *
 * Tidak ada saat ini. Daftar ini ada sebagai tempat yang jelas bila kelak ada
 * kolom internal yang perlu disunting dari ekspor.
 */
export const REDACTED_FIELDS: readonly string[] = [] as const;

/** Versi format ekspor. Dinaikkan bila bentuknya berubah. */
export const DATA_EXPORT_FORMAT_VERSION = 1;
