# P0 Integration Test Readiness — Misi Nusantara

**Tanggal pemeriksaan ulang:** 31 Desember 2026  
**Ruang lingkup:** kesiapan environment dan rencana integrasi PostgreSQL/RLS P0. Pemeriksaan ini hanya membaca konfigurasi dan source; tidak menjalankan migration, menghubungi database hosted, atau mengubah source/migration.

## Ringkasan

**Status lingkungan: NOT READY untuk integrasi PostgreSQL/RLS.** Pemeriksaan ulang tetap menemukan Node.js/npm tetapi tidak menemukan Docker, Supabase CLI, psql/pg_ctl, atau instalasi WSL. Karena itu tidak ada database lokal bersih untuk menerapkan migration atau menjalankan pgTAP.

Konfigurasi proyek Supabase tersedia di `supabase/config.jsonc`; ia menetapkan project ID lokal `misi-nusantara`, port API `54321`, port database `54322`, PostgreSQL major `17`, migration aktif, dan `supabase/seed.sql`. Konfigurasi JSONC didukung Supabase CLI 3.4.0 ke atas. `supabase/.temp/linked-project.json` dan metadata lokal terkait project link juga ada; isinya tidak dibaca. Maka untuk keselamatan, setiap perintah test berikutnya harus menargetkan database lokal secara eksplisit dan tidak memakai `--linked` atau `--db-url`.

**P0 belum tervalidasi.** `supabase/tests/phase_2_authenticated_session_rpc.test.sql` sekarang tersedia dengan 25 assertion pgTAP, termasuk akses avatar privat, tetapi belum dijalankan. Tes Vitest source-contract juga bukan tes database dan tidak membuktikan privilege, trigger, RPC, JWT claims, maupun RLS berjalan seperti yang dimaksud.

## Status lingkungan

| Komponen | Status | Catatan |
| --- | --- | --- |
| Windows | Tersedia | Lingkungan kerja PowerShell. |
| Node.js | Tersedia — `v26.13.0` | Memenuhi syarat Node 20+ untuk CLI via npm/npx menurut dokumentasi Supabase. |
| npm | Tersedia — `11.20.0` | Bisa dipakai untuk memasang CLI sebagai dependency project bila disetujui pada langkah setup berikutnya. |
| Docker CLI/daemon | Tidak tersedia | `docker` dan `docker.exe` tidak ditemukan; Docker Desktop tidak ditemukan pada path instalasi umum yang diperiksa. |
| Supabase CLI | Tidak tersedia | Perintah `supabase` tidak ditemukan; package belum menjadi dependency project. |
| PostgreSQL client/server (`psql`, `pg_isready`, `pg_ctl`, `postgres`) | Tidak tersedia | Tidak ada sarana lokal saat ini untuk menjalankan atau memeriksa SQL migration. |
| WSL | Tidak tersedia | `wsl --status` melaporkan WSL belum terpasang. Native runtime Supabase yang didokumentasikan tidak mendukung Windows; Windows membutuhkan Docker Desktop atau container runtime kompatibel. |
| Supabase project config | Tersedia | `supabase/config.jsonc`, project ID lokal, ports, dan PostgreSQL 17 sudah tercantum. |
| Migration dan seed | Tersedia | Ada 23 file migration berurutan timestamp, termasuk authenticated session RPC, private avatar, progresi prompt Sabang dan Banda Aceh, dan `supabase/seed.sql`. Seed berisi data kurikulum/soal, bukan fixture lengkap siswa/guru/kelas untuk uji RLS. |
| Tes database | Tersedia tetapi belum dijalankan | `supabase/tests/phase_2_authenticated_session_rpc.test.sql` berisi 25 assertion pgTAP. Belum ada hasil dari database lokal. |

