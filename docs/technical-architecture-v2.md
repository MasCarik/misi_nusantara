# Arsitektur Teknis Misi Nusantara v2

## Prinsip

- Pertahankan Next.js 16.5.3, React 19, TypeScript, Tailwind CSS 4, Supabase PostgreSQL, Vitest, ESLint, dan Vercel.
- Pertahankan alur yang terbukti: sesi/auth di server, kunci jawaban di server/database, RLS di PostgreSQL, XP dihitung dari bukti attempt, dan validasi ulang di Server Actions/RPC.
- Perluas domain lama dengan adapter. Tidak membuat ulang aplikasi atau mengganti sistem kerja tanpa bukti kebutuhan.
- Hindari tabel baru bila bukti dapat diturunkan aman dari tabel yang sudah ada. Setiap perubahan produksi membutuhkan review, staging, dan persetujuan deploy/migrasi.

## Batas modul target

```text
src/app                  route, komposisi UI, Server Actions
src/components           UI presentasional dan interaksi klien
src/lib/curriculum       fase, mapel, topik, tujuan, competency registry
src/lib/learning         evidence normalization, mastery, remediation
src/lib/missions         MissionDefinition, tahap, prasyarat, completion rules
src/lib/activities       ActivityDefinition dan adapter metode asesmen
src/lib/game             runtime sesi/score lama dan adapter kompatibilitas
src/lib/expedition       itinerary Nusantara, progress dan mission adapters
src/lib/repositories     akses data server dengan RLS Supabase
supabase/migrations      perubahan skema yang diperlukan saja
```

Modul `learning`/`missions`/`activities` dimulai sebagai kontrak TypeScript murni agar aturan dapat diuji tanpa database. Repository Supabase tidak diimpor ke client component. UI tidak memegang kunci, otorisasi, atau aturan mastery.

## Pemetaan skema yang ada

| Kebutuhan | Sumber saat ini | Strategi |
| --- | --- | --- |
| Identitas siswa/kelas/organisasi | `profiles`, `organizations`, `organization_memberships`, `classes`, `class_memberships` | Pertahankan RLS dan trigger; jangan menambah profil anak terpisah tanpa kebutuhan produk dan review consent. |
| Mapel/topik/kompetensi | `subjects`, `topics`, `learning_objectives` | Gunakan `learning_objectives.id` stabil sebagai objective/competency key awal; rekonsiliasi dengan `OBJECTIVE_DESCRIPTIONS`. |
| Soal dan kunci | `questions`, `question_keys` | Kunci tetap server-only/RPC. Activity baru dapat memakai tabel/adapter berbeda bila formatnya memang tidak cocok. |
| Evidence asesmen | `game_sessions`, `attempts` | Hanya attempt dari sesi selesai; hubungkan ke objective lewat question; deduplikasi `(session_id, question_id)`. |
| Progress permainan | `xp_events`, `player_profiles` | Hanya untuk progression game; bukan state kompetensi. |
| Ekspedisi | `expedition_stops`, `expedition_progress` + itinerary server | Adaptasikan pos ke mission definitions bertahap; pertahankan ids/progress agar link lama tidak putus. |
| Tabel lama | `player_stats`, `mission_attempts` | Jangan hapus sebelum data, ekspor, RLS, dan pemanggil diinventarisasi. |
| Pesanan paket | `package_orders`, `package_subscriptions` | Domain monetisasi terpisah dari rekam asesmen dan tidak memberi privilege pendidikan otomatis. |

## Kontrak domain

### Mission

`MissionDefinition` minimum memuat `id`, title, level/grade, subject, learningDomain, topic, objectiveIds, outcome statements, optional prerequisites, `stages`, `activities`, assessment criteria, completion condition, dan reward configuration. `stages` opsional dan urutannya dapat berbeda, tetapi objective/outcome/criteria wajib. Reward tidak menulis mastery.

### Activity

`ActivityDefinition` memuat id/type, objective references, grade adaptation, input schema, scoring/evaluation strategy, evidence projection, hint strategy, completion rule, dan feedback. Registry mendaftarkan adapter per jenis; tipe yang belum didukung harus dinyatakan, bukan dirender seolah aktif.

### Learning evidence

Evidence dari mode lama berasal dari attempt satu sesi selesai, pertanyaan/tujuan, tingkat kesulitan, hasil benar/salah, dan waktu. Normalisasi server membuang sesi yang belum selesai dan jawaban ganda. Evidence proyek/simulasi kelak membawa jenis dan rubrik tersendiri, bukan dipaksa ke field pilihan.

## Otorisasi dan privasi

- Panggilan query server harus memakai Supabase SSR client pengguna; RLS membatasi data sendiri dan role sekolah.
- Server Action memvalidasi session, input, ownership, grade/subject, dan aturan organisasi di server.
- RPC `security definer` memakai `search_path` aman, revoke/grant eksplisit, dan tes role `anon`/`authenticated`.
- Jangan menjadikan proxy sebagai satu-satunya kontrol akses.
- Tampilan kompetensi siswa privat secara default; laporan guru memerlukan role dan relasi kelas yang sah.
- Jangan mengirim jawaban benar sebelum waktu belajar yang tepat; tetap cek threat model kebocoran enumerasi soal.
- Consent yang tersimpan belum boleh disebut verified sampai wali benar-benar menyetujui melalui alur yang tervalidasi.
- Tidak menambah lokasi, chat anak, habit surveillance, atau data identitas tanpa kebutuhan dan dasar pemrosesan yang disetujui.

## Strategi kompatibilitas dan migrasi

1. Tambah domain murni dan tes tanpa mengubah skema.
2. Baca evidence dari tabel yang sudah ada menggunakan RLS dan satu repository server; bandingkan terhadap data staging.
3. Tambah snapshot/registry database hanya jika kalkulasi langsung tidak cukup atau ada kebutuhan audit yang jelas.
4. Migrasi baru diberi timestamp unik. Tidak mengubah file migrasi yang sudah dijalankan. Uji lokal/staging dan rekonsiliasi status remote dahulu.
5. Jangan push migrasi ke produksi atau deploy sampai ada persetujuan eksplisit setelah perubahan konkret direview.

## Observability dan quality gates

Setiap fase perlu tes unit untuk aturan domain, tes integrasi repository/RLS di staging, lint, typecheck, seluruh tes, build, dan pemeriksaan E2E/a11y sebelum promosi. Log tidak boleh menyertakan jawaban anak, token, atau data profil yang tidak perlu. Metrik produk menilai pemahaman dan hambatan belajar; jangan optimalkan waktu layar atau streak.

## Persiapan arsitektur asisten AI

Asisten AI belum aktif. Sebelum implementasi, gunakan kontrak server-side terpisah untuk explain, guide, remediate, recommend, dan reflect. Retrieval hanya boleh mengambil konten yang disetujui manusia dengan provenance yang valid; provider tidak menerima kunci jawaban, profil penuh, atau data anak yang tidak diperlukan. Jawaban AI tidak menulis attempt, XP, mastery, atau status publikasi. Consent wali terverifikasi, provider/privacy review, safety filters, rate limits, kill switch, dan sandbox tests menjadi gerbang aktivasi. Rancangan rinci: `ai-learning-support-architecture.md`.

