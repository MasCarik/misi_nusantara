import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getAuthUser, safeRedirectPath } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Masuk Petualang",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeRedirectPath(params.next, "/dashboard");
  const user = await getAuthUser();

  if (user) {
    redirect(nextPath);
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-10">
      {/* Latar bernada brand agar halaman masuk terasa bagian dari produk. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-brand-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-accent-200/30 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-7 flex items-center justify-center gap-3 rounded-xl transition hover:opacity-85"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-2xl shadow-[0_2px_10px_rgb(12_38_33/0.2)]"
          >
            🧭
          </span>
          <span className="leading-none">
            <span className="block text-lg font-extrabold tracking-tight text-brand-950">
              MISI NUSANTARA
            </span>
            <span className="eyebrow mt-0.5 block text-brand-700">
              Akademi Petualang
            </span>
          </span>
        </Link>

        <LoginForm nextPath={nextPath} initialError={params.error} />

        <div className="mt-6 flex flex-col items-center gap-2">
          <Link
            href="/play"
            className="text-xs font-bold text-brand-700 transition hover:text-brand-900"
          >
            Coba bermain tanpa akun →
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-sand-600 transition hover:text-brand-800"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
