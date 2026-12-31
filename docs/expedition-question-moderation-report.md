# Moderasi Bank Soal Ekspedisi Sabang–Merauke

Tanggal: 31 Desember 2026

## Cakupan

Audit mencakup seluruh 24 pos dalam `EXPEDITION_STOPS` dan semua soal yang dibentuk untuk kelas 4–9:

- 24 pos × 6 kelas × 5 soal = **720 varian soal aktif**.
- Sabang: 30 butir unik, masing-masing disusun ulang sesuai kelas.
- Banda Aceh: 30 butir unik, masing-masing disusun ulang sesuai kelas.
- 22 pos lainnya: masing-masing memiliki 5 butir inti yang dipakai untuk enam kelas.
- Total: **170 butir unik** dan 720 record kelas.

Jadi, penyebutan 30 soal Sabang dan 30 soal Banda Aceh sebelumnya tidak menggambarkan cakupan bank ekspedisi. Audit ini mencakup seluruh pos, termasuk 22 pos lain.

## Pemeriksaan

Setiap butir unik diperiksa terhadap:

1. ketepatan hubungan tempat, provinsi, bentang alam, sejarah, dan budaya;
2. kecocokan kunci dengan empat opsi yang ditampilkan;
3. apakah pengecoh berbeda dari kunci dan tetap masuk akal dalam konteks soal;
4. apakah penjelasan mendukung kunci serta tidak menyatakan fakta yang berlawanan;
5. rumusan yang berisiko menggeneralisasi kelompok budaya atau menyamakan wilayah administratif;
6. ketersediaan rujukan editorial.

Kunci tersimpan terpisah dari soal dan dipasangkan menurut `questionId`. Perubahan teks opsi tidak mengubah ID opsi. Seluruh 720 varian tetap mempertahankan lima soal per pos dan kelas.

## Koreksi yang diterapkan

| Pos | Temuan | Koreksi |
|---|---|---|
| Palembang | Bahan pempek dinyatakan sebagai ikan dan sagu. Rujukan kuliner yang diperiksa menyebut ikan giling dan tepung tapioka. | Jawaban dan penjelasan diganti menjadi ikan dan tepung tapioka. |
| Yogyakarta | “Perbatasan Yogyakarta” dapat terbaca sebagai perbatasan Kota Yogyakarta. | Prompt dan penjelasan menyebut Daerah Istimewa Yogyakarta, Kabupaten Sleman, dan Kabupaten Klaten secara jelas. |
| Banjarmasin | Soal menyebut Banjarmasin sebagai ibu kota Kalimantan Selatan. Ini sudah tidak berlaku sejak UU No. 8 Tahun 2022; ibu kotanya Banjarbaru. | Prompt kini menanyakan provinsi tempat Banjarmasin berada. Penjelasan menyatakan bahwa ibu kota provinsinya adalah Banjarbaru. Kunci “Kalimantan Selatan” tetap benar. |
| Mataram | Frasa “masyarakat asli” dan “kelompok utama” mengabaikan keberagaman penduduk Lombok. | Rumusan menjadi “salah satu kelompok masyarakat dengan tradisi kuat”; penjelasan menyebut keberagaman masyarakat Lombok. |
| Kupang | Rumusan seolah menyamakan semua tenun NTT dengan satu teknik dan jawaban lama tidak menyebut proses ikat. | Prompt kini secara khusus menanyakan teknik tenun ikat; jawaban dan penjelasan menjabarkan pengikatan serta pewarnaan benang sebelum ditenun. |

Lima koreksi prompt tersebut diterapkan pada semua kelas 4–9. Migration memperbarui tepat **30 record soal** dan mengubah teks opsi pempek pada enam record tanpa mengganti ID opsi atau kunci.

## Status per pos

| Bab | Pos | Cakupan | Status |
|---|---|---:|---|
| Sumatra | Sabang | 30 unik / 180 varian | Dimoderasi; sumber per butir |
| Sumatra | Banda Aceh | 30 unik / 180 varian | Dimoderasi; sumber per butir |
| Sumatra | Medan | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Sumatra | Palembang | 5 unik / 30 varian | Dimoderasi; koreksi bahan pempek |
| Jawa & Bali | Jakarta | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Jawa & Bali | Bandung | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Jawa & Bali | Yogyakarta | 5 unik / 30 varian | Dimoderasi; koreksi wilayah Prambanan |
| Jawa & Bali | Denpasar | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Kalimantan | Pontianak | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Kalimantan | Palangka Raya | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Kalimantan | Banjarmasin | 5 unik / 30 varian | Dimoderasi; koreksi status ibu kota |
| Kalimantan | Samarinda | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Sulawesi | Makassar | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Sulawesi | Palu | 5 unik / 30 varian | Dimoderasi; rujukan BMKG untuk sesar/kesiapsiagaan |
| Sulawesi | Gorontalo | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Sulawesi | Manado | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Nusa Tenggara | Mataram | 5 unik / 30 varian | Dimoderasi; rumusan budaya diperhalus |
| Nusa Tenggara | Bima | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Nusa Tenggara | Labuan Bajo | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Nusa Tenggara | Kupang | 5 unik / 30 varian | Dimoderasi; rumusan tenun diperjelas |
| Maluku & Papua | Ambon | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Maluku & Papua | Ternate | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Maluku & Papua | Jayapura | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |
| Maluku & Papua | Merauke | 5 unik / 30 varian | Dimoderasi; rujukan ditautkan |

