import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/brand/Logo";
import { IconArrowLeft, IconArrowRight } from "@/components/brand/Icons";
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
          className="mb-7 flex justify-center rounded-xl transition hover:opacity-90"
        >
          <Logo size="lg" />
        </Link>

        <LoginForm nextPath={nextPath} initialError={params.error} />

        <div className="mt-6 flex flex-col items-center gap-2">
          <Link
            href="/play"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 transition hover:text-brand-900"
          >
            Coba bermain tanpa akun
            <IconArrowRight size={14} />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sand-600 transition hover:text-brand-800"
          >
            <IconArrowLeft size={14} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
