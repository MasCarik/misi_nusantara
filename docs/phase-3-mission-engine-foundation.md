# Phase 3 — Fondasi Mission Engine

**Status:** pilot ekspedisi terhubung ke alur siswa secara lokal; belum menjadi sistem misi penuh atau katalog tervalidasi pendidik.

## Yang diimplementasikan

- `src/lib/activities/registry.ts` mendefinisikan activity capability dengan status `available` atau `planned`. Hanya `question_session` yang aktif karena hanya itu yang benar-benar sudah punya runtime dan server-side scoring.
- Empat mode lama dipetakan ke adapter `question_session` tanpa mengubah mode ID, route, scoring, atau penyimpanan sesi.
- `startSessionAction` memeriksa registry sebelum meneruskan permintaan permainan. Mode yang tidak terdaftar ditolak di server.
- `src/lib/missions/definition.ts` memberikan kontrak mission dengan jenjang/jalur usia, domain, topik, objective, outcome, prasyarat, tahap, aktivitas, kriteria asesmen, completion condition, dan reward terpisah.
- Validator menolak objective/outcome kosong, aktivitas yang belum tersedia, adaptasi jenjang salah, kriteria rubrik tanpa reviewer, referensi tahap/completion yang putus, dan reward negatif.
- `src/lib/missions/expedition.ts` menyusun definisi untuk 24 pos pada kelas 4–9. Kelas 4–6 memakai jalur SD/MI dan IPAS; kelas 7–9 memakai jalur SMP/MTs dan IPS. Setiap definisi menghubungkan sesi lima soal server-scored dengan objective pos yang sudah ada.
- Setup pos menampilkan fokus, outcome, dan tiga tahap ringkas: Temukan, Jelajahi, Refleksikan. Cara berpikir dan prompt refleksi berubah per kelas 4–9 di seluruh 24 pos: dari mengenali fakta, membandingkan petunjuk, dan menghubungkan wilayah dengan kehidupan hingga menguji kesimpulan memakai bukti yang tersedia di soal. Prompt tampil sebelum bermain dan setelah sesi penuh; refleksi tidak dikumpulkan, disimpan, atau dinilai.
- Hasil sesi memakai `sessionCompleted` eksplisit. Hanya sesi penuh yang mengirim sinyal penyelesaian dan menawarkan pos berikutnya; sesi parsial meminta pemain mengulang pos.
- Tes memvalidasi semua kombinasi 24 pos × enam kelas dan hubungan prasyarat dalam definisi.

## Batas pilot

Definisi pilot dan tahap ringkas sudah terlihat di alur ekspedisi, dengan scaffolding cara berpikir yang berubah di tiap kelas. RPC start dan completion tetap menegakkan urutan pos melalui tabel progress, tetapi belum membaca MissionDefinition sebagai sumber aturan tunggal. Lima butir Sabang memiliki prompt soal progresif kelas 4–9 dengan sumber tercatat; pos lain belum memiliki provenance formal. Prompt refleksi tidak disimpan. Aktivitas scavenger hunt, investigasi, logic/pattern puzzle, simulasi, dan creative project tetap planned.

## Jalur belajar mata pelajaran

Pemilih mata pelajaran sekarang menyediakan pilihan eksplisit untuk soal campuran dan panduan fokus belajar untuk seluruh sepuluh mata pelajaran kurikulum. Panduan menyesuaikan bahasa dan tiga langkah berpikir untuk jalur SD/MI kelas 4–6 serta SMP/MTs kelas 7–9. Ini membantu siswa memahami arah belajarnya sebelum memilih mode sesi soal; panduan tersebut bukan klaim bahwa semua mapel telah memiliki aktivitas non-kuis atau asesmen transfer.

Empat mode yang berjalan adalah format sesi soal. Mereka belum otomatis memiliki objective tunggal atau outcome penerapan yang sah untuk semua kemungkinan soal. Karena itu registry memetakan runtime yang benar-benar ada, tetapi tidak membuat klaim pedagogis palsu bahwa setiap mode sudah merupakan misi lengkap.

## Pengujian dan batas validasi

- Tes unit memeriksa empat adapter aktif, aktivitas planned tidak dianggap tersedia, penolakan mode tak dikenal, rentang kelas 4–9, validasi objective/outcome, kecocokan pathway, batas rubrik reviewer, serta seluruh definisi pilot ekspedisi.
- Tes domain tidak menggantikan review pendidik/konten atau integration test database.
- Belum ada implementasi interaksi non-kuis dan belum ada klaim bahwa aktivitas selain sesi soal dapat dimainkan.

## Tahap lanjutan

1. Review pendidik dan sumber fakta untuk satu pos ekspedisi, termasuk kunci, pembahasan, objective, konteks budaya, dan kesesuaian kelas.
2. Buat scaffolding SD/MI dan SMP/MTs yang substantif dan sudah ditinjau, bukan hanya label pathway/guidance.
3. Jadikan prasyarat/progres mission definitions konsisten dengan state server dan peta ekspedisi.
4. Lengkapi tes integrasi RPC/RLS P0; tes unit lokal tidak membuktikan proteksi database.
5. Uji RLS, keyboard/screen reader, viewport kecil, dan koneksi lambat sebelum menyatakan siap digunakan luas.
