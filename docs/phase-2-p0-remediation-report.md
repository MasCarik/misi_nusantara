# Phase 2 P0 Remediation Report

**Tanggal:** 30 Desember 2026  
**Acuan:** `educational-framework-v2.md`, `phase-2-implementation-review.md`, `technical-architecture-v2.md`  
**Batas kerja:** P0-A integritas manifest sesi dan P0-B isolasi snapshot siswa. Tidak ada migrasi remote, deploy, push, atau perubahan framework.

## Keputusan

**P0 berstatus PARTIAL — jangan tandai PASS dan jangan lanjut ke P1 dulu.** Perbaikan aplikasi dan migration lokal sudah dibuat, dan pemeriksaan kontrak/unit berhasil. Namun integrasi PostgreSQL/RLS tidak dapat dijalankan pada lingkungan ini: Supabase CLI, Docker, dan `psql` tidak tersedia. Migration belum dieksekusi. Karena itu perilaku trigger/RPC dan otorisasi aktual database belum memiliki bukti runtime.

Selain bukti DB yang belum tersedia, `SUPABASE_SERVICE_ROLE_KEY` belum ada pada konfigurasi lokal. Sesi akun baru sekarang gagal secara tertutup sampai secret server-only itu disediakan bersama migration yang sudah direview dan diterapkan pada lingkungan uji. Nilai key tidak ditambahkan ke `.env.local`, repo, atau browser.

## Akar masalah

### P0-A — integritas evidence

- Sesi lama hanya menyimpan konfigurasi umum. Tidak ada daftar soal immutable yang dapat dipakai database sebagai bukti soal memang diberikan kepada siswa.
- RPC sebelumnya menerima ID soal selama soal itu cocok kelas/mapel dan diterbitkan; bukan berarti soal itu termasuk sesi.
- RPC attempt menerima urutan dari pemanggil. Constraint lama hanya unik pada `(session_id, item_index)`, bukan satu soal per sesi.
- RPC penyelesaian lama tidak memastikan jawaban lengkap terhadap set soal sesi.
- RLS masih mengizinkan pembuatan sesi langsung oleh authenticated, sehingga menjadikan `config` sebagai manifest saja tidak cukup untuk menetapkan sumber tepercaya.

### P0-B — isolasi data

- Snapshot personal memakai RLS yang juga dapat mengizinkan staf membaca siswa lain.
- Query agregasi tidak menyaring `attempts.user_id`, sehingga hasilnya dapat mencampur beberapa akun.
- Tidak ada kontrak query teacher yang menerima satu target siswa eksplisit sekaligus memeriksa kewenangan guru terhadap target tersebut.

## Desain perbaikan

### P0-A — manifest sesi

1. Migration membuat `session_question_manifest` dengan unique `(session_id, question_id)` dan `(session_id, item_index)`. Tabel tidak dapat dibaca/ditulis role `authenticated`.
2. `create_game_session_with_manifest` hanya dapat dipanggil `service_role`. Server Action yang telah mengautentikasi pengguna membangun sesi dan mengirim ID soal yang benar-benar dibangun server ke repository server-only. RPC memvalidasi pengguna, mode, kelas, jumlah unik, status publish, mapel, dan konteks pos ekspedisi sebelum membuat sesi dan manifest dalam satu transaksi.
3. Kebijakan insert sesi langsung dicabut. RPC ekspedisi lama tidak lagi dapat dipanggil role authenticated. Sesi baru mendapat `manifestVersion: 1`.
4. Grading mencari pasangan sesi/soal pada manifest, memeriksa pemilik sesi dan status `in_progress`, lalu mengembalikan false untuk soal di luar manifest atau sesi selesai.
5. Trigger attempt mengunci sesi, memeriksa ownership/status, memastikan soal bagian manifest dan indeks sama dengan indeks database, menghitung correctness dari kunci database, lalu menolak attempt duplikat pada soal yang sama.
6. RPC pencatatan tidak memakai indeks kiriman klien. Ia menerima daftar jawaban, memastikan set soal persis sama dengan manifest, dan mengambil indeks dari manifest. Retry identik menghasilkan jumlah yang sama tanpa insert kedua; retry dengan response berbeda ditolak.
7. RPC completion menolak manifest kosong, sesi kosong, dan sesi parsial. Penyelesaian ulang pada sesi valid yang sudah selesai mengembalikan sukses. Server Action membaca attempt tersimpan dengan filter pemilik agar retry penuh bisa memakai hasil lama tanpa meminta grading pada sesi selesai.

