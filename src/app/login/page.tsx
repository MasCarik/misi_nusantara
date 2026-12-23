import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getAuthUser, safeRedirectPath } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Masuk Petualang | Misi Nusantara",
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
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10">
      <Link
        href="/"
        className="mb-7 flex items-center gap-3 transition hover:opacity-85"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-2xl">
          🧭
        </div>
        <div>
          <p className="text-lg font-black tracking-tight text-emerald-950">
            MISI NUSANTARA
          </p>
          <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700">
            AKADEMI PETUALANG
          </p>
        </div>
      </Link>

      <LoginForm nextPath={nextPath} initialError={params.error} />

      <Link
        href="/"
        className="mt-6 text-xs font-bold text-slate-500 transition hover:text-emerald-800"
      >
        ← Kembali ke Beranda
      </Link>
    </main>
  );
}
