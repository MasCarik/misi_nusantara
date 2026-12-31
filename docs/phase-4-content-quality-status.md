# Quality Gate dan Review Konten (Lintas Fase)

**Status:** pemeriksaan otomatis dan kontrak editorial tersedia. Lima butir pos Sabang kini memiliki prompt progresif untuk kelas 4–9. Rujukan faktual tercatat pada 60 variasi Sabang dan Banda Aceh; migration lokal menyinkronkan prompt dan opsi database tanpa mengubah ID kunci.

## Quality gate otomatis

`src/lib/game/bank/quality-audit.ts` memeriksa kelas, mapel/objective, penjelasan, petunjuk, kunci, pilihan, dan prompt duplikat lintas bank. Pemeriksaan ini bersifat struktural dan tidak membuktikan kebenaran fakta atau kualitas pedagogis.

## Kontrak review editorial

`BankQuestion.editorialReview` menyediakan status `pending_review`, `editor_checked`, `needs_revision`, atau `approved`. `editor_checked` mencatat tanggal dan sumber pemeriksaan editor tanpa mengisi attestation reviewer manusia. `approved` dan `needs_revision` tetap memerlukan sumber, reviewer, dan tanggal review.

`auditEditorialReviews()` memastikan pemeriksaan editor punya sumber dan tanggal, dan menolak status review manusia selesai tanpa sumber, identitas reviewer, dan tanggal valid. `getContentReviewCoverage()` melaporkan jumlah editor checked, approved, needs revision, pending, provenance, serta attestation yang tidak lengkap. Audit tersebut memeriksa kelengkapan catatan, bukan kredibilitas reviewer atau kebenaran sumber.

Hasil saat ini: 780 dari 4.545 soal aktif memiliki URL sumber yang dicatat: 720 butir ekspedisi dan 60 butir IPA tambahan. Sebagian besar soal umum lain masih belum memiliki provenance. Telaah Sabang tercatat di `phase-4-sabang-pedagogical-review.md`, dan telaah Banda Aceh di `phase-4-banda-aceh-pedagogical-review.md`. Status editorial tidak mengarang reviewer manusia atau tanggal attestasinya.

## Gate lanjutan sebelum rilis sekolah

1. Tetapkan reviewer nyata per mapel dan format rujukan yang dapat diverifikasi.
2. Tinjau sampel per mapel/kelas: fakta, penalaran, bahasa, usia, bias, penjelasan, kunci, dan sensitivitas budaya.
3. Catat keputusan dan sumber dari pihak yang benar-benar melakukan review; item yang revisi harus tetap terblokir dari status approved.
4. Simpan dan otorisasi status publikasi melalui skema/RLS setelah desain database dan tes integrasi disetujui.
5. Pertahankan quality gate otomatis sebagai lapisan struktur, bukan sertifikasi pedagogis.

## Hasil verifikasi lokal

Tes quality audit mencakup seluruh bank aktif, fixture soal rusak, cakupan provenance parsial (60 butir Sabang dan Banda Aceh), review yang belum dicatat, status approved tanpa attestation, dan contoh attestation lengkap. Tes PostgreSQL/RLS belum dapat dijalankan karena runtime integrasi lokal belum tersedia.