**Sumber kebenaran:** ID soal di request Server Action bukan kebenaran untuk database. Kebenaran saat grading/insert/completion adalah baris manifest yang dibuat melalui RPC server-only dan diverifikasi oleh database. Pengguna tetap boleh mengirim jawaban untuk ID soal yang ditampilkan; RPC menolak ID yang tidak ada pada manifest.

### P0-B — pemisahan snapshot

- `fetchCompetencySnapshot(userId)` memverifikasi user dari Supabase SSR client cocok dengan `userId`, lalu menerapkan `.eq("user_id", userId)` secara eksplisit. Dashboard personal meneruskan ID hasil `requireAuth`.
- `fetchStudentCompetencySnapshot(studentId)` meminta database memeriksa kewenangan target melalui `can_view_student_competency`. Owner/admin aktif hanya dapat memilih siswa aktif di organisasi yang sama. Guru aktif harus punya membership guru pada kelas yang sama dengan siswa aktif.
- Query guru tetap memfilter `user_id` ke satu `studentId`; snapshot bertanda `scope: "student"` dan membawa `studentId`. Snapshot personal bertanda `scope: "personal"` dan `ownerId`. Tidak ada agregasi lintas target.
- Tidak ada kebijakan RLS yang diperlebar. RLS existing tetap membatasi baris; pemeriksaan target spesifik ditambah sebagai kontrol DB tambahan.
- Belum ada halaman UI laporan guru yang memakai fungsi target-siswa ini; perubahan hanya menyediakan batas repository/otorisasi sesuai lingkup P0.

## File yang diubah

- `supabase/migrations/20261230130000_phase_2_p0_integrity.sql` — manifest, RPC pembuatan sesi, validasi attempt/grading/completion, dan otorisasi snapshot siswa.
- `src/lib/supabase/admin.server.ts` — client `service_role` server-only dengan pemeriksaan env.
- `src/lib/game/repository.ts` — membuat sesi melalui RPC manifest dan membaca attempt tersimpan per pemilik.
- `src/app/play/actions.ts` — mengikat manifest pada daftar soal hasil server dan mengembalikan grading tersimpan pada retry identik.
- `src/lib/learning/progress.server.ts` — snapshot personal/target siswa, otorisasi teacher, dan filter pemilik eksplisit.
- `src/app/dashboard/page.tsx` — meneruskan ID user terautentikasi ke snapshot personal.
- `src/types/database.ts` — tipe RPC baru.
- `.env.example` — mendokumentasikan secret server-only `SUPABASE_SERVICE_ROLE_KEY` tanpa nilai nyata.
- `src/lib/learning/p0-security-contract.test.ts` — 10 pemeriksaan kontrak negatif/otorisasi tingkat sumber. Tes ini **bukan** pengganti tes integrasi database.
- `docs/phase-2-p0-remediation-report.md` — laporan ini.

## Migration lokal

Migration yang dibuat: `supabase/migrations/20261230130000_phase_2_p0_integrity.sql`.

Migration **belum dijalankan** pada database mana pun. Ia menambah satu tabel dan fungsi RPC; ini diperlukan karena struktur lama tidak punya relasi manifest yang immutable dan tidak memiliki batas penyelesaian berbasis manifest. Tidak ada migration lama yang ditimpa.

## Hasil pengujian

### Positif yang terverifikasi di aplikasi

