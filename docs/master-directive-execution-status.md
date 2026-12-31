# Master Directive — Status Eksekusi

Snapshot working tree: 31 Desember 2026. Nomor fase mengikuti master directive. Content QA dan keamanan berjalan lintas fase.

| Tahap | Status | Bukti / batas |
|---|---|---|
| 0 — audit repo | Snapshot diperbarui | `product-foundation-audit.md` menggambarkan source, migration, game/ekspedisi, pendidikan, tes, dan blocker rilis saat ini. DB produksi tidak disentuh. |
| 1 — spesifikasi | Selesai lokal | `product-vision-v2.md`, `educational-framework-v2.md`, `technical-architecture-v2.md`, dan `implementation-roadmap-v2.md`. |
| 2 — inti pendidikan | Fondasi lokal tersedia; P0 belum tervalidasi database | Evaluator evidence dan dashboard tersedia. Authenticated session RPC serta pgTAP dibuat, tetapi tes PostgreSQL/RLS belum dijalankan. Ambang mastery tetap pilot dan butuh validasi pendidik. |
| 3 — mission experience | Pilot ekspedisi terhubung lokal | Definisi 24 pos × kelas 4–9, scaffolding berpikir bertahap di seluruh pos, outcome/tahap ringkas, state selesai eksplisit, serta urutan pos yang dijaga RPC. Lima butir Sabang memiliki prompt soal berbeda tiap jenjang dan sumber tercatat; prompt refleksi tampil lokal dan tidak disimpan. MissionDefinition belum menjadi sumber aturan tunggal. |
| 4 — character dan habit | Refleksi opsional lokal, tanpa pencatatan | Tujuh ide kebiasaan ditampilkan sesudah misi ekspedisi penuh. Tidak ada skor, streak, reward, atau penyimpanan/server submission. Perlu review bahasa/usia sebelum adopsi luas; detail di `phase-4-character-habits-status.md`. |
| 5 — AI learning support | Rancangan disiapkan; runtime belum dimulai | `ai-learning-support-architecture.md` menetapkan retrieval approved-only, minimisasi data, safety gates, dan larangan menulis mastery. Rujukan faktual baru tersedia untuk 30 variasi soal Sabang; semuanya masih pending review dan konten lain belum lengkap provenance. Consent/provider/safety operations juga belum siap. |
| 6 — quality dan release readiness | NO-GO untuk promosi luas | Migration lokal mengubah avatar menjadi private dengan signed URL owner-scoped, tetapi penerapan DB belum diuji. Consent wali belum diverifikasi, operasi guru/sekolah belum lengkap, integrasi RLS/E2E/a11y/performa dan runbook belum mendapat bukti cukup. |

## Prinsip kerja

- Pertahankan aplikasi yang berjalan dan implementasikan perubahan lokal yang bisa direview.
- Jangan mengarang persetujuan wali, provenance/reviewer, akurasi konten, maupun hasil tes integrasi.
- Tes sumber/kontrak bukan bukti perilaku PostgreSQL/RLS.
- Jangan push, deploy, atau menerapkan migration remote tanpa persetujuan eksplisit.
- Tunda bagian yang membutuhkan review ahli, wali, privacy/legal, atau kredensial provider sampai bukti dan prosedurnya tersedia.

## Verifikasi kode terbaru

- `npm test`: 43 file, 493 tes lulus.
- `npm run lint`: lulus.
- `npx tsc --noEmit`: lulus.
- `npm run build`: lulus dengan peringatan konfigurasi worker Turbopack/Node.
- Supabase/PostgreSQL pgTAP: belum dijalankan.
