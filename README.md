# Misi Nusantara

Platform game edukasi untuk menjelajahi materi dan misi belajar kelas 4–9.

## Menjalankan secara lokal

1. Pasang dependensi dengan `npm install`.
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan publishable key dari proyek Supabase.
3. Jalankan `npm run dev` dan buka `http://localhost:3000`.

## Pemeriksaan sebelum rilis

Jalankan pemeriksaan berikut dari root proyek:

```bash
npm test
npm run lint
npm run build
```

Sebelum deploy, atur `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada environment deployment. Terapkan seluruh migrasi di `supabase/migrations/` ke proyek Supabase tujuan, lalu uji login, profil, sesi permainan, penyimpanan progres, dan hak akses memakai akun staging.

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` memang tersedia di browser. Jangan masukkan secret key atau kredensial server ke variabel yang diawali `NEXT_PUBLIC_`, dan jangan commit `.env.local`.

## Stack

- Next.js 16 dengan App Router
- React 19 dan TypeScript
- Supabase untuk autentikasi dan penyimpanan
- Vitest dan ESLint untuk pemeriksaan otomatis
