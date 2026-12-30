# Quality Gate dan Review Konten (Lintas Fase)

**Status:** pemeriksaan otomatis dan kontrak editorial tersedia. Lima butir pos Sabang kini memiliki prompt progresif untuk kelas 4–9. Rujukan faktual tercatat pada 30 variasi tersebut; pengecoh tiga butir diperbaiki, ID kunci dipertahankan, dan dua migration lokal menyinkronkan prompt serta opsi database.

## Quality gate otomatis

`src/lib/game/bank/quality-audit.ts` memeriksa kelas, mapel/objective, penjelasan, petunjuk, kunci, pilihan, dan prompt duplikat lintas bank. Pemeriksaan ini bersifat struktural dan tidak membuktikan kebenaran fakta atau kualitas pedagogis.

## Kontrak review editorial

`BankQuestion.editorialReview` kini menyediakan status `pending_review`, `needs_revision`, atau `approved`, serta kolom sumber, reviewer, tanggal, dan catatan. Metadata kosong tetap berarti belum ditinjau; tidak ada reviewer atau sumber yang diisi otomatis.

`auditEditorialReviews()` menolak status review selesai tanpa referensi sumber, identitas reviewer, dan tanggal valid. `getContentReviewCoverage()` melaporkan jumlah approved, needs revision, pending, provenance, serta attestation yang tidak lengkap. Audit tersebut memeriksa kelengkapan catatan, bukan kredibilitas reviewer atau kebenaran sumber.

Hasil saat ini: 30 dari seluruh soal aktif memiliki URL sumber yang dicatat; soal di pos lain masih tanpa provenance. Rujukan Sabang berasal dari portal resmi Indonesia Travel: halaman [Pelabuhan Sabang](https://www.indonesia.travel/id/id/cruise/ports/sabang-aceh) untuk provinsi dan Pulau Weh, halaman [Monumen Kilometer Nol](https://www.indonesia.travel/sg/en/cruise/ports/sabang-aceh) untuk penanda titik paling barat, halaman [Pulau Weh](https://www.indonesia.travel/sa/en/destination/sumatra/aceh/weh-island) untuk posisi dekat Selat Malaka, dan halaman [Pulau Rubiah](https://www.indonesia.travel/gb/en/destination/sumatra/aceh/pulau-rubiah) untuk aktivitas bawah laut/terumbu karang. Telaah pedagogis Sabang dan keputusan per jenjang tercatat di `phase-4-sabang-pedagogical-review.md`. Status editorial terstruktur tetap tidak mengarang reviewer atau tanggal attestasi.

## Gate lanjutan sebelum rilis sekolah

1. Tetapkan reviewer nyata per mapel dan format rujukan yang dapat diverifikasi.
2. Tinjau sampel per mapel/kelas: fakta, penalaran, bahasa, usia, bias, penjelasan, kunci, dan sensitivitas budaya.
3. Catat keputusan dan sumber dari pihak yang benar-benar melakukan review; item yang revisi harus tetap terblokir dari status approved.
4. Simpan dan otorisasi status publikasi melalui skema/RLS setelah desain database dan tes integrasi disetujui.
5. Pertahankan quality gate otomatis sebagai lapisan struktur, bukan sertifikasi pedagogis.

## Hasil verifikasi lokal

Tes quality audit mencakup seluruh bank aktif, fixture soal rusak, cakupan provenance parsial (30 butir Sabang), review yang belum dicatat, status approved tanpa attestation, dan contoh attestation lengkap. Tes PostgreSQL/RLS belum dapat dijalankan karena runtime integrasi lokal belum tersedia.
