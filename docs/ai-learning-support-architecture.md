# Arsitektur Asisten Belajar AI — Persiapan, Belum Aktif

## Status

Dokumen ini menyiapkan batas arsitektur untuk Phase 5 master directive. Belum ada provider, credential, model call, route, prompt anak, atau UI AI diaktifkan. Hanya 30 variasi soal Sabang yang kini memiliki rujukan faktual tercatat; semuanya masih menunggu review manusia, sementara seluruh konten lain juga belum punya provenance lengkap. Karena itu belum ada corpus retrieval yang telah disetujui.

## Kontrak layanan yang disarankan

```text
src/lib/assistant/
  contract.ts       input/output use-case yang terbatasi
  policy.server.ts  consent, rate limit, audience, safety gates
  retrieval.server.ts konten dengan status editorial approved saja
  provider.server.ts provider adapter; secret hanya di server
  service.server.ts orchestrasi dan filter jawaban
```

Capability harus dipisah sebagai use case terstruktur, bukan chat bebas:

- `explain`: jelaskan konsep yang telah disetujui pada jenjang siswa.
- `guide`: beri petunjuk bertahap, jangan langsung membocorkan kunci.
- `remediate`: arahkan ke materi/latihan dengan objective yang sama berdasarkan evidence resmi.
- `recommend`: rekomendasikan konten/misi yang sudah ditinjau.
- `reflect`: sediakan pertanyaan refleksi; jangan meminta jurnal sensitif atau menilai karakter.

Request membawa capability, kelas, objective/content reference, dan kebutuhan bantuan minimum. Jangan mengirim nama, email, tanggal lahir, jawaban kunci, seluruh profil, atau teks bebas anak yang tidak dibutuhkan. Provider tidak menerima kunci jawaban maupun rubrik rahasia. Jawaban AI tidak menulis attempt, XP, evidence, competency state, atau status konten.

## Safety dan data flow

1. Route server mengautentikasi akun dan memeriksa consent yang benar-benar terverifikasi sesuai kebijakan yang disetujui.
2. Policy gate membatasi rate, panjang input/output, capability, grade, serta menolak request bila provider/safety dependencies tidak aktif.
3. Retrieval hanya memilih konten dengan `editorialReview.status = approved`, sumber/reviewer/tanggal valid, dan grade/objective cocok.
4. Provider adapter menerima konteks minimum yang sudah disanitasi. Secret provider hanya berasal dari environment server.
5. Output diperiksa untuk keselamatan anak, kebocoran kunci, klaim di luar sumber, dan batas panjang; jika gagal, tampilkan fallback non-AI.
6. Log hanya mencatat metrik operasional minimum, tanpa prompt, jawaban siswa, credential, atau profil anak.

Konten yang dibuat AI tidak boleh masuk katalog atau bank sampai reviewer manusia menilai dan menyetujuinya. AI tidak menjadi sumber kebenaran atau penilai mastery.

## Gate aktivasi

Jangan aktifkan runtime sampai seluruh hal ini ada:

1. Ada corpus materi/objective dengan provenance dan review ahli yang nyata; coverage bukan nol untuk konten pilot.
2. Ambang evidence/assessment dan mapping objective ditinjau pendidik.
3. Guardian-consent flow memiliki verifikasi pihak wali yang diuji; privacy/legal review menilai provider dan transfer data.
4. Provider, DPA/retensi, moderation/safety approach, rate limits, budget, monitoring, kill switch, dan incident runbook disetujui.
5. Test negatif memastikan tidak ada answer key, prompt injection tidak memperluas retrieval, user tidak dapat membaca data siswa lain, dan AI gagal tertutup tanpa menulis evidence/mastery.
6. E2E/a11y/abuse testing dilakukan pada sandbox sebelum paparan kepada siswa.

## Keputusan saat ini

Phase 5 tetap **BLOCKED** pada content review/provenance, consent, provider, dan safety operations. Menambahkan tombol atau panggilan model sekarang akan berisiko menghasilkan penjelasan tanpa sumber yang dapat dipercaya. Arsitektur ini adalah persiapan, bukan fitur yang tersedia bagi siswa.
