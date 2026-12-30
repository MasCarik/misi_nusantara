# Quality Gate dan Review Konten (Lintas Fase)

**Status:** pemeriksaan otomatis dan kontrak editorial tersedia. Lima butir pos Sabang kini memiliki prompt progresif untuk kelas 4–9. Rujukan faktual tercatat pada 60 variasi Sabang dan Banda Aceh; migration lokal menyinkronkan prompt dan opsi database tanpa mengubah ID kunci.

## Quality gate otomatis

`src/lib/game/bank/quality-audit.ts` memeriksa kelas, mapel/objective, penjelasan, petunjuk, kunci, pilihan, dan prompt duplikat lintas bank. Pemeriksaan ini bersifat struktural dan tidak membuktikan kebenaran fakta atau kualitas pedagogis.

## Kontrak review editorial

`BankQuestion.editorialReview` kini menyediakan status `pending_review`, `needs_revision`, atau `approved`, serta kolom sumber, reviewer, tanggal, dan catatan. Metadata kosong tetap berarti belum ditinjau; tidak ada reviewer atau sumber yang diisi otomatis.

`auditEditorialReviews()` menolak status review selesai tanpa referensi sumber, identitas reviewer, dan tanggal valid. `getContentReviewCoverage()` melaporkan jumlah approved, needs revision, pending, provenance, serta attestation yang tidak lengkap. Audit tersebut memeriksa kelengkapan catatan, bukan kredibilitas reviewer atau kebenaran sumber.

Hasil saat ini: 60 dari seluruh soal aktif memiliki URL sumber yang dicatat; soal di pos lain masih tanpa provenance. Telaah Sabang tercatat di `phase-4-sabang-pedagogical-review.md`, dan telaah Banda Aceh di `phase-4-banda-aceh-pedagogical-review.md`. Status editorial terstruktur tetap tidak mengarang reviewer atau tanggal attestasi.

## Gate lanjutan sebelum rilis sekolah

1. Tetapkan reviewer nyata per mapel dan format rujukan yang dapat diverifikasi.
2. Tinjau sampel per mapel/kelas: fakta, penalaran, bahasa, usia, bias, penjelasan, kunci, dan sensitivitas budaya.
3. Catat keputusan dan sumber dari pihak yang benar-benar melakukan review; item yang revisi harus tetap terblokir dari status approved.
4. Simpan dan otorisasi status publikasi melalui skema/RLS setelah desain database dan tes integrasi disetujui.
5. Pertahankan quality gate otomatis sebagai lapisan struktur, bukan sertifikasi pedagogis.

## Hasil verifikasi lokal

Tes quality audit mencakup seluruh bank aktif, fixture soal rusak, cakupan provenance parsial (60 butir Sabang dan Banda Aceh), review yang belum dicatat, status approved tanpa attestation, dan contoh attestation lengkap. Tes PostgreSQL/RLS belum dapat dijalankan karena runtime integrasi lokal belum tersedia.
