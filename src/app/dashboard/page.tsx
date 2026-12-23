import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { signOutAction } from "@/app/login/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getSubjectsForGrade } from "@/lib/curriculum/framework";
import type { OrganizationRole } from "@/types/database";

export const metadata: Metadata = {
  title: "Dasbor",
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
  const subjects = getSubjectsForGrade(7).slice(0, 4);

  return (
    <main className="min-h-screen">
      <AppHeader showNav={false} />

      <div className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        {/* ---------- SAMBUTAN ---------- */}
        <section className="relative overflow-hidden rounded-[var(--radius-panel)] bg-brand-950 px-7 py-9 text-white shadow-[0_20px_50px_-12px_rgb(12_38_33/0.45)] md:px-10 md:py-11">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[32px] border-white/4"
          />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow text-brand-300">Selamat datang kembali</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                {displayName}
              </h1>
              <p className="mt-2 text-sm text-brand-100/80">
                {user.email ?? "Akun terverifikasi"}
              </p>
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-xl border border-white/20 px-5 py-2.5 text-xs font-bold text-white/90 transition hover:border-white/40 hover:bg-white/6"
              >
                Keluar
              </button>
            </form>
          </div>
        </section>

        {/* ---------- MULAI BERMAIN ---------- */}
        <section className="mt-6">
          <Link
            href="/play"
            className="surface-card surface-interactive group flex flex-col gap-5 p-7 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <p className="eyebrow text-brand-700">Lanjutkan belajar</p>
              <h2 className="mt-2 text-2xl font-extrabold text-brand-950">
                Mulai misi hari ini
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-7 text-sand-600">
                Pilih mode permainan dan kumpulkan pengalaman. Setiap jawaban
                dinilai di server, jadi hasilmu selalu jujur.
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-900 px-6 py-3.5 text-sm font-extrabold text-white transition group-hover:bg-brand-800">
              BERMAIN
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </Link>
        </section>

        {/* ---------- KEANGGOTAAN ---------- */}
        <section className="mt-10" aria-labelledby="keanggotaan">
          <h2
            id="keanggotaan"
            className="text-xl font-extrabold tracking-tight text-brand-950"
          >
            Keanggotaan Sekolah
          </h2>

          {activeMemberships.length === 0 ? (
            <div className="surface-card mt-4 p-6">
              <p className="font-extrabold text-brand-950">
                Belum terhubung ke sekolah mana pun
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-sand-600">
                Akunmu sudah aktif dan kamu tetap bisa berlatih. Untuk bergabung
                ke kelas, minta kode kelas kepada gurumu.
              </p>
              <Link
                href="/play"
                className="mt-5 inline-flex rounded-xl bg-brand-900 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-brand-800"
              >
                LATIHAN DULU
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {activeMemberships.map((membership) => {
                const org = membership.organizations;
                return (
                  <article
                    key={membership.id}
                    className="surface-card p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-extrabold text-brand-950">
                          {org?.name ?? "Organisasi"}
                        </h3>
                        <p className="mt-1 truncate text-xs text-sand-600">
                          {org?.slug ?? membership.organization_id}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand-100 px-3 py-1 text-2xs font-extrabold text-brand-800">
                        {ROLE_LABELS[membership.role]}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ---------- MATA PELAJARAN ---------- */}
        <section className="mt-10" aria-labelledby="mapel">
          <h2
            id="mapel"
            className="text-xl font-extrabold tracking-tight text-brand-950"
          >
            Mata Pelajaran Tersedia
          </h2>
          <p className="mt-2 text-sm text-sand-600">
            Dipetakan ke fase capaian pembelajaran sesuai jenjangmu.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href="/play"
                className="surface-card surface-interactive block p-5"
              >
                <h3 className="font-extrabold text-brand-950">
                  {subject.name}
                </h3>
                <p className="mt-2 text-xs leading-6 text-sand-600">
                  {subject.phases.length} fase capaian pembelajaran
                </p>
                <span className="mt-3 inline-block text-xs font-extrabold text-brand-700">
                  Latihan →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
