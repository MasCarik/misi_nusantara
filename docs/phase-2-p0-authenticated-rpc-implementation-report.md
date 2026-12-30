# Phase 2 P0 — Authenticated Session RPC Implementation

**Tanggal:** 30 Desember 2026  
**Status:** implemented locally; PostgreSQL integration validation is pending.

## Ringkasan

Pembuatan sesi akun sekarang diarahkan ke `start_game_session`, authenticated RPC yang menentukan pemilik lewat `auth.uid()`, memilih pertanyaan di database, lalu menulis sesi dan manifest dalam transaksi yang sama. Server Action memakai Supabase SSR user client. `buildSession` tetap dipakai untuk guest mode.

Migration P0 lama tidak diubah. Status penerapannya di seluruh lingkungan tidak dapat dipastikan dari working tree, dan database remote tidak diperiksa karena batasan tugas. Perubahan dibuat sebagai migration tambahan agar tidak menulis ulang migration historis.

## Arsitektur aktual

### Start sesi akun

1. `GameClient` membuat satu UUID untuk satu permintaan start dan menyimpan UUID yang sama ketika request gagal sehingga bisa dipakai ulang pada retry.
2. `startSessionAction` memvalidasi mode, kelas, mapel, dan pos, lalu memanggil `createSession`.
3. `createSession` memakai `createClient()` dari Supabase SSR dan memanggil `start_game_session`. Tidak ada pemilik, daftar ID soal, indeks, jumlah soal, atau manifest yang dikirim.
4. RPC memilih soal berdasarkan mode, difficulty target, kelas, mapel, dan context ekspedisi. Ia menulis `game_sessions` beserta `session_question_manifest` secara atomik.
5. Server mengambil isi soal dari tabel `questions` lewat user client/RLS dan mengurutkannya menurut manifest. Soal akun tidak dipilih ulang oleh `buildSession`.
6. Guest mode tetap mengambil pool yang bisa dibaca dan memakai `buildSession` JavaScript.

### Submit dan evidence

- Submit akun memanggil `get_session_manifest` untuk sesi milik user aktif, menolak ID jawaban di luar manifest/duplikat, dan menyusun ulang jawaban sesuai `item_index` tersimpan.
- `grade_answer`, `record_session_attempts`, trigger integrity, dan `complete_session` tetap menjadi validasi server/database. Attempt memasukkan subset yang telah dijawab; completion tetap mensyaratkan seluruh manifest.
- Jika sesi berhenti lebih awal, jawaban yang sudah diberikan disimpan dan sesi diubah ke `abandoned`. Sesi parsial tidak memberi XP dan tidak dianggap selesai untuk evidence kompetensi. Submit retry identik tetap dapat membaca attempt tersimpan.
- Ekspedisi akun tetap hanya `quick_mission`, mapel IPAS untuk kelas 4–6 dan IPS untuk kelas 7–9, lima soal tepat, context pos tepat, serta urutan pos tidak dapat dilewati.

## Migration

File baru: `supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql`.

- Menambahkan nullable `start_request_id uuid` dan unique partial index `(user_id, start_request_id)` untuk nilai non-null.
- Menghapus jalur pembuatan lama `create_game_session_with_manifest` dan `start_expedition_session` setelah mencabut execute privilege.
- Menambahkan `start_game_session(request_id, target_mode, target_grade_level, target_subject_id, target_expedition_stop_id)`.
- Menambahkan `get_session_manifest` yang hanya mengembalikan sesi pemanggil.
- Mengganti `record_session_attempts` agar menerima subset unik dari manifest, mendukung retry identical, dan menolak retry berbeda.
- Menambahkan `abandon_game_session` untuk menutup sesi parsial.
- Mencabut seluruh direct table privilege manifest dari `PUBLIC`, `anon`, `authenticated`, dan `service_role`.

Semua RPC baru menggunakan `SECURITY DEFINER`, `SET search_path = ''`, schema-qualified relation/function, explicit `auth.uid()` validation, revoke execute dari `PUBLIC`/`anon`/`service_role`, dan grant execute ke `authenticated` saja.

## Pemilihan soal dan parity

| Mode | Kuota | Target difficulty | Config |
|---|---:|---:|---|
| `quick_mission` | 5 | 2 | tanpa timer, feedback langsung |
| `random_practice` | 10 | 2 | parity dengan adaptive default saat ini |
| `academy_exam` | 20 | 3 | 120 detik, 3 nyawa, feedback ditahan |
| `duel_arena` | 10 | 3 | 30 detik, 3 nyawa, feedback ditahan |

SQL mengambil sampai `ceil(kuota × 0.75)` soal dari target difficulty sesuai kapasitas, mengisi sisa dari difficulty lain tanpa duplikasi, dan memendekkan sesi jika seluruh pool kurang. Ekspedisi gagal jika tidak tersedia tepat lima soal yang sesuai. Urutan akhir dibentuk database memakai ranking hash dari seed server dan disimpan sebagai `item_index`; seed disimpan pada sesi dan retry mengembalikan manifest lama. `selectionAlgorithmVersion: 1` dan `manifestVersion: 2` tercatat dalam config.

Ini mempertahankan aturan distribusi dan jumlah produk, bukan urutan byte-for-byte Fisher–Yates Mulberry32 lama. Versi algoritme baru dinyatakan eksplisit agar perubahan di masa depan bisa diuji.

