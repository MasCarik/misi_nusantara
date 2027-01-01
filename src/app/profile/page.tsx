import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AppHeader } from "@/components/layout/AppHeader";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { PrivacyPanel } from "@/components/profile/PrivacyPanel";
import { signOutAction } from "@/app/login/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { SUBJECTS } from "@/lib/curriculum/framework";
import { readProfilePreferences } from "@/lib/profile/preferences";
import { ACTIVE_GRADE_COOKIE, resolveActiveGrade } from "@/lib/curriculum/active-grade";
import { decideConsent, fetchConsentRecord } from "@/lib/privacy/consent.server";
import { resolveAvatarDisplayUrl } from "@/lib/profile/avatar.server";

export const metadata: Metadata = {
  title: "Profil Petualang",
};

export default async function ProfilePage() {
  const user = await requireAuth("/profile");
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, birth_year")
    .eq("id", user.id)
    .maybeSingle();
  const { data: bankRole } = await supabase.rpc("get_question_bank_role");

  const metadataName =
    typeof user.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name
      : null;
  const displayName =
    profile?.display_name ?? metadataName ?? user.email?.split("@")[0] ?? "Petualang";
  const preferences = readProfilePreferences(user.user_metadata);
  const cookieStore = await cookies();
  const activeGrade = resolveActiveGrade(cookieStore.get(ACTIVE_GRADE_COOKIE)?.value, preferences.preferredGrade);
  const avatarDisplayUrl = await resolveAvatarDisplayUrl(
    supabase,
    user.id,
    profile?.avatar_url
  );

  // Keputusan consent dan catatannya dibaca terpisah: keputusan menentukan
  // apakah pemrosesan boleh berjalan, sedangkan catatannya ditampilkan agar
  // pengguna melihat status dan email wali yang tercatat.
  const [decision, consentRecord] = await Promise.all([
    decideConsent(user.id),
    fetchConsentRecord(user.id),
  ]);

  return (
    <main className="min-h-screen">
      <AppHeader grade={activeGrade} />

      <div className="mx-auto max-w-4xl px-5 py-8 md:py-12">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold text-brand-700 transition hover:text-brand-900 dark:text-emerald-200 dark:hover:text-accent-200"
        >
          <span aria-hidden="true">←</span>
          Dasbor petualang
        </Link>

        <section className="bg-atlas-glow relative mt-5 overflow-hidden rounded-[var(--radius-panel)] border border-[#d9ad55]/20 px-7 py-8 text-white shadow-xl shadow-emerald-950/15 md:px-10 md:py-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full border-[24px] border-amber-200/6" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-amber-200">JURNAL PRIBADI</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                Profil Petualang
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-7 text-[#e7eee5]/85">
                Atur identitas, jenjang, dan fokus belajarmu. Pilihan ini bisa kamu ubah kapan saja.
              </p>
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-extrabold text-white transition hover:border-white/45 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-300 sm:w-auto"
              >
                Keluar dari akun
              </button>
            </form>
          </div>
        </section>

        <div className="mt-6">
          <ProfileForm
            key={`profile-form-${activeGrade ?? "none"}`}
            profileId={user.id}
            displayName={displayName}
            email={user.email ?? ""}
            avatarUrl={profile?.avatar_url ?? null}
            avatarDisplayUrl={avatarDisplayUrl}
            preferredGrade={activeGrade}
            favoriteSubject={preferences.favoriteSubject}
            learningGoal={preferences.learningGoal}
            subjectOptions={SUBJECTS.map(({ id, name }) => ({ id, name }))}
            birthYear={profile?.birth_year ?? null}
          />
        </div>

        {bankRole ? (
          <Link
            href="/admin/bank-soal"
            className="surface-card mt-6 flex flex-col gap-2 rounded-2xl border border-emerald-950/10 p-5 transition hover:border-emerald-700/30 hover:shadow-md dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              <span className="block text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-accent-200">
                RUANG KERJA EDITORIAL · {bankRole}
              </span>
              <span className="mt-1 block font-display text-lg font-extrabold text-brand-950 dark:text-white">
                Kelola bank soal dan impor berkas
              </span>
            </span>
            <span className="text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
              Buka pusat bank soal →
            </span>
          </Link>
        ) : null}

        <div className="mt-6">
          <PrivacyPanel
            consentStatus={consentRecord?.status ?? null}
            guardianEmail={consentRecord?.guardianEmail ?? null}
            requiresConsent={decision.requiresConsent}
            processingAllowed={decision.allowed}
          />
        </div>
      </div>
    </main>
  );
}
