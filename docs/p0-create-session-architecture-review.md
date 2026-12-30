# Review Arsitektur P0 — Pembuatan Sesi Tanpa Service Role

**Tanggal:** 30 Desember 2026  
**Status:** desain saja; source dan migration tidak diubah  
**Lingkup:** entry point pembuatan sesi, pemilihan soal/urutan, manifest, keamanan RPC, retry, dan kompatibilitas sesi lama. P0-B hanya disentuh jika berhubungan dengan identitas pemilik sesi.

## Rekomendasi

Ganti `create_game_session_with_manifest` saat ini dengan RPC `start_game_session` yang dipanggil memakai Supabase client pengguna. Fungsi membaca pemilik dari `auth.uid()`, memilih soal dan urutan di PostgreSQL, kemudian menyimpan session dan manifest dalam satu transaksi. Hapus penggunaan `createAdminClient()` untuk jalur sesi. Database tetap menjadi sumber kebenaran; pemanggil tidak pernah memberi question ID, urutan, count manifest, atau pemilik.

Tambahkan idempotency key untuk membedakan retry transport dari permintaan sesi baru. Kunci itu bukan token otorisasi dan tidak memuat soal; unique scope-nya harus pada user yang diambil dari `auth.uid()`.

`buildSession` tidak dapat menjadi penentu soal sesi akun setelah desain ini diterapkan. RPC mengembalikan ID dan urutan manifest sesi milik user; server memuat isi soal dengan RLS dan menyajikannya persis menurut urutan tersebut. Submit juga membaca manifest, bukan membangun ulang sesi dengan algoritme JavaScript.

## Perbandingan desain

| Aspek | Desain P0 sekarang | Desain target |
| --- | --- | --- |
| Identitas pemilik | Server Action membaca user lalu mengirim `target_user` melalui service-role client | RPC memakai `auth.uid()`; tidak ada parameter user ID |
| Pembuat daftar soal | `buildSession` memilih dari pool JavaScript, lalu mengirim `questionIds` ke RPC | Database memilih pertanyaan eligible dari `questions` |
| Trust boundary | Service-role key + server Action | Authenticated RPC; SQL membatasi pilihan dan membangun manifest |
| Insert manifest | RPC role `service_role` menerima array ID dari server | RPC role `authenticated` membuat rows manifest sendiri dari hasil query DB |
| Urutan tampilan | `buildSession` Fisher–Yates; submit membangun ulang urutan dengan seed/pool yang sama | `item_index` manifest adalah urutan final; start dan submit memakai urutan itu |
| Hak langsung tabel manifest | Tidak ada bagi siswa; service role mendapat grant | Tetap tidak ada bagi siswa; hanya fungsi definer mengakses tabel |
| Retry pembuatan sesi | Tidak ada request id unik sehingga retry start dapat membuat sesi kedua | `start_request_id` unik per pemilik; retry sama mengembalikan session dan manifest lama |
| Pembuatan sesi oleh akun | Memerlukan `SUPABASE_SERVICE_ROLE_KEY` | Menggunakan publishable key + JWT user; tidak ada service-role key pada operasi normal |
| Validasi completion/evidence | Trigger/RPC membandingkan attempt dengan manifest | Dipertahankan; manifest dibuat oleh DB sehingga sumbernya lebih kuat |

## Algoritme `buildSession` saat ini

### Filter dan aturan distribusi

`src/lib/game/session.ts` melakukan langkah berikut:

1. Mengambil `MODE_CONFIGS` untuk mode, lalu menggabungkan `overrides`.
2. Membuang pilihan ganda/true-false tanpa opsi; short answer dengan opsi kosong tetap valid.
3. Menyaring kelas, mapel, dan objective bila nilainya diberikan.
4. Menentukan kesulitan target. `quick_mission` target 2; `academy_exam` dan `duel_arena` target 3; `random_practice` berlabel adaptive.
5. Mengacak kolam target, mengambil kuota `ceil(questionCount × 0.75)`, mengacak pool tingkat lain dan mengisi sisa count. Bila bank tidak mencukupi, sesi diperpendek dan soal tidak diulang.
6. Mengacak gabungan hasil target dan tingkat lain lagi; hasil inilah urutan yang dilihat siswa.