## Rujukan kunci

- [UU No. 8 Tahun 2022, JDIH BPK](https://peraturan.bpk.go.id/Details/202556/uu-no-8-tahun-2022) menetapkan Banjarbaru sebagai ibu kota Kalimantan Selatan.
- [Kuliner Palembang, Indonesia Travel](https://www.indonesia.travel/id/id/travel-ideas/gastronomy/makanan-khas-palembang) menjelaskan pempek dibuat dari ikan giling dan tepung tapioka.
- [Profil Yogyakarta, Indonesia Travel](https://www.indonesia.travel/id/id/destination/java/yogyakarta/yogyakarta) menempatkan Prambanan di perbatasan Sleman, DIY, dan Klaten, Jawa Tengah.
- [Profil Lombok, Indonesia Travel](https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/west-nusa-tenggara/lombok) membahas tradisi masyarakat Sasak dan ragam budaya Lombok.
- [Kupang di Pulau Timor, Indonesia Travel](https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/east-nusa-tenggara/kupang-on-timor) menjadi rujukan konteks tenun ikat Kupang.
- [UNESCO: Pinisi, seni pembuatan perahu di Sulawesi Selatan](https://ich.unesco.org/en/RL/pinisi-art-of-boatbuilding-in-south-sulawesi-01483).
- [UNESCO: Tari Saman](https://ich.unesco.org/en/lists?USL=00509).
- [BMKG: Gempa Donggala 2018 terkait aktivitas Sesar Palu-Koro](https://www.bmkg.go.id/gempabumi/ulasan-guncangan-tanah/ulasan-guncangan-tanah-akibat-gempabumi-utara-donggala-sulteng-28-september-2018).
- [Indonesia Travel: Profil Banjarmasin dan ekosistem sungainya](https://www.indonesia.travel/id/id/destination/kalimantan/south-kalimantan/banjarmasin). Halaman ini masih memuat status ibu kota yang kedaluwarsa; status administratif diperiksa terhadap undang-undang, bukan disalin dari laman tersebut.

Rujukan per soal lainnya dicatat di metadata `editorialReview.sourceReference` pada bank aplikasi. Semua record otomatis diberi status `pending_review`; status ini tidak menyatakan ada reviewer lain atau pengesahan palsu.

## Catatan mutu pembelajaran

Sabang dan Banda Aceh memiliki susunan prompt yang berubah menurut kelas. Pada 22 pos lain, lima prompt inti yang sama digunakan untuk kelas 4–9; hanya ID kelas, tujuan pembelajaran, dan label tingkat yang berubah. Karena itu, bank telah dimoderasi untuk kebenaran isi, tetapi **belum menyediakan progresi kognitif per kelas yang setara dengan Sabang dan Banda Aceh**. Label tingkat soal 1–5 tidak dengan sendirinya membuktikan tingkat berpikir yang lebih tinggi. Peningkatan bertahap per kelas perlu dikerjakan sebagai pekerjaan konten tersendiri.

Sebagian butir berisi praktik keselamatan atau pelestarian yang bersifat rekomendasi pendidikan, bukan satu-satunya tindakan yang mungkin benar. Butir seperti itu ditulis sebagai pilihan tindakan paling aman/bertanggung jawab dan tidak digunakan untuk mengklaim mastery tingkat lanjut.

## File perubahan

- `src/lib/game/bank/expedition.server.ts`: koreksi isi, tautan rujukan seluruh pos, dan validasi bahwa tiap butir umum memiliki sumber editorial.
- `supabase/migrations/20261231180000_expedition_bank_moderation_corrections.sql`: satu migration koreksi untuk 30 record soal aktif.

## Rilis dan database

- Commit kode moderasi: `9ffc48a`.
- Push ke `main`: berhasil.
- Deployment produksi Vercel: **Ready**, `https://misinusantara.vercel.app`.
- Migration `20261231180000_expedition_bank_moderation_corrections.sql`: berhasil diterapkan ke project Supabase produksi setelah deployment siap.
- Pemeriksaan daftar migration sesudahnya menunjukkan migration lokal dan remote sama.