Supabase CLI `db reset` membangun ulang database lokal dari migration dan memuat `supabase/seed.sql`; ia memerlukan stack lokal yang sudah dimulai. Di report ini perintah remote tidak dijalankan. Dokumentasi: [Supabase local development](https://supabase.com/docs/guides/local-development), [CLI config formats](https://supabase.com/docs/guides/local-development/cli/config-formats), [db reset](https://supabase.com/docs/reference/cli/supabase-db-reset).

## Pemeriksaan konfigurasi dan migration

### Konfigurasi lokal

- `supabase/config.jsonc` menyebut `db.major_version: 17`; test sebaiknya memakai major yang sama.
- Migration dan seed aktif. `seed.sql` disiapkan agar reset lokal memuat kurikulum dan soal dasar.
- Konfigurasi JSONC memerlukan CLI versi 3.4.0 atau lebih baru. CLI lama dapat mengabaikan format ini; pin versi CLI setelah pemasangan agar tim/CI memakai versi yang sama.
- Metadata `supabase/.temp/linked-project.json` menunjukkan konfigurasi CLI pernah memiliki project link. Nilai project/ref tidak dicantumkan di laporan. Pengujian harus memilih `--local` secara eksplisit; jangan memakai `supabase db reset --linked`, `--db-url`, atau command push.

### Urutan dan dependensi migration

Ada 23 file migration; `20261231150000_banda_aceh_grade_progression.sql` merupakan migration terbaru pada snapshot ini. Migration progresi Sabang/Banda Aceh hanya memperbarui prompt/opsi baris yang sudah ada, tanpa mengubah skema. `20261230130000_phase_2_p0_integrity.sql` dipertahankan sebagai file historis dan tidak ditimpa. Secara statis dependensi utamanya tersedia lebih awal:

- `game_sessions`, `attempts`, `questions`, dan `question_keys` dibuat oleh `202612230001_curriculum_gameplay.sql`.
- `expedition_stops` dan `expedition_progress` tersedia dari migration ekspedisi sebelum migration P0.
- `organization_memberships` dan `class_memberships`, termasuk kolom role/status/member_role, dibuat oleh migration identity sebelum migration P0.
- Tabel baru manifest mereferensikan `game_sessions` dan `questions`; fungsi scope siswa menggunakan tabel identity yang sudah dibuat.

Ini hanya pemeriksaan dependensi dari source. Apakah seluruh 23 migration dan seed berhasil pada database bersih **belum dapat ditentukan tanpa PostgreSQL**. Migration P0 menggunakan `SECURITY DEFINER`, trigger, table privileges, JSONB, dan PostgreSQL session/JWT settings; parser serta perilaku runtime perlu diuji langsung.

## Audit penggunaan `SUPABASE_SERVICE_ROLE_KEY`

Pencarian seluruh source (mengabaikan file dokumentasi dan lockfile) menemukan jalur runtime key berikut:

1. `.env.example` mendokumentasikan nama variable dan placeholder; tidak ada nilai secret.
2. `src/lib/supabase/admin.server.ts` membaca `process.env.SUPABASE_SERVICE_ROLE_KEY`, menolak konfigurasi kosong, dan membuat Supabase JS client dengan key itu. File memakai `server-only`.
3. `src/lib/game/repository.ts` memanggil `createAdminClient()` hanya di `createSession()`, kemudian memanggil `create_game_session_with_manifest` untuk membuat session beserta manifest.
4. `supabase/migrations/20261230130000_phase_2_p0_integrity.sql` memberi `service_role` hak tabel manifest dan hak execute RPC create. RPC juga memeriksa JWT role `service_role`.

Referensi lain ke `service_role` di migration terdahulu berupa grants, comments, atau guards fungsi lain; tidak ada pemanggil aplikasi tambahan yang membaca variable ini. Nama variable tidak ditemukan di nama key `.env.local` pada pemeriksaan sebelumnya; nilai secret tidak dibaca atau ditampilkan. Dengan begitu, jalur sesi akun saat ini belum siap digunakan pada lokal tanpa konfigurasi service-role server.

Secret ini harus tetap server-only, tidak memakai prefix `NEXT_PUBLIC_`, tidak masuk browser bundle, log, screenshot, repo, atau environment client. Bila desain sekarang dipertahankan untuk test lokal, gunakan hanya credential service role lokal yang dikelola stack lokal; jangan membuat key baru secara manual dan jangan menyalin key production.

## Dapatkah sesi dibuat dengan kredensial pengguna dan RLS?

**Ya, secara arsitektur bisa, tetapi migration P0 saat ini belum memakai desain itu.** Saat ini grant RPC `create_game_session_with_manifest` hanya untuk `service_role`, sehingga kredensial pengguna + RLS tidak cukup.

Alternatif yang disarankan sebelum migration diterapkan: ganti entry point pembuatan sesi menjadi RPC `SECURITY DEFINER` yang hanya dapat dipanggil `authenticated`, memakai `auth.uid()` sebagai pemilik, menerima mode/kelas/mapel/seed/konteks yang tervalidasi, **tidak menerima daftar ID soal/indeks dari pemanggil**, lalu memilih soal eligible dan mengisi manifest sendiri dalam transaksi. RPC dapat mengembalikan session ID dan manifest milik sesi yang baru dibuat; Server Action mengambil teks soal yang boleh dibaca melalui RLS berdasarkan ID hasil RPC. Panggilan langsung oleh siswa tetap hanya menghasilkan manifest yang dipilih database, bukan manifest buatan siswa.

Kompromi: pemilihan sesi saat ini memakai algoritme deterministik JavaScript pada `buildSession`. Mengalihkan pemilihan soal ke PostgreSQL perlu memindahkan/menyesuaikan aturan kuota tingkat kesulitan dan urutan deterministik, lalu membuktikan urutan soal yang disajikan sama dengan manifest. Ini perlu perubahan source dan migration terpisah yang belum dikerjakan dalam readiness review ini.

Desain ini menghilangkan kebutuhan service-role key untuk pembuatan sesi aplikasi, dan mempertahankan manifest privat. Jangan sekadar memberi grant authenticated pada RPC yang menerima `target_user` atau `target_question_ids`; itu akan mengembalikan jalur manipulasi yang sedang ditutup.

## Environment variable untuk integrasi

### Aplikasi lokal

- `NEXT_PUBLIC_SUPABASE_URL` — URL API lokal dari `supabase start`.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — publishable key lokal dari stack lokal.
- `SUPABASE_SERVICE_ROLE_KEY` — diperlukan **hanya oleh desain source saat ini** untuk `createSession`; tidak ditemukan pada daftar nama variable `.env.local` saat pemeriksaan. Lebih baik hilangkan dependensi ini melalui RPC authenticated yang DB-generated seperti di atas. Jangan mengisi key production ke lokal.

### CLI/database tests

- Supabase CLI 3.4.0+ (agar membaca `config.jsonc`), Docker Desktop/compatible container runtime, dan resource mesin yang memadai.
- Local DB URL/credential yang dihasilkan dan dikelola Supabase CLI hanya bila harness pgTAP/SQL perlu koneksi langsung. Jangan menyimpan nilainya di repo atau menargetkan URL remote.
- Fixture JWT test untuk siswa A/B, guru satu kelas, guru di kelas lain, dan admin organisasi; semuanya harus berasal dari project lokal disposable.

Node.js/npm sudah tersedia sehingga tidak perlu runtime JavaScript tambahan. Paket CLI belum dipasang dalam langkah ini.

## Rencana integrasi PostgreSQL/RLS P0

Rencana ini belum dijalankan. Buat fixture/test SQL di langkah implementasi berikutnya setelah environment tersedia.

### Tahap 1 — database bersih dan migration

1. Pasang dan jalankan Docker Desktop di Windows, lalu pasang Supabase CLI minimal 3.4.0 sebagai dependency versi-terpin project atau executable lokal.
2. Jangan jalankan `supabase init` pada repo ini karena konfigurasi sudah ada.
3. Start stack dari project directory; cek target lokal dan port dari `supabase status` tanpa menyalin credential ke output yang dibagikan.
4. Jalankan hanya `supabase db reset --local`, lalu `supabase migration list --local` dan pemeriksaan schema/migration lokal. Jangan memakai `--linked`, `--db-url`, `db push`, atau link/pull remote.
5. Pastikan seluruh 23 migration dan seed selesai. Verifikasi table/constraint/function/grant migration P0, termasuk `session_question_manifest`, RPC pembuatan, trigger attempt, grading, completion, dan `can_view_student_competency`.
6. Jika gagal, catat migration pertama yang gagal dan perbaiki hanya setelah review; jangan mencoba “repair” migration history remote.

CLI lokal berjalan dalam stack container; dokumentasi resmi menyebut Docker Desktop direkomendasikan pada Windows dan `supabase start` memerlukan container runtime. Lihat [Supabase CLI getting started](https://supabase.com/docs/guides/local-development/cli/getting-started) dan [native runtimes](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes) (native runtime saat ini tidak mendukung Windows).

### Tahap 2 — tes grant dan manifest

Gunakan pgTAP/SQL serta Supabase client dengan JWT lokal:

- Pastikan role `anon` dan `authenticated` tidak punya execute atas RPC create versi service-role saat ini; jika redesign authenticated dipilih, pastikan role authenticated hanya dapat memanggil RPC tanpa parameter manifest.
- Pastikan authenticated tidak dapat INSERT/UPDATE/DELETE manifest dan tidak dapat membuat sesi lewat insert tabel langsung.
- Dengan sesi uji yang dibuat lewat jalur tepercaya, pastikan manifest berisi ID unik, indeks kontigu, sesuai kelas/mapel/konteks, dan ukuran sesuai `questionCount` yang dibatasi mode.
- Untuk question ID published tetapi tidak ada di manifest: grading tidak menghasilkan true; RPC pencatatan dan direct attempt insert ditolak.
- Untuk soal manifest dengan indeks yang salah/berbeda, attempt duplikat pada indeks lain, dan duplikasi ID di request: semua ditolak.
- Retry seluruh array jawaban dengan question IDs/responses sama tidak menambah jumlah attempt; mengubah satu response harus ditolak.
- Sesi kosong dan parsial tidak bisa diselesaikan; sesi lengkap bisa selesai; grading setelah selesai tidak memberi nilai; completion retry valid tidak membuat data/reward ganda.
- Uji concurrency dengan dua request bersamaan untuk pasangan sesi/soal yang sama agar row lock + unique/trigger tidak menghasilkan dua evidence.

### Tahap 3 — tes isolasi siswa/guru

Seed fixture sintetis terpisah: student A dan B; teacher T ditugaskan ke kelas A; teacher U pada kelas lain; admin aktif organisasi yang berisi siswa A/B. Gunakan JWT `authenticated` yang berbeda pada setiap skenario.

- Student A membaca snapshot sendiri: hanya row dengan `user_id = A` dan scope personal.
- Student A meminta target B: server menolak sebelum query; coba juga SELECT langsung lewat Data API/RLS.
- Teacher T meminta A yang satu kelas: berhasil dan response memuat `scope=student`, `studentId=A`; semua row hasil query `user_id=A`, tidak memuat attempt T atau B.
- Teacher T meminta B di luar kelas: ditolak; direct query tidak membocorkan evidence B.
- Admin/owner aktif meminta siswa aktif pada organisasi yang sama: berhasil per siswa target eksplisit. Pengguna staf nonaktif atau siswa di organisasi lain: ditolak.
- Verifikasi `can_view_student_competency` sendiri di bawah anon/authenticated serta test `auth.uid()` null; jangan menganggap filter React/query client cukup.
- Jalankan juga query personal menggunakan akun staf: hasil personal harus hanya pemilik staf itu, walaupun kebijakan RLS umum memberi akses lihat siswa.

### Tahap 4 — aplikasi end-to-end lokal

- Jalankan aplikasi dengan URL dan publishable key lokal. Bila service-role path masih ada, gunakan local-only key dari stack; tidak perlu nilai production.
- Buat satu sesi per mode, pastikan daftar yang ditampilkan sama urutan dan identitasnya dengan manifest DB, submit jawaban, lalu periksa attempts dan snapshot per pemilik.
- Restart request submit identik untuk memverifikasi retry response dan XP/evidence idempotent; lakukan percobaan berbeda untuk memastikan conflict ditolak.

P0 baru dapat ditandai PASS setelah SQL migration berhasil clean reset, seluruh test role/JWT negatif-positif di atas lulus, dan query aplikasi diverifikasi memakai pemilik/target eksplisit. Unit test source-code tidak cukup.

## Kendala yang perlu ditutup

1. Docker Desktop atau container runtime kompatibel belum ada. Pada Windows, instal Docker Desktop dan pastikan daemon aktif.
2. Supabase CLI belum ada. Gunakan versi minimal 3.4.0 karena config JSONC; CLI belum dipasang oleh pemeriksaan ini.
3. Tidak ada PostgreSQL/pgTAP test lokal; belum ada test fixture siswa/kelas/guru pada seed. Perlu tambah SQL integration tests terpisah setelah environment hidup.
4. Migration P0 belum pernah dijalankan; validitas sintaks dan behavior PostgreSQL masih belum diketahui.
5. Pembuatan sesi normal kini memakai authenticated RPC dan Supabase SSR user client. `SUPABASE_SERVICE_ROLE_KEY` hanya dirujuk helper `src/lib/supabase/admin.server.ts`, yang saat ini tidak memiliki pemanggil aplikasi. Helper tetap harus ditinjau sebelum dihapus karena dapat menjadi utilitas operasi terpisah.
6. Repo memiliki metadata project link pada `.temp`; mitigasi utama adalah explicit local-only command dan tidak memakai command yang menerima project ref/remote database URL.

## Rekomendasi langkah selanjutnya

1. Siapkan Docker Desktop/container runtime lokal dan pin Supabase CLI 3.4.0+ tanpa menimpa konfigurasi proyek.
2. Jalankan clean reset yang secara eksplisit menargetkan local database, lalu validasi seluruh migration dan seed.
3. Jalankan pgTAP yang sudah dibuat dan tambah fixture khusus untuk guru/siswa bila skenario belum cukup; jangan mengubah database produksi.
4. Periksa privilege effective dan jalankan ulang alur aplikasi dengan role authenticated lokal.
5. Tandai P0 PASS hanya setelah hasil tes SQL dan RLS nyata lulus; jangan menafsirkan Vitest source-contract sebagai bukti integrasi.