`resolveDifficulty("adaptive")` memakai batas akurasi 90%, 75%, 50%, dan 30% untuk target level 5 sampai 1. Namun pemanggilan `buildSession` pada `startSessionAction` tidak meneruskan `recentAccuracy`, sehingga target `random_practice` aktual sekarang selalu default level 2. Desain SQL harus mempertahankan level 2 untuk parity awal atau secara eksplisit menyetujui perubahan adaptif; jangan mengklaim algoritme saat ini memakai akurasi riwayat.

### Mode dan jumlah target

| Mode | Jumlah target | Target difficulty aktual | Aturan lain |
| --- | ---: | ---: | --- |
| `quick_mission` | 5 | 2 | Tanpa batas waktu; immediate feedback |
| `random_practice` | 10 | 2 (default adaptive saat ini) | Tanpa batas waktu; immediate feedback |
| `academy_exam` | 20 | 3 | 120 detik; tanpa immediate feedback |
| `duel_arena` | 10 | 3 | 30 detik; tanpa immediate feedback |

Jumlah final saat bank kecil adalah jumlah soal eligible yang berhasil dipilih, sampai batas jumlah mode. Completion harus mewajibkan seluruh jumlah **aktual dalam manifest**, bukan selalu jumlah konfigurasi ideal mode. Ekspedisi merupakan `quick_mission` khusus: tepat 5 soal, kelas menentukan mapel IPAS/IPS, dan seluruh soal harus punya `context_ref` untuk pos yang dituju.

### Pool bank dan parity

`startSessionAction` membaca database dan memanggil `selectQuestionPool`. Bila ada hasil DB, database menjadi sumber pool; bila tidak ada, fungsi dapat memakai bank lokal bawaan untuk permainan ephemeral. Sesi akun yang tersimpan sekarang hanya dibuat saat ada `dbQuestions`; ekspedisi akun menolak jika pool DB kosong.

RPC authenticated sebaiknya hanya membuat sesi tersimpan dari `questions` yang lolos filter database. Jangan membuat manifest berisi ID bank lokal yang tidak ada di DB. Tamu dapat tetap memakai `buildSession` lokal tanpa manifest/evidence tersimpan. Untuk akun yang bank DB-nya kosong, perilaku fallback tamu perlu dipertahankan secara eksplisit sebagai sesi ephemeral, bukan sesi akun yang mengklaim bukti tersimpan.

### Pilihan algoritme PostgreSQL

Fisher–Yates berbasis PRNG Mulberry32 di TypeScript tidak realistis direproduksi persis dengan SQL tanpa port dan tes algoritme tambahan. Port identik akan membuat dua implementasi aturan yang harus dipelihara dan tetap rentan beda urutan karena sumber kolam berubah.

Rekomendasi P0: pindahkan sumber kebenaran pemilihan sesi akun ke SQL dan versikan algoritmenya di config sesi, misalnya `selectionAlgorithmVersion`. Pertahankan aturan pedagogis yang tampak pada produk: filter eligible, target mode, kuota 75%, fill dari tingkat lain, tanpa pengulangan, pendekkan bila bank kecil. Gunakan ranking seed + question ID yang deterministik, ambil target lalu fill, kemudian bentuk urutan final deterministik dan simpan `item_index`.

Seed sebaiknya dibuat server-side dan disimpan pada `game_sessions.seed`; seed bukan secret. Retry idempotent mengembalikan seed/manifest sesi lama. Kalau parity byte-for-byte terhadap JS wajib, pilihan alternatifnya adalah mem-port Mulberry32/Fisher–Yates ke PostgreSQL dan membuktikan golden vector SQL sama dengan test TypeScript; ini lebih rumit dan tidak direkomendasikan untuk P0.

