# Phase 4 — Refleksi Karakter dan Kebiasaan

**Status:** interaksi opsional lokal tersedia pada hasil misi ekspedisi yang selesai.

## Implementasi

- Tujuh ide kebiasaan ditampilkan dalam disclosure yang tertutup secara default dan hanya setelah misi ekspedisi lengkap.
- Siswa dapat memilih satu ide atau melewatinya. UI menyajikan pertanyaan refleksi singkat tanpa meminta jawaban teks.
- Pilihan berada di state komponen selama halaman terbuka. Tidak ada localStorage, database, analytics event, atau request server untuk pilihan tersebut.
- Tidak ada poin, XP, streak, ranking, reward, hukuman, atau klaim karakter berdasarkan pilihan.
- Tes memastikan tersedia tujuh ID unik dan model tidak mempunyai field score/reward/streak.

## Batas

Ini bukan habit tracker, jurnal, asesmen karakter, atau bukti kebiasaan anak. Bahasa belum mendapat review khusus dari pendidik/keluarga dan perlu ditinjau untuk kesesuaian usia serta konteks keluarga sebelum dipromosikan luas. AI tidak terlibat.

## Verifikasi

- `src/lib/character/habits.test.ts`: cakupan tujuh pilihan dan ID tidak dikenal.
- `npm test`: 42 file, 482 tes lulus.
- Lint, typecheck, dan build lulus.
