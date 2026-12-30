# Audit Fondasi Produk Misi Nusantara

**Tanggal snapshot:** 31 Desember 2026  
**Ruang lingkup:** source dan migrasi yang ada di working tree, tes lokal, dokumen pendidikan, ekspedisi, privasi, serta kesiapan rilis. Tidak ada akses atau validasi database produksi pada audit ini.

## Ringkasan keputusan

Misi Nusantara adalah aplikasi belajar yang dapat dimainkan, bukan prototipe kosong. Produk sudah memiliki autentikasi, kurikulum kelas 4–9, bank soal, empat mode permainan, scoring server-side, XP, ekspedisi 24 pos, profil, dashboard, fitur privasi dasar, dan alur paket.

Produk belum layak dipromosikan secara luas ke sekolah. Consent wali belum terverifikasi oleh wali, operasi guru/sekolah belum lengkap, konten belum menjalani review ahli yang tercatat, dan integrasi PostgreSQL/RLS P0 belum diuji. Tidak ada suite browser E2E atau hasil aksesibilitas/performa yang memadai.

## 1. Arsitektur aktual

| Lapisan | Implementasi | Batas pemeriksaan |
|---|---|---|
| Web | Next.js 16.5.3 App Router, React 19, Tailwind CSS 4 | Pola diverifikasi terhadap dokumentasi Next terpasang saat implementasi. |
| Antarmuka | `src/app`, `src/components`; halaman misi memakai server/client component sesuai kebutuhan | Browser E2E dan aksesibilitas belum dibuktikan. |
| Server | Server Actions untuk auth, gameplay, profil, dashboard, dan paket; Supabase SSR client | Operasi sensitif wajib melakukan otorisasi server/database, bukan mengandalkan UI. |
| Domain | Modul `auth`, `curriculum`, `game`, `expedition`, `learning`, `activities`, `missions`, `privacy`, dan `profile` | Session repository membungkus operasi Supabase; beberapa definisi konten masih berada di source lokal. |
| Data | Migrasi Supabase/PostgreSQL di `supabase/migrations`, termasuk learning, game session, attempt, school, consent, privacy, paket, dan ekspedisi | Migration dan pgTAP ada di working tree; tidak diterapkan atau diuji pada DB remote dalam audit ini. |
| Quality | Vitest, ESLint, TypeScript, GitHub Actions | 43 file test dan 493 test lulus pada pemeriksaan lokal. `npm audit --omit=dev` melaporkan 0 temuan pada pemeriksaan sebelumnya. Tidak ada browser E2E. |
| Delivery | `npm run build` menghasilkan production build lokal | Tidak ada push, deploy, atau validasi deployment dalam audit ini. |

## 2. Fungsi yang sudah ada

- Login/registrasi/callback, profil, avatar, ekspor data, dan permintaan penghapusan akun.
- Organisasi, kelas, membership, role, dan join kelas menggunakan kode; belum ada rangkaian alat operasional guru yang lengkap di UI.
- Pilihan kelas 4–9, mapel sesuai jenjang, objectives, bank soal lokal/database, pembahasan, dan kunci yang dipisahkan dari bundle pemain.
- Misi Kilat, Latihan Acak, Ujian Akademi, serta Arena Duel dengan scoring server-side.
- Ekspedisi 24 pos dalam enam bab; akun membaca/menyimpan progres lewat database dan tamu memakai penyimpanan perangkat.
- Kompetensi/evidence dan ringkasan dashboard siswa tersedia sebagai fondasi lokal; XP, koin, dan streak tidak menjadi input mastery.
- Activity registry menandai sesi soal sebagai satu-satunya aktivitas aktif. Mission definitions dan pilot ekspedisi menambahkan objective, tahap, outcome, criteria, completion, dan reward terpisah.
- Paket gratis/berbayar dan pesanan transfer manual dengan pemeriksaan admin.
- Refleksi kebiasaan opsional seusai misi ekspedisi; state tidak disimpan, dikirim, atau dihitung sebagai capaian karakter.

## 3. Data, keamanan, dan migrasi

Skema yang ada mencakup identitas sekolah (`organizations`, `classes`, memberships), kurikulum (`subjects`, `topics`, `learning_objectives`, `questions`, `question_keys`), permainan (`game_sessions`, `attempts`, XP/profil pemain), progres ekspedisi, consent/privasi, serta paket.

Migration P0 authenticated session RPC mengikat sesi ke manifest yang dibuat database dan memakai `auth.uid()`. Migration pgTAP menguji skenario integritas dan isolasi. Namun tidak ada runtime PostgreSQL/Supabase lokal yang tersedia pada pemeriksaan sebelumnya, sehingga test integration belum berjalan dan P0 belum boleh berstatus PASS.

Tabel/kontrak lama seperti `player_stats` dan `mission_attempts` masih perlu rekonsiliasi pemakaian, ekspor data, dan RLS sebelum penghapusan. Tidak ada migration remote yang dijalankan.

## 4. Pendidikan dan asesmen

- Kurikulum aktif mendukung kelas 4–9; SD/MI dan SMP/MTs telah dipisahkan sebagai pathway di definisi misi.
- Objective description lokal dan `learning_objectives` database masih dua representasi yang perlu tata kelola sinkron.
- Bentuk soal yang benar-benar berjalan terutama pilihan ganda, benar/salah, dan jawaban singkat. Drag/drop, sequencing, simulasi, dan karya belum tersedia sebagai runtime.
- Evaluator kompetensi memakai evidence unik dari sesi selesai dan memisahkan mastery dari reward permainan. Ambang tetap pilot dan butuh validasi pendidik; `ADVANCED` tidak memiliki bukti penerapan tingkat lebih tinggi yang tervalidasi.
- Dashboard menunjukkan data evidence/kompetensi sesuai hasil query; isolasi personal/staf sudah ditangani di source/remediation, tetapi butuh bukti integration RLS.