- `npm test -- --reporter=dot`: **PASS, 36 file / 458 tes**.
- `npm run lint`: **PASS**.
- `npx tsc --noEmit`: **PASS**.
- `npm run build`: **PASS**.
- 11 tes kontrak baru memeriksa bahwa implementasi memuat guard pembuatan server-only, soal-manifest, retry identik, penyelesaian lengkap, filter user, target siswa, dan otorisasi staf. Sepuluh skenario wajib dipetakan satu per satu pada tabel di bawah. Tes tersebut hanya memeriksa sumber yang tersimpan.

### Kasus negatif yang kontraknya ditambahkan

| Kasus wajib | Guard yang dibuat | Status bukti |
| --- | --- | --- |
| Grading soal di luar manifest | `grade_answer` join ke manifest dan hanya untuk sesi `in_progress` milik siswa | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Insert soal published lain | Trigger dan `record_session_attempts` mengharuskan pasangan sesi/soal manifest | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Soal sama dengan indeks berbeda | Unique manifest, indeks harus sama dengan manifest, trigger menolak soal yang sudah tercatat | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Retry request sama | Penyimpanan identik dikembalikan tanpa insert; Server Action memakai hasil attempt tersimpan | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Penyelesaian kosong | `manifest_count = 0` atau attempt count tidak sama ditolak | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Penyelesaian parsial | Attempt count harus sama dengan jumlah manifest | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Grading setelah sesi selesai | RPC hanya memilih sesi `in_progress` | Kontrak sumber lulus; belum diuji pada PostgreSQL |
| Siswa membaca evidence siswa lain | User personal harus cocok dengan auth user; query memfilter `user_id` | Kontrak sumber lulus; belum diuji dengan dua JWT/RLS |
| Guru membaca siswa di luar kewenangan | RPC menuntut admin/owner satu organisasi atau guru dan siswa satu kelas aktif | Kontrak sumber lulus; belum diuji dengan role fixture |
| Guru melihat target sah tanpa campur progres pribadi | Query difilter tepat ke target dan response menandai `scope`/`studentId` | Kontrak sumber lulus; belum diuji dengan dua akun nyata |

### PostgreSQL/RLS

Tidak tersedia executable Supabase CLI, Docker, atau `psql`; tidak ada database lokal yang dapat di-reset/dijalankan. Remote migration dilarang oleh instruksi dan tidak dilakukan. Maka **tidak ada bukti pengujian integrasi**, SQL migration belum tervalidasi parser PostgreSQL runtime, dan P0 tidak dapat dinyatakan PASS.

## Kompatibilitas data lama

- Tidak ada row lama yang dihapus atau ditimpa.
- Sesi lama yang masih `in_progress` tidak punya manifest. Setelah migration, grading/attempt/completion yang baru akan ditolak untuk sesi tersebut. Siswa perlu memulai sesi baru; sesi lama tetap tersimpan sebagai riwayat.
- Sesi selesai sebelum migration tidak punya `manifestVersion: 1`. Snapshot kompetensi baru sengaja mengabaikan attempt tersebut karena tidak dapat dibuktikan terhadap manifest. Data historis tidak dihapus, tetapi mastery yang hanya bergantung pada sesi lama dapat turun/hilang. Ini risiko kompatibilitas produk yang perlu dikomunikasikan sebelum migration staging/production.
- Semua sesi akun baru memerlukan `SUPABASE_SERVICE_ROLE_KEY` pada server. Jangan pernah memakai prefix `NEXT_PUBLIC_` atau mengirim nilainya ke klien.
- Sesi tamu/lokal tetap tidak menghasilkan evidence kompetensi tersimpan.

## Temuan yang belum terselesaikan

