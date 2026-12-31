# Roadmap Implementasi Misi Nusantara v2

Roadmap ini mengikuti nomor fase pada master directive. Quality, safety, dan provenance berlaku lintas fase. Setiap perubahan harus mempertahankan kontrak aplikasi berjalan dan memenuhi tes regresi.

## Fase 0 — Audit repositori

**Status:** snapshot diperbarui dalam `product-foundation-audit.md`.

Memetakan aplikasi, domain, migrations, data, tests, dan risiko rilis. Tidak mengklaim akses atau hasil pemeriksaan database produksi.

## Fase 1 — Spesifikasi produk

**Status:** spesifikasi lokal tersedia dalam `product-vision-v2.md`, `educational-framework-v2.md`, dan `technical-architecture-v2.md`.

Dokumen menetapkan identitas education-first adventure, jalur SD/MI dan SMP/MTs, siklus belajar, evidence/mastery, activity registry, privasi, serta batas AI dan kebiasaan.

## Fase 2 — Inti pendidikan

**Status:** fondasi kode lokal tersedia; validitas pedagogis dan P0 integrasi masih pending.

- Evaluator kompetensi memakai evidence jawaban unik dari sesi selesai, dengan state dan ambang terpisah dari XP/coins/streak.
- Personal dan teacher/student competency views dipisahkan di source/query.
- P0 manifest dan authenticated session RPC dibuat lewat migration lokal serta test pgTAP.
- Unit tests lulus, tetapi pgTAP belum dijalankan pada PostgreSQL/Supabase lokal atau staging. Jangan klaim PASS.
- Ambang mastery perlu validasi pendidik; `ADVANCED` belum punya evidence transfer/penerapan tingkat tinggi yang tervalidasi.

## Fase 3 — Mission experience

**Status:** fondasi dan pilot ekspedisi lokal tersedia; aktivitas di luar question session belum aktif.

- Activity registry memetakan empat mode lama ke `question_session` dan menolak mode yang belum tersedia.
- Mission definitions divalidasi dan pilot mencakup 24 pos × kelas 4–9.
- Setup menampilkan tujuan dan tahap ringkas Temukan/Jelajahi/Refleksikan. Sesi parsial tidak memajukan pos; sesi penuh memakai flow completion yang ada.
- Scaffolding cara berpikir untuk seluruh 24 pos kini meningkat per kelas 4–9 dan tampil sebelum bermain serta pada refleksi opsional. MissionDefinition belum menjadi sumber aturan tunggal untuk peta/progres. Review konten pos di luar Sabang dan Banda Aceh belum tercatat.
- Scavenger hunt, investigasi, logic/pattern puzzle, simulasi, proyek, dan bentuk asesmen lain tetap planned.

## Fase 4 — Character and habit integration

**Status:** refleksi kebiasaan opsional tersedia sebagai interaksi lokal terbatas.

Setelah misi ekspedisi penuh, anak dapat membuka tujuh ide kebiasaan. Pilihan hanya hidup di memori halaman, tidak dikirim atau disimpan, dan tidak menghasilkan skor, streak, XP, ranking, atau hadiah. Bagian ini mendukung perjalanan belajar dan tidak menggantikan misi utama. Konten serta bahasa tetap perlu review usia/pendidik.

## Fase 5 — AI learning support

**Status:** runtime belum dimulai; rancangan provider-neutral disiapkan dalam `ai-learning-support-architecture.md`. Master directive mensyaratkan fondasi konten/asesmen dan child safety siap terlebih dahulu.

Sebelum implementasi, tetapkan provider/runtime dan kebijakan prompt anak; bangun retrieval dari konten yang benar-benar disetujui; jaga secret di server; cegah pengungkapan kunci; sediakan batas output; dan pisahkan explain/guide/remediate/recommend/reflect dari formal assessment. AI tidak menjadi penilai mastery dan tidak boleh menerbitkan konten tanpa review manusia.

## Fase 6 — Quality and release readiness

**Status:** quality gates lokal lulus; promosi luas NO-GO.

- `npm test`: 43 file/493 test lulus; lint, typecheck, dan build lulus. Build masih mengeluarkan warning worker Turbopack/Node.
- Quality gate bank dan kontrak metadata editorial tersedia; sumber/reviewer manusia belum tercatat.
- Consent wali belum diverifikasi langsung oleh wali; UI operasi guru/sekolah belum lengkap.
- Tes PostgreSQL/RLS, E2E browser, aksesibilitas, performa, operasi/incident readiness, serta privacy/legal review belum lengkap.
- Audit rinci ada di `release-readiness-audit.md`; tes unit tidak menggantikan tes integrasi atau review manusia.

## Gerbang lintas fase

1. Tes unit/domain, lint, typecheck, dan production build lulus; failure dicatat.
2. Query dan mutation yang menyangkut data anak/divisi diuji memakai role database yang relevan.
3. Konten hanya diberi status approved setelah sumber dan review nyata direkam.
4. Habit tetap opsional, tanpa hukuman, ranking moral, atau pemantauan berlebihan.
5. Perubahan remote/deploy dilakukan hanya setelah review dan persetujuan eksplisit.
