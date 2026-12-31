# Spesifikasi: Menambah Bank Soal dengan Kartu Fakta

Dokumen ini adalah panduan kerja untuk menambah stok soal mata pelajaran
non-Matematika memakai mesin kartu fakta di `src/lib/game/bank/families/kartu.ts`.

Baca seluruh dokumen ini sebelum menulis kode. Contoh yang sudah selesai dan
sudah lolos pemeriksaan ada di `src/lib/game/bank/families/pjok.ts`.

## Tujuan

Setiap sel **mata pelajaran × kelas** ditargetkan memiliki **minimal 400 soal unik**
yang terbagi ke beberapa tujuan pembelajaran. Satu sesi permainan meminta 20
soal, sehingga 400 soal memberi ruang untuk banyak sesi tanpa mengulang butir
yang sama terlalu cepat. Target ini dihitung per kelas dan per mata pelajaran,
bukan sebagai total gabungan semua jenjang.

Stok seimbang memiliki target minimum 160 soal mudah (level 1–2), 140 sedang
(level 3), dan 100 sulit (level 4–5) pada setiap sel. Variasi urutan pilihan,
nama tokoh, atau ejaan saja tidak dihitung sebagai soal baru. Setiap butir
harus menguji tujuan belajar yang jelas dan memiliki kunci, pengecoh yang
masuk akal, petunjuk, serta pembahasan yang mengajarkan konsep.

Stok tetap perlu dipantau per sel. Jumlah lintas kelas tidak boleh menutupi
kekurangan pada kelas yang dipilih siswa.

## Mesin: `keluargaDariKartu`

```ts
keluargaDariKartu({
  id: "pjok5-atletik",          // unik di seluruh repo
  subjectId: "pjok",            // WAJIB sesuai SubjectId di curriculum/framework.ts
  grade: 5,                     // 4..9
  objectiveId: "pjok-5-atletik",// harus ada di OBJECTIVE_DESCRIPTIONS
  kartu: KARTU,                 // data
  bidang: BIDANG,               // pertanyaan apa saja yang ditanyakan
  pembuka: "…",                 // kalimat pembuka pembahasan
  hint: "…",                    // petunjuk singkat
  count: 30,                    // jumlah soal keluarga ini
})
```

### `Kartu`

```ts
{ nama: "angklung", fakta: { asal: "Jawa Barat", bahan: "bambu" } }
```

`nama` ditulis dengan **huruf kecil** ("angklung", "norma hukum") karena
disisipkan ke tengah pertanyaan. Huruf besar di awal kalimat diurus mesin.

### `Bidang`

```ts
{
  kunci: "asal",                                  // kunci di Kartu.fakta
  tanya: (n) => `${n} berasal dari daerah?`,      // soal maju
  tanyaBalik: (_n, v) => `Alat musik dari ${v} adalah?`,  // opsional
  alasan: (n, v) => `${n} berasal dari ${v}.`,    // pembahasan
}
```

- `tanyaBalik` menghasilkan soal arah sebaliknya. Pakai HANYA bila kalimatnya
  wajar. Nilai `manfaat` yang berbentuk frasa kerja ("melancarkan pencernaan")
  menghasilkan kalimat janggal bila ditanyakan terbalik — biarkan tanpa
  `tanyaBalik`.
- `alasan` akan dibesarkan huruf pertamanya oleh mesin. Tulis apa adanya.
- `nama` kartu disisipkan apa adanya; jangan tulis `${n}` dengan huruf besar.

## ATURAN WAJIB

1. **Setiap bidang harus punya ≥4 nilai BERBEDA** di seluruh kartu satu
   keluarga. Satu soal butuh 3 pengecoh, dan tidak satu pun boleh sama dengan
   jawaban benarnya. Bidang dengan 3 nilai akan GAGAL saat bank dirakit.

2. **Jangan campur kartu yang bidangnya tidak sejenis.** Kartu "merokok"
   (bidang `akibat`) tidak boleh berada di daftar yang sama dengan kartu
   "protein" (bidang `sumber`) — pengecohnya akan berbunyi "merokok" pada soal
   tentang sumber protein. Pisahkan menjadi dua keluarga.

3. **`count` tidak boleh melebihi jumlah soal unik.** Hitung dengan
   `hitungSoalUnik(kartu, bidang)`. Lebih baik `count` kurang dari persediaan
   daripada perakitan bank gagal.

4. **Fakta harus objektif dan sudah baku.** Aturan permainan, angka gizi,
   tanggal sejarah, bunyi sila. JANGAN menulis soal yang jawabannya bergantung
   pada tafsir, pendapat, atau "yang paling baik menurutmu".

5. **Bahasa Indonesia baku**, gaya penulisan mengikuti berkas yang sudah ada:
   - Angka: "2 × 45 menit", "1.234", desimal dengan koma "0,25".
   - Minus tipografis "−" (U+2212), bukan tanda hubung, untuk bilangan negatif.
   - Pertanyaan diakhiri "?" dan pembahasan diakhiri ".".
   - Sebut KONSEP, jangan sekadar mengulang jawaban.

6. **Jangan mengarang fakta.** Bila tidak yakin sebuah angka atau tahun,
   pilih fakta lain yang Anda yakini. Bank soal yang salah ajar lebih buruk
   daripada bank soal yang tipis.

## Langkah kerja

1. Tulis berkas keluarga baru, mis.
   `src/lib/game/bank/families/<mapel>.ts` bila belum ada, atau tambahkan ke
   berkas yang sudah ada.
2. Daftarkan keluarga itu di modul mata pelajarannya
   (`src/lib/game/bank/<mapel>.ts`), dan pastikan `*_GRADES` mencakup kelasnya.
3. Tambahkan `objectiveId` baru ke `OBJECTIVE_DESCRIPTIONS` di
   `src/lib/game/objectives.ts` bila belum ada.
4. Jalankan `npx vitest run` dan pastikan seluruh tes lulus.

## Bank Ekspedisi Sabang-Merauke

Bank ekspedisi adalah konten pilihan-terkurasi per pos di
`src/lib/game/bank/expedition.server.ts`, bukan keluarga generatif. Setiap pos
memiliki lima soal untuk tiap kelas 4–9, memakai IPAS di kelas 4–6 dan IPS di
kelas 7–9. `contextRef` wajib berbentuk `expedition-<id-pos>` agar soal hanya
muncul di misi posnya, bukan di latihan bebas.

Kunci tetap server-side. Setelah mengubah konten, jalankan
`npm run generate:expedition-bank` untuk menyelaraskan migrasi seed Supabase;
jangan menyunting daftar soal atau kunci di migrasi secara terpisah.

## Pemeriksaan yang akan dijalankan

Tes akan memastikan, untuk setiap soal:

- ada 4 pilihan yang teksnya berbeda;
- kunci jawaban benar-benar ada di antara pilihan;
- ada pembahasan dan petunjuk;
- `subjectId` sah untuk `grade` menurut `curriculum/framework.ts`
  (mis. "ipas" hanya kelas 4–6, "ipa"/"ips" hanya kelas 7–9);
- tidak ada pertanyaan kembar di dalam satu keluarga.