1. **P0 belum lolos integrasi.** Jalankan migration pada database lokal/staging disposable, lalu uji dengan role/JWT siswa A, siswa B, guru kelas yang sama, guru kelas lain, admin organisasi, dan anon. Pastikan semua 10 kasus negatif pada tabel benar-benar ditolak/diisolasi serta retry identik tidak menggandakan attempt.
2. Secret `SUPABASE_SERVICE_ROLE_KEY` belum tersedia di lingkungan lokal. Jangan uji session creation end-to-end sampai secret server-only tersedia di lingkungan aman.
3. Perlu memeriksa apakah migration dapat diterapkan terhadap data target dan definisi RPC yang sudah ada sebelum staging; file ini belum dieksekusi.
4. Fungsi teacher snapshot belum dipakai halaman UI; tidak ada teacher competency view saat ini. Batas server sudah disediakan, tetapi pemakaian produk perlu review terpisah dan bukan bagian P0 backend ini.
5. Riwayat mastery sebelum manifest dianggap belum terverifikasi dan tidak ikut agregasi. Keputusan retensi/penyajian histori memerlukan review produk sebelum rollout.

## Status akhir P0

| Area | Status |
| --- | --- |
| P0-A desain dan perubahan aplikasi/database lokal | PARTIAL — implementasi ada, integrasi database belum dibuktikan |
| P0-B query personal eksplisit dan API target siswa berotorisasi | PARTIAL — kontrak ada, role/RLS belum dibuktikan runtime |
| Quality gates aplikasi | PASS |
| Kesiapan penerapan migration | NOT VERIFIED |
| Layak lanjut P1 | **NO — tunggu tes integrasi dan review laporan ini terlebih dahulu** |

## Addendum validasi PostgreSQL lokal — 31 Desember 2026

Status lingkungan berubah sejak laporan awal dibuat. Docker, Supabase CLI, `psql`, dan WSL masih tidak tersedia, tetapi pengujian integrasi lokal kini dijalankan memakai PGlite yang melaporkan PostgreSQL 17.5. Harness menerapkan migration `20261230130000_phase_2_p0_integrity.sql`, `20261230150000_phase_2_authenticated_session_rpc.sql`, dan `20261231100000_private_profile_avatars.sql` secara verbatim pada baseline Supabase minimal yang dibuat dari awal.

**Hasil: 34 assertion PostgreSQL lulus.** Pengujian mencakup grant RPC dan manifest, konfigurasi `SECURITY DEFINER`/`search_path`, request idempotency, pembuatan dan urutan manifest, validasi attempt, retry, completion, pemisahan evidence dua siswa melalui RLS, otorisasi target guru, serta aturan bucket/avatar. Jalankan ulang dengan `npm run test:p0:postgres`.

Hasil ini membuktikan perilaku migration tersebut pada PostgreSQL dan fixture yang disediakan, tetapi **tidak mengubah keputusan P0 menjadi PASS penuh**. Harness tidak menjalankan seluruh sejarah migration + seed, PostgREST/GoTrue, Supabase Storage sebenarnya, query dashboard guru end-to-end, atau request bersamaan dari koneksi berbeda. `auth.uid()` berasal dari stub fixture. Uji clean reset lokal lewat Supabase CLI dan uji concurrency tetap diperlukan sebelum menyatakan integrasi Supabase lengkap.

Perlu koreksi juga pada laporan sebelumnya: bagian yang menyebut pembuatan sesi berbasis service role sudah bukan jalur aktual. Migration RPC authenticated `20261230150000_phase_2_authenticated_session_rpc.sql` kini membuat sesi/manifest memakai `auth.uid()` dan grant `authenticated`. PGlite menjalankan dan memvalidasi definisi RPC terbaru tersebut; test fixture tidak memakai service-role key.

File yang ditambahkan untuk harness adalah `scripts/test-phase-2-p0-postgres.mjs` dan `supabase/tests/phase_2_p0_postgres_bootstrap.sql`; dependency PGlite dan script npm ditambahkan pada `package.json`/`package-lock.json`. Detail batas uji dan langkah tersisa ada di `docs/p0-integration-test-readiness.md`.
