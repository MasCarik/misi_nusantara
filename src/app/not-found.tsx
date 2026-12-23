import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="max-w-md rounded-2xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-black tracking-[0.2em] text-emerald-700">
          404
        </p>
        <h1 className="mt-3 text-2xl font-black text-emerald-950">
          Wilayah tidak ditemukan
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Halaman yang kamu cari belum tersedia atau sudah dipindahkan.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