## Rancangan RPC

### Parameter yang boleh diterima

Kontrak konseptual:

```text
start_game_session(
  request_id uuid,
  mode text,
  grade_level smallint,
  subject_id text default null,
  expedition_stop_id text default null
)
returns session header + ordered question IDs
```

RPC **tidak** menerima `target_user`, `question_ids`, `item_index`, `question_count`, `manifest`, `is_correct`, key jawaban, atau skor. Jika adaptive berdasarkan akurasi ditambahkan di masa depan, perhitungannya harus berasal dari evidence milik `auth.uid()` di DB; jangan percaya angka akurasi dari klien. Untuk parity pada implementasi sekarang, `random_practice` target 2.

Response hanya memuat `session_id`, mode/grade/filter yang sudah dinormalisasi, jumlah aktual, time/feedback setting, serta ordered IDs (`item_index`, `question_id`) untuk sesi yang baru dibuat atau retry-nya. ID soal memang boleh diketahui pemilik sesi karena isi soalnya akan ditampilkan. Response tidak memuat question key, accepted answers, correctness, attempt siswa lain, atau row manifest dari sesi lain.

### Urutan transaksi

1. Tolak bila `auth.uid()` null; validasi allowlist mode, kelas 4–9, subject yang sah untuk grade, dan ekspedisi hanya quick mission dengan aturan kelas/mapel/pos.
2. Ambil advisory transaction lock pada gabungan `auth.uid()` dan `request_id` (atau gunakan unique row sebagai arbiter). Ini menutup race dua request identik yang datang bersamaan.
3. Cari session untuk `(user_id = auth.uid(), start_request_id = request_id)`. Bila ada, pastikan input mode/grade/subject/pos sama; bila sama, kembalikan header + manifest lama secara berurutan. Bila tidak sama, error; jangan membuat sesi kedua.
4. Tentukan jumlah dan target kesulitan dari allowlist database. Jangan menerima angka count bebas dari request. Untuk pool kurang, pilih jumlah eligible yang ada; pool kosong menghasilkan error tanpa membuat sesi.
5. Query hanya soal published pada grade/mapel/konteks yang sah. Tidak membaca `question_keys`. Ranking deterministic memakai seed server-generated yang akan disimpan.
6. Pilih target difficulty hingga kuota `ceil(actual_target_count × 0.75)` (maksimum jumlah pool target), kemudian fill dari tingkat lain tanpa duplikasi. Acak/rank urutan final secara deterministik. Expedition wajib memiliki tepat lima eligible questions.
7. Insert `game_sessions` dengan `user_id = auth.uid()`, generated seed, normalized config, `manifestVersion`, `selectionAlgorithmVersion`, dan request id. Insert seluruh manifest rows dalam transaksi yang sama.
8. Return hanya header milik sesi tersebut dan manifest IDs berurutan. Bila operasi apa pun gagal, transaksi rollback sehingga tidak ada session tanpa manifest atau manifest yatim.

### Perubahan migration yang dibutuhkan

Migration P0 sekarang berstatus lokal saja menurut laporan kesiapan. Jika dipastikan belum diterapkan di environment mana pun, revisi migration lokal tersebut sebelum uji clean reset; jangan membuat koreksi in-place bila sudah tercatat/applied di database mana pun.

Desain migration:

