import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/app/login/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { OrganizationRole } from "@/types/database";

export const metadata: Metadata = {
  title: "Dasbor | Misi Nusantara",
};

const ROLE_LABELS: Record<OrganizationRole, string> = {
  owner: "Pemilik Sekolah",
  admin: "Admin Sekolah",
  teacher: "Guru",
  student: "Siswa",
};

export default async function DashboardPage() {
  const user = await requireAuth("/dashboard");
  const supabase = await createClient();

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("organization_memberships")
      .select(
        "id, organization_id, role, status, organizations(id, name, slug, status)"
      )
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);

  const displayName = profile?.display_name ?? user.email ?? "Petualang";
  const activeMemberships = memberships ?? [];

  return (
    <main className="min-h-screen">
      <header className="border-b border-emerald-900/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-xl">
              🧭
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-emerald-950">
                MISI NUSANTARA
              </p>
              <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700">
                AKADEMI PETUALANG
              </p>
            </div>
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-xl border border-emerald-900/15 px-4 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 md:py-10">
        <section className="rounded-3xl bg-emerald-950 p-7 text-white md:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
            Selamat Datang Kembali
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            {displayName}
          </h1>
          <p className="mt-2 text-sm text-emerald-100/80">
            {user.email ?? "Akun terverifikasi"}
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-black text-emerald-950">
            Keanggotaan Sekolah / Organisasi
          </h2>
          {activeMemberships.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-emerald-900/10 bg-white p-6">
              <p className="font-bold text-emerald-950">
                Belum terhubung ke sekolah mana pun
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Akun kamu sudah aktif. Minta admin atau guru sekolahmu untuk
                menambahkan akun ini ke organisasi atau kelas.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {activeMemberships.map((membership) => {
                const org = membership.organizations;
                return (
                  <article
                    key={membership.id}
                    className="rounded-2xl border border-emerald-900/10 bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-black text-emerald-950">
                          {org?.name ?? "Organisasi"}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {org?.slug ?? membership.organization_id}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        {ROLE_LABELS[membership.role]}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
