# Audit Kesiapan Rilis Misi Nusantara

Tanggal pemeriksaan: 31 Desember 2026. Pemeriksaan ini mencakup working tree, tes lokal, konfigurasi, migrasi yang ada di repo, dan dokumentasi. Tidak ada query ke database produksi atau tes integrasi PostgreSQL pada pemeriksaan ini.

## Keputusan

**NO-GO untuk promosi luas ke sekolah.** Produk dapat dipertimbangkan untuk pilot terbatas hanya setelah prosedur wali/sekolah disetujui dan dilaksanakan di luar aplikasi, data peserta dibatasi, serta ada dukungan dan penghapusan yang jelas. Status pilot ini bukan pernyataan bahwa produk telah memperoleh persetujuan wali yang terverifikasi atau telaah hukum.

## Hasil pemeriksaan teknis

| Area | Bukti saat ini | Status |
|---|---|---|
| Kode dan build | `npm test`: 43 file/491 tes lulus; lint, typecheck, dan production build lulus. Build mengeluarkan peringatan konfigurasi worker Turbopack/Node. | PASS untuk pemeriksaan lokal ini |
| Dependency produksi | `npm audit --omit=dev` | 0 kerentanan dilaporkan oleh npm pada pemeriksaan ini; bukan audit aplikasi atau RLS. |
| CSP dan header browser | `next.config.ts`, pure policy tests, unggah avatar browser memakai Supabase Storage | Local production server merespons HTTP 200 dengan CSP; origin Supabase terkonfigurasi diizinkan dan wildcard connect tidak ada. `script-src` masih memakai `unsafe-inline`; hardening lebih lanjut memerlukan nonce/dynamic rendering dan review regresi. |
| Privasi avatar | Migration `20261231100000_private_profile_avatars.sql`, resolver signed URL, owner-only storage policy | Working tree mengubah bucket ke private dan menghapus public-read. Belum dijalankan di database remote; database yang belum menerima migration masih public. Perlu integration test sebelum menyatakan privasi avatar tertutup. |
| Integritas sesi P0 | Migration authenticated session RPC dan pgTAP tests tersedia. Tes kontrak sumber memeriksa manifest, grading, attempt, completion, dan urutan ekspedisi. | PARTIAL; PostgreSQL/RLS belum dijalankan |
| Kompetensi | Evaluator berbasis evidence sesi selesai dan pemisahan XP/mastery tersedia; laporan review menyebut batas pedagogis. | PARTIAL; ambang perlu validasi pendidik dan query perlu tes DB |
| Konten | Quality gate lintas bank memeriksa struktur, opsi, kunci, objective, hint, pembahasan, dan duplikasi. | PARTIAL; semua soal belum diverifikasi secara faktual oleh reviewer |
| Provenance dan review | Tipe mencatat status review, sumber, reviewer, tanggal, serta mendeteksi attestation tidak lengkap. Bank aktif belum punya catatan sumber/reviewer dan tetap pending. | BLOCKED pada review manusia |
| Persetujuan wali | `grant_guardian_consent` dipanggil dari sesi pemilik akun anak dengan email wali yang diisikan. Ini mencatat klaim, tetapi tidak membuktikan wali mengendalikan email atau menyetujui. | BLOCKER |
| Peran sekolah | Skema dan RLS mengenal organisasi, guru, kelas, dan siswa. UI yang ditemukan hanya mendukung siswa bergabung dengan kode; belum ada alur produk guru untuk membuat kelas, mengelola daftar, dan membaca laporan kelas. | BLOCKER untuk operasi sekolah mandiri |
| Aksesibilitas dan browser E2E | Belum ditemukan suite Playwright/Cypress atau tes otomatis aksesibilitas. Tes unit tidak memverifikasi alur keyboard, screen reader, zoom, atau browser nyata. | BELUM DIVERIFIKASI |
| Responsif dan performa | Tidak ada hasil pengukuran viewport/performa browser yang dapat dipakai sebagai bukti rilis. | BELUM DIVERIFIKASI |
| Operasi | CI GitHub Actions tersedia. Runbook insiden, retensi, dukungan, backup/pemulihan, dan perjanjian data sekolah belum diverifikasi sebagai proses yang disetujui. | BELUM SIAP |