## Keamanan dan privilege

- Pemilik sesi hanya berasal dari `auth.uid()`; parameter target user tidak ada.
- Request ID dipasangkan dengan pemilik melalui unique partial index dan transaction advisory lock; pemakaian ulang untuk input berbeda ditolak.
- Seed dihasilkan server-side.
- Manifest tidak dapat dibaca atau ditulis langsung oleh authenticated. `get_session_manifest` memeriksa owner.
- Detail soal diambil lewat client SSR yang membawa sesi user dan kebijakan RLS; tidak menggunakan service role untuk create/read session.
- Attempt dan completion tetap memeriksa owner, status, dan membership/kelengkapan manifest.
- Query kompetensi menerima `manifestVersion` 1 dan 2 untuk menjaga sesi P0 lama dan sesi baru.

`SUPABASE_SERVICE_ROLE_KEY` dihapus dari `.env.example`. `src/lib/supabase/admin.server.ts` masih ada sebagai utilitas terpisah yang sudah tidak diimpor oleh repository permainan; tidak dipakai untuk operasi sesi normal.

## File yang berubah untuk P0 ini

- `supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql` — migration authenticated RPC dan lifecycle manifest.
- `supabase/tests/phase_2_authenticated_session_rpc.test.sql` — pgTAP integration harness lokal.
- `src/lib/game/repository.ts` — SSR client, start RPC, manifest lookup, exact question hydration, abandon RPC.
- `src/app/play/actions.ts` — jalur akun memakai manifest; guest tetap memakai JS builder; submit parsial di-abandon.
- `src/components/game/GameClient.tsx` — idempotency request UUID dan event ekspedisi hanya setelah sesi akun selesai.
- `src/types/database.ts` — tipe kolom dan RPC.
- `src/lib/learning/progress.server.ts` — kompatibilitas snapshot `manifestVersion` 1 dan 2.
- `.env.example` — menghapus placeholder service-role key.
- `src/lib/learning/p0-security-contract.test.ts` — pemeriksaan kontrak sumber, bukan tes database.

Working tree sebelumnya sudah memiliki perubahan serta dokumen lain. Tidak ada perubahan itu yang dihapus atau ditimpa dengan reset.

## Pengujian

| Gate | Hasil |
|---|---|
| `npm test` | PASS — 36 file, 460 tes |
| `npm run lint` | PASS |
| `npx tsc --noEmit` | PASS |
| `npm run build` | PASS — Next.js 16.5.3 |
| `git diff --check` | PASS; hanya peringatan normal konversi LF/CRLF dari Git |
| Supabase/PostgreSQL integration test | NOT RUN — Supabase CLI, Docker, dan `psql` tidak tersedia |

Vitest kontrak sumber bukan bukti eksekusi database. File pgTAP ditambahkan, tetapi belum dapat membuktikan SQL valid atau runtime privilege/RLS pada PostgreSQL.

Harness kini berisi 25 assertion pgTAP: privilege anon/authenticated, tidak adanya direct manifest grant, argumen RPC, indeks idempotency, start/retry, isolasi manifest, soal di luar manifest, duplikasi, completion kosong/parsial, retry, grading setelah selesai, urutan ekspedisi, bucket avatar private, hilangnya public-read, dan owner-scoped storage policy. Harness belum dieksekusi, sehingga hasil DB/RLS tetap **belum terverifikasi**. Harness juga belum meliputi race dua koneksi konkuren, parity distribusi seluruh mode pada fixture SQL, dan seluruh skenario positif guru/siswa lintas organisasi/kelas; hal-hal itu masih memerlukan integration coverage.

## Kompatibilitas dan risiko

- Migration lama tetap utuh; migration baru bergantung pada objek yang dibuat migration P0 sebelumnya. Jalankan migration dari awal pada Supabase lokal bersih sebelum rilis.
- Sesi lama tanpa manifest tetap tidak dapat dibangun ulang dengan aman. Data lama tidak dihapus dan completion/evidence baru tidak dibuat darinya.
- Jika question row menjadi tidak published atau tidak terlihat RLS setelah start, hydration/submit dapat gagal; migration sengaja tidak mengganti soal di belakang sesi.
- Pembuatan dua sesi ekspedisi untuk pos yang sama masih mungkin dengan request ID berbeda sebelum salah satunya selesai. Lock mencegah lompatan urutan, tetapi tidak menjadikan satu sesi aktif per pos.
- Integration test dan validasi migration belum lulus karena belum dijalankan. Jangan menyatakan P0 fully validated sebelum `supabase db reset` dan `supabase test db` berjalan dengan sukses, ditambah tes dua koneksi konkuren dan teacher authorization.

## Keputusan

Implementasi aplikasi dan migration correction sudah disiapkan, serta quality gates kode lulus. **P0 belum layak dinyatakan PASS** karena migration dan RLS belum diuji pada PostgreSQL/Supabase lokal. Langkah berikutnya adalah menyediakan Docker Desktop dan Supabase CLI, menjalankan reset lokal bersih + pgTAP, memperbaiki temuan, lalu menambah pengujian konkurensi dan kewenangan guru. Tidak ada migration remote, deploy, atau push yang dijalankan.