## 5. Misi dan ekspedisi

`src/lib/game/flow.ts`, `session.ts`, `question-pool.server.ts`, dan `scoring.ts` mempertahankan empat mode saat ini. Activity registry memetakan semuanya ke `question_session`.

`src/lib/missions/definition.ts` memberikan kontrak misi. `src/lib/missions/expedition.ts` membuat definisi pilot untuk 24 pos × kelas 4–9. Alur pos menampilkan fokus, outcome, dan tahap Temukan/Jelajahi/Refleksikan; refleksi tidak disimpan atau dinilai. RPC start/completion yang ada menegakkan urutan pos dan kelengkapan sesi. Namun MissionDefinition belum menjadi sumber tunggal aturan peta/progres, variasi scaffolding pada pos selain Sabang masih tipis, dan pos lain masih memerlukan provenance. Lima butir Sabang kini memiliki prompt progresif dan rujukan pada 30 variasi jenjang.

Aktivitas scavenger hunt, investigasi, puzzle pola, simulasi, dan proyek kreatif tetap planned; jangan tampilkan sebagai fitur aktif.

## 6. Konten dan quality assurance

Quality gate lintas-bank mengecek kelas, mapel/objective, pembahasan, hint, answer key, opsi, dan prompt duplikat. Kontrak editorial dapat merekam status `pending_review`, `needs_revision`, `approved`, sumber, reviewer, serta tanggal; attestation status selesai yang tidak lengkap dilaporkan.

Bank aktif belum memiliki sumber/reviewer yang tercatat, sehingga seluruhnya tetap pending. Tes struktural, hitung ulang matematika, dan tes kunci tidak membuktikan seluruh fakta, budaya, kesehatan, atau penalaran telah benar. Review manusia per mapel/kelas tetap dibutuhkan.

## 7. Aksesibilitas dan rilis

Quality gates lokal terbaru: `npm test` 43 file/493 test, lint lulus, `npx tsc --noEmit` lulus, dan build lulus dengan peringatan worker Turbopack/Node. `npm audit --omit=dev` pada pemeriksaan sebelumnya melaporkan 0 temuan. Ini bukan tes E2E, DB/RLS, penetrasi, screen reader, viewport, koneksi lambat, atau performa kelas.

Header CSP telah dicek melalui production server lokal: respons halaman awal HTTP 200 memuat CSP, origin Supabase terkonfigurasi ada di `connect-src`, dan tidak ada wildcard connection source. Ini memvalidasi header yang dikirim, bukan perilaku upload di browser atau bukti keamanan penetrasi.

Consent yang dicatat melalui sesi akun anak tidak membuktikan wali mengendalikan email atau memberikan persetujuan. Migration lokal baru mengubah bucket avatar menjadi private dengan signed URL owner-scoped; penerapan dan RLS integrasinya belum diverifikasi. UI guru/sekolah belum menyediakan alur lengkap membuat kelas, mengelola membership, dan membaca laporan. Kebijakan publik, retensi, support, incident response, serta backup/recovery belum disetujui sebagai operasi.

Lihat [audit kesiapan rilis](release-readiness-audit.md) untuk gate dan bukti yang masih dibutuhkan. Keputusan saat ini NO-GO untuk promosi luas.

## 8. KEEP / EXTEND / REFACTOR / DEPRECATE

| Keputusan | Area | Tindakan |
|---|---|---|
| KEEP | Auth server, RLS/RPC, kunci terpisah, attempts, kurikulum 4–9, empat mode, itinerary dan visual | Pertahankan kontrak yang sedang dipakai dan tes regresinya. |
| EXTEND | Objectives, evidence/mastery, mission definitions, quality review, ekspedisi | Lanjutkan definisi yang modular; sambungkan hasil review dan progres hanya setelah kontrol yang sesuai tersedia. |
| REFACTOR | Deskripsi objective lokal vs database, pemetaan misi vs sequence/progress RPC, administrasi guru, editorial source | Satukan melalui migrasi kompatibel dan tes role, tanpa mempercayai klien. |
| DEPRECATE (nanti) | `player_stats`, `mission_attempts` bila terbukti usang | Rekonsiliasi produksi, ekspor, pemanggil, dan RLS sebelum fase penghapusan. |

## 9. Urutan lanjutan

1. Jalankan integrasi P0 pada PostgreSQL/Supabase lokal bersih dan perbaiki hasilnya; jangan memakai database produksi sebagai fixture.
2. Dapatkan review pendidik dan provenance yang nyata untuk konten prioritas; pertahankan status pending sampai itu terjadi.
3. Validasi ambang kompetensi serta claim `ADVANCED` bersama pendidik.
4. Tuntaskan alur consent wali terverifikasi, privacy/legal review, dan proses penghapusan/retensi.
5. Lengkapi produk kerja guru/sekolah dan otorisasi RLS dengan tes integrasi.
6. Tambah browser E2E dan pemeriksaan aksesibilitas/responsif/performa sebelum rilis luas.
7. Tunda habit tracking dan AI sampai fondasi konten, consent, dan safety siap.

## 10. Status perubahan lokal terbaru

Pilot ekspedisi menggunakan `sessionCompleted` eksplisit sehingga sesi parsial tidak memajukan rute. Review editorial memiliki kontrak terketik, dan tes sumber memeriksa urutan pos di RPC. Tidak ada migration atau deployment remote dari audit ini. Hasil tes unit sumber tidak menggantikan bukti integrasi database atau review pendidik.