- Ubah `game_sessions` dengan nullable `start_request_id uuid` untuk data lama dan unique partial index `(user_id, start_request_id) WHERE start_request_id IS NOT NULL`.
- Ganti fungsi service-role `create_game_session_with_manifest(target_user, ..., target_question_ids)` dengan authenticated `start_game_session(...)`; hilangkan parameter user/array question dari signature.
- Cabut execute dari `PUBLIC`, `anon`, dan `service_role` bila service-role tidak dibutuhkan; grant hanya `authenticated`. (Migration owner/service role tetap dapat mengelola schema pada deployment normal, tetapi bukan jalur runtime siswa.)
- Function melakukan insert session/manifest atomik, memakai `auth.uid()`, `SET search_path = ''`, semua relasi/function non-`pg_catalog` schema-qualified, tidak memakai dynamic SQL, dan tidak mengembalikan key.
- Manifest tetap RLS-enabled dan tanpa SELECT/INSERT/UPDATE/DELETE grant bagi authenticated. Fungsi RPC definer adalah satu-satunya jalur baca untuk mendapatkan manifest milik request.
- Pertahankan fungsi/trigger grading, attempt, dan completion P0 yang memvalidasi membership/urutan manifest; sesuaikan hanya bila diperlukan untuk membaca kolom idempotency baru.
- Pertahankan kebijakan drop untuk direct `game_sessions` insert. Jangan memberi balik INSERT ke authenticated.
- Jangan menambah grant tabel atau memperlebar RLS agar RPC sukses.

## Perubahan alur aplikasi yang diperlukan

1. `startSessionAction` tetap memvalidasi mode, grade, subject, dan stop, tetapi untuk akun memanggil RPC dengan Supabase SSR user client. Hapus `createAdminClient` dari jalur ini.
2. UI membuat satu `request_id` untuk satu tindakan mulai dan memakai ID yang sama pada retry network. Request ID tidak boleh dibuat ulang diam-diam ketika request yang sama di-retry.
3. RPC mengembalikan ordered manifest. Server memuat isi questions melalui query `questions` ber-RLS dan mengurutkan hasil sesuai `item_index`; jangan menjalankan `buildSession` lagi untuk akun.
4. `SessionPayload` dikirim dengan pertanyaan dalam urutan manifest. Client hanya mengirim jawaban dan referensi ID yang ditampilkan.
5. `submitSessionAction` memuat manifest dari DB berdasarkan `sessionId` + `auth.uid()`, mengurutkan jawaban menurut `item_index`, membuang/menolak ID ekstra, dan menyerahkan jawaban yang lengkap ke RPC attempt. Jangan merekonstruksi sesi dari pool terbaru: bank soal bisa berubah setelah sesi dimulai.
6. Guest mode tetap menggunakan `buildSession` JavaScript. Mode tersebut ephemeral dan tidak menyimpan evidence akun.

## Analisis keamanan

### Privilege dan `SECURITY DEFINER`

