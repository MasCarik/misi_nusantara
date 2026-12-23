"use client";

import { useEffect } from "react";
import Link from "next/link";
import { IconPuzzle } from "@/components/brand/Icons";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Tanpa ini, kegagalan di produksi tidak meninggalkan jejak sama sekali.
    console.error("Kesalahan halaman:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="surface-card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-warn-50 text-warn-600">
          <IconPuzzle size={32} />
        </span>

        <p className="eyebrow mt-5 text-warn-600">Terjadi gangguan</p>
        <h1 className="mt-2 text-2xl font-extrabold text-brand-950">
          Ada kendala saat memuat halaman
        </h1>
        <p className="mt-3 text-sm leading-7 text-sand-600">
          Silakan coba muat ulang. Jika masalah berlanjut, hubungi pengelola
          sekolah atau tim Misi Nusantara.
        </p>

        {error.digest ? (
          <p className="mt-3 text-2xs text-sand-400">
            Kode rujukan: {error.digest}
          </p>
        ) : null}

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-brand-900 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-800"
          >
            Coba Lagi
          </button>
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
