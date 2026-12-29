-- ============================================================
-- GRANT YANG HILANG UNTUK user_achievements
-- ============================================================
--
-- MENGAPA MIGRASI INI ADA:
-- Tabel `public.user_achievements` sudah memiliki RLS aktif dan policy
-- `user_achievements_select_authorized` yang mengizinkan pemilik membaca
-- barisnya sendiri. Namun tabel ini TIDAK PERNAH diberi GRANT kepada role
-- `authenticated`.
--
-- Di PostgreSQL, RLS dan GRANT adalah dua lapis yang terpisah dan keduanya
-- harus lolos. Policy yang mengizinkan tidak ada gunanya bila grant-nya tidak
-- ada: query gagal dengan "permission denied for table user_achievements",
-- bukan mengembalikan baris yang diizinkan policy.
--
-- Akibatnya hari ini: hak akses data (mengunduh seluruh data pribadi) tidak
-- dapat memuat lencana yang dimiliki pengguna, dan setiap kode yang mencoba
-- membacanya akan gagal.
--
-- Migrasi 20261229084133_authenticated_rls_table_grants.sql memberikan grant
-- untuk tabel-tabel lain, tetapi `user_achievements` terlewat dari daftar itu.
-- Ini menutup celah tersebut.

begin;

grant select on table public.user_achievements to authenticated;

-- `achievements` juga belum pernah diberi grant. Tanpa itu, lencana yang
-- dimiliki pengguna hanya berupa id tanpa judul — tidak berguna bagi pengguna
-- yang ingin tahu apa yang ia raih.
--
-- Tabel ini berisi katalog umum (judul, deskripsi, hadiah), bukan data
-- pribadi siapa pun, jadi membacanya untuk semua pengguna terautentikasi tidak
-- membuka apa pun yang bersifat pribadi. RLS-nya tetap aktif.
grant select on table public.achievements to authenticated;

commit;
