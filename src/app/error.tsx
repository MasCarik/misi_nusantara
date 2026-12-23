"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="max-w-md rounded-2xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-black tracking-[0.2em] text-amber-700">
          TERJADI GANGGUAN
        </p>
        <h1 className="mt-3 text-2xl font-black text-emerald-950">
          Ada kendala saat memuat halaman
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Silakan coba muat ulang. Jika masalah berlanjut, hubungi pengelola
          sekolah atau tim Misi Nusantara.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Coba Lagi
        </button>
      </div>
    </main>
  );
}