## Risiko dan pekerjaan yang memblokir rilis luas

### Perlindungan data anak dan consent

Kode saat ini mencatat email yang diberikan melalui sesi anak, bukan bukti persetujuan dari wali. Jangan menyebutnya consent terverifikasi. UU PDP Pasal 25 mensyaratkan persetujuan orang tua dan/atau wali untuk pemrosesan data pribadi anak; PP 17/2025 berstatus berlaku dan Permenkomdigi 9/2026 memuat aturan pelaksanaannya. Penilaian terhadap kewajiban spesifik produk harus dilakukan oleh penasihat hukum/privacy officer yang memahami alur dan pemrosesan data Misi Nusantara. [UU 27/2022, Pasal 25](https://peraturan.bpk.go.id/Download/224884/UU_Nomor_27_Tahun_2022.pdf#page=13), [PP 17/2025](https://jdih.komdigi.go.id/produk_hukum/view/id/965/t/peraturan%2Bpemerintah%2Bnomor%2B17%2Btahun%2B2025), [Permenkomdigi 9/2026](https://jdih.komdigi.go.id/produk_hukum/view/id/1007/t/peraturan-menteri-komunikasi-dan-digital-nomor-9-tahun-2026).

Syarat tutup: wali sendiri menyelesaikan mekanisme persetujuan yang dapat diverifikasi; pencabutan menghentikan pemrosesan sesuai kebijakan yang disetujui; pemberitahuan privasi mudah dipahami anak dan wali; serta retensi dan penghapusan diuji.

### Keamanan database dan operasi sekolah

Source-contract tests bukan tes RLS. Migration P0 dan pgTAP harus diterapkan pada database lokal/staging yang bersih dengan role anon, authenticated, student, dan teacher; pastikan bukti isolasi lintas pengguna dan izin guru. Jangan memakai database produksi sebagai fixture. Sediakan alur guru/sekolah yang memiliki otorisasi server-side dan proses keluar/hapus siswa sebelum menerima data sekolah.

### Konten pendidikan

Status review otomatis tidak menilai benar-salahnya klaim. Setiap sumber, reviewer, dan tanggal harus berasal dari pekerjaan nyata. Prioritaskan fakta kesehatan, sejarah, geografi, budaya, kunci jawaban, dan pembahasan; libatkan pendidik/mapel dan reviewer lokal sesuai topik.

### Aksesibilitas, perangkat, dan performa

Tambahkan browser E2E untuk autentikasi, pilih jenjang, mulai/selesai sesi, progres, unggah avatar, ekspor, dan hapus akun. Verifikasi navigasi keyboard, fokus terlihat, label screen reader, kontras, zoom 200%, ponsel, loading/error, dan koneksi lambat. Catat metrik performa pada perangkat target sekolah.

### Kebijakan dan kesiapan operasional

Pastikan kebijakan privasi/syarat, kontak dukungan, jadwal retensi, tanggung jawab sekolah/penyelenggara, proses permintaan subjek data, respons insiden, serta backup/pemulihan disetujui dan dapat dijalankan.

## Batas pekerjaan lokal terbaru

- Pilot ekspedisi menampilkan tujuan dan tahap ringkas untuk kelas 4–9. Urutan pos dijaga RPC; refleksi tidak disimpan atau dinilai.
- Metadata editorial tersedia sebagai kontrak kode, tetapi tidak ada sumber atau reviewer yang diisikan otomatis.
- AI dan pelacakan kebiasaan tidak diaktifkan: review konten, fondasi perlindungan anak, dan dependency operasional belum lengkap.
- P0 database masih pending. Tidak ada klaim integrasi Supabase/RLS berhasil.

## Kriteria keputusan

- **Pilot terbatas:** perlu persetujuan tertulis dan prosedur yang benar-benar dilaksanakan pihak sekolah/wali, akun serta data minimum, dukungan, dan mekanisme penghapusan yang siap.
- **Promosi luas:** tetap **NO-GO** sampai consent dan penilaian privacy/legal selesai, kontrol database/RLS teruji, konten prioritas ditinjau, operasi sekolah dan runbook tersedia, serta browser/accessibility/performance tests memberikan bukti.