- Fungsi definer berjalan dengan hak pemilik fungsi dan dapat melewati RLS; karena itu `authenticated` execute grant bukan bukti batas baris. Fungsi harus mengambil owner dari `auth.uid()` dan setiap akses manifest/session harus terikat ke nilai itu.
- Revoke execute dari `PUBLIC` dan `anon` secara eksplisit sebelum grant `authenticated`; PostgreSQL memberi EXECUTE default ke `PUBLIC` pada fungsi baru. Cabut grant lama yang tidak perlu.
- Pakai `SET search_path = ''` dan schema-qualify tabel/fungsi (`public.*`, `auth.uid()`). Jangan mengandalkan `search_path` session atau nama tabel tak terkualifikasi. Ini mengikuti panduan Supabase/PostgreSQL untuk fungsi definer yang aman: [Supabase database functions](https://supabase.com/docs/guides/database/functions), [PostgreSQL CREATE FUNCTION security](https://www.postgresql.org/docs/current/sql-createfunction.html).
- Hindari dynamic SQL. Mode menggunakan branch/allowlist tetap; filter data menggunakan parameter bertipe.
- Tabel manifest tidak diberi direct table privileges ke authenticated. RLS tetap enabled sebagai defense-in-depth. RPC hanya mengembalikan manifest sesi milik `auth.uid()`.
- Jangan gunakan `service_role` untuk mengambil sesi maupun untuk bypass policy owner. Role `service_role` boleh menjalankan administrasi deployment/migration, bukan operasi normal pengguna.

### Validasi dan konkurensi

- Owner tidak berasal dari request JSON atau argumen RPC. `auth.uid()` null (anon/service invocation tanpa user) ditolak untuk RPC start.
- Input mode/grade/mapel/pos divalidasi server; jumlah dan difficulty target tidak menjadi input bebas.
- Lock per `(auth.uid(), request_id)` ditambah unique index mencegah dua session untuk retry paralel. Unik request ID tidak berarti satu sesi per user: request ID baru tetap boleh membuka sesi baru.
- Transaction lock session tetap diperlukan saat `record_session_attempts` dan `complete_session`. Manifest unique `(session_id, question_id)` dan `(session_id, item_index)` mencegah benturan struktural; trigger serialisasi duplicate attempt pada session row.
- Completion harus mengunci session dan memastikan count attempt sama dengan manifest count, tiap question ID unik, dan seluruh IDs berasal dari manifest.
- Race untuk urutan ekspedisi perlu lock pada user/ledger ekspedisi supaya dua request start pos berikut tidak sama-sama lolos prasyarat sebelum salah satu sesi selesai.
- Semua input request sama dengan request ID lama harus match canonical mode/grade/subject/stop. Reuse ID dengan parameter berbeda harus fail closed.

### Informasi yang boleh dikembalikan

RPC start mengembalikan ID dan urutan soal milik sesi tersebut. Question content diambil lewat RLS published question query, atau response RPC dapat dibatasi pada konten yang memang akan disajikan tanpa `question_keys`. Jangan mengembalikan seluruh rows manifest berdasarkan session ID arbitrary; lookup harus dilakukan dari sesi yang baru dibuat/terkait request ID dan owner current.

## Penanganan sesi lama

- Session lama tidak memiliki `start_request_id` atau manifest. Jangan membentuk manifest retroaktif dari `seed`/config karena pool bank dapat berubah dan daftar aktual saat mulai tidak tersimpan.
- Sesi lama `in_progress` tidak dapat di-resume/complete lewat jalur manifest baru. Pertahankan data dan jelaskan di UX bahwa sesi perlu dimulai ulang; opsional tandai abandoned hanya melalui keputusan migration eksplisit, bukan dengan menghapus row.
- Sesi lama `completed` tetap tersimpan tetapi bukan sesi terverifikasi manifest. Pertahankan kebijakan snapshot yang mengecualikan data tanpa `manifestVersion` (evidence lama tidak dihapus, tetapi tidak dipakai dalam agregasi baru).
- Retry request untuk sesi baru mengacu `start_request_id`; jangan mencoba mengaitkannya ke sesi lama.

## Tes integrasi yang harus dibuat

Tes harus menggunakan PostgreSQL/Supabase lokal bersih, JWT lokal, dan pgTAP atau harness setara. Vitest yang memeriksa string source bukan bukti untuk daftar ini.

### Pembuatan sesi dan privilege

1. `anon` tidak dapat menjalankan RPC start.
2. `authenticated` dapat memanggil signature start, tetapi signature tidak memiliki `target_user`, question IDs, manifest array, question count, atau item index.
3. RPC memakai `auth.uid()` sebagai user_id: pengguna A tidak dapat membuat row untuk B karena tidak ada parameter owner.
4. Direct INSERT session dan seluruh direct SELECT/INSERT/UPDATE/DELETE manifest dari authenticated gagal.
5. RPC dengan mode tak dikenal, grade invalid, subject tak sesuai grade, stop/mode tidak cocok, request null, atau pool kosong tidak membuat session/manifests parsial.
6. Mode empat jalur menghasilkan jumlah ≤ target: quick 5, random 10, exam 20, duel 10; ekspedisi tepat 5 atau gagal.

### Pemilihan soal, distribusi, dan urutan

7. Tidak ada unpublished, grade salah, subject salah, atau context pos salah dalam manifest.
8. Manifest tidak punya question IDs duplikat; `item_index` kontigu dari 0, dan urutan yang dikembalikan sama dengan urutan yang diberikan ke UI.
9. Jika pool cukup di tingkat target dan tingkat lain, target memiliki kuota 75% dengan fill sesuai kapasitas; jika target pool kurang, sisa berasal dari pool tingkat lain; jika pool total kurang, session/config count sama dengan manifest count.
10. Hasil seed/selection sama pada replay request yang sama. Session baru dengan request ID baru boleh menghasilkan manifest baru, tetap memenuhi filter/distribusi.
11. Golden fixtures per mode membuktikan perilaku SQL sama dengan kontrak distribusi. Jika versi algoritme SQL berubah, versi/fixture ikut berubah secara eksplisit.
12. Soal tidak muncul dua kali walaupun beberapa query branch target/fill memilih candidate pool yang sama.

### Retry, race, dan kesinambungan

13. Retry start dengan request ID sama/input sama menghasilkan `session_id` dan manifest identik serta tepat satu session row.
14. Dua start paralel memakai request ID sama tetap menghasilkan satu session dan manifest tunggal.
15. Request ID sama dengan mode/grade/subject/stop berbeda ditolak.
16. Session baru memakai generated seed yang disimpan; respons retry mengembalikan seed/manifest sama.
17. Ekspedisi menguji dua start paralel untuk sequence/stop yang sama dan stop berikutnya; sequence tidak boleh dilompati atau direbut oleh concurrent request.

### Manifest sepanjang lifecycle

18. Grading soal di luar manifest (meski published dan grade/mapel cocok) menghasilkan false/ditolak.
19. Insert attempt di luar manifest, indeks manifest salah, soal sama di indeks lain, dan ID asing dalam array ditolak.
20. Submit jawaban komplet tersimpan tepat satu kali; retry identical memberi hasil setara tanpa evidence ganda; retry dengan jawaban berbeda ditolak.
21. Empty/partial submission tidak dapat complete; seluruh manifest bisa complete tepat sekali.
22. Grading setelah complete tidak menghasilkan true; attempt baru setelah complete ditolak; completion retry tidak menggandakan XP/evidence.
23. Ubah bank setelah session dibuat: submit masih dinilai terhadap manifest awal; soal yang tidak lagi published mengikuti kebijakan jelas dan tidak diganti diam-diam.
24. Legacy `in_progress` tanpa manifest dan legacy completed diuji sesuai strategi kompatibilitas: yang pertama tidak dapat diberi evidence baru, yang kedua tidak masuk snapshot terverifikasi.

### RLS/identity

25. Buat minimal dua siswa terpisah, satu guru kelas A, guru kelas B, admin organisasi, dan user nonmember. Validasi direct query personal dan RPC per target dengan JWT tiap user.
26. Hasil owner selalu `auth.uid()`; authenticated user tidak dapat meminta response header/manifest session milik user lain lewat retry request ID.
27. Guru kelas A hanya dapat meminta snapshot siswa pada kelas A; siswa di luar kelas ditolak. Admin/owner hanya dapat melihat siswa aktif pada organisasinya. Evidence antar target tak pernah digabung.

## Keputusan desain

Desain authenticated RPC **layak dan disarankan**. Service role bukan kebutuhan fundamental untuk pembuatan sesi: database dapat menentukan pemilik dan memilih pertanyaan sendiri menggunakan auth context. Tetapi desain ini memerlukan pergantian sumber kebenaran dari JS ke SQL serta idempotency key schema. Jangan hanya mengganti grant `service_role` menjadi `authenticated` pada RPC saat ini—parameter `target_user` dan `target_question_ids` akan membiarkan pengguna membuat manifest pilihannya sendiri.

Belum ada implementasi atau bukti database pada tahap ini. Langkah selanjutnya setelah review arsitektur adalah mengubah migration lokal yang dipastikan belum diterapkan, mengubah alur aplikasi akun agar memakai returned manifest, lalu menjalankan seluruh tes integrasi pada Supabase lokal sebelum menilai P0 PASS.
