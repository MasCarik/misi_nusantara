import Link from "next/link";
import { IconMap } from "@/components/brand/Icons";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="surface-card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <IconMap size={32} />
        </span>

        <p className="eyebrow mt-5 text-brand-700">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-brand-950">
          Wilayah tidak ditemukan
        </h1>
        <p className="mt-3 text-sm leading-7 text-sand-600">
          Halaman yang kamu cari belum tersedia atau sudah dipindahkan. Mari
          kembali ke jalur petualangan.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <Link
            href="/play"
            className="rounded-xl bg-brand-900 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-800"
          >
            Mulai Bermain
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-brand-900/15 px-5 py-3 text-sm font-bold text-brand-900 transition hover:bg-brand-50"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
