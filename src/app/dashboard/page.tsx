import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { cookies } from "next/headers";
import { getSubjectTagline } from "@/lib/game/subject-taglines";
import { SubjectMark } from "@/components/brand/SubjectMark";
import { signOutAction } from "@/app/login/actions";
import { JoinClassForm } from "@/components/dashboard/JoinClassForm";
import {
  ArchipelagoMapBackdrop,
  CoinTokenIcon,
  HudBadgeIcon,
  LevelShieldIcon,
  XpSparkIcon,
} from "@/components/ui/GameOrnaments";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";
import { JENJANG_MINIMUM, SUBJECTS } from "@/lib/curriculum/framework";
import { ACTIVE_GRADE_COOKIE, resolveActiveGrade } from "@/lib/curriculum/active-grade";
import {
  LEARNING_GOALS,
  readProfilePreferences,
} from "@/lib/profile/preferences";
import { levelProgress } from "@/lib/game/level";
import { fetchCompetencySnapshot } from "@/lib/learning/progress.server";
import { masteryStateLabel, type MasteryState } from "@/lib/learning/competency";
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

const MASTERY_TONES: Record<MasteryState, string> = {
  NOT_STARTED: "border-sand-300 bg-sand-100 text-sand-700",
  LEARNING: "border-sky-200 bg-sky-50 text-sky-800",
  DEVELOPING: "border-amber-200 bg-amber-50 text-amber-900",
  PROFICIENT: "border-emerald-200 bg-emerald-50 text-emerald-800",
  ADVANCED: "border-brand-300 bg-brand-50 text-brand-900",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAuth("/dashboard");
  const params = await searchParams;
  const cookieStore = await cookies();
  const supabase = await createClient();

  const [
    { data: profile },
    { data: memberships },
    { data: statsData },
    { data: kelasData },
    competencySnapshot,
  ] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, display_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("organization_memberships")
        .select(
          "id, organization_id, role, status, organizations(id, name, slug, status)"
        )
        .eq("user_id", user.id)
        .eq("status", "active"),
      supabase
        .from("player_profiles")
        .select("xp, level, coins, streak_days")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("class_memberships")
        .select("classes(grade_level)")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle(),
      fetchCompetencySnapshot(user.id),
    ]);

  const stats = statsData as
    | { xp: number; level: number; coins: number; streak_days: number }
    | null
    | undefined;
  const playerXp = stats?.xp ?? 0;
  const playerCoins = stats?.coins ?? 0;
  const playerStreak = stats?.streak_days ?? 0;

  // Level dan lebar level dihitung dari formula bersama, bukan dari angka
  // tetap 250. Lebar tiap level MELEBAR (level 1 = 100 XP, level 2 = 300 XP,
  // level 3 = 500 XP), sehingga angka tetap membuat bar progres menampilkan
  // "0 / 250 menuju Level 3" tepat setelah naik ke Level 3 — dan pada XP
  // tertentu bar-nya bergerak mundur.
  const progress = levelProgress(playerXp);
  const playerLevel = progress.level;
  const xpInCurrentLevel = progress.xpInLevel;
  const xpForNextLevel = progress.xpForNextLevel;
  const xpProgressPercent = progress.percent;

  const displayName = profile?.display_name ?? user.email ?? "Petualang";
  const activeMemberships = memberships ?? [];
  const { data: familyPlusActive } = await supabase.rpc("has_package_access", {
    requested_plan: "family_plus",
  });
  const schoolPlans = await Promise.all(
    activeMemberships.map(async (membership) => {
      const { data } = await supabase.rpc("has_package_access", {
        requested_plan: "school_perintis",
        requested_organization: membership.organization_id,
      });
      return [membership.organization_id, Boolean(data)] as const;
    })
  );
  const activeSchoolPlanIds = new Set(
    schoolPlans.filter(([, active]) => active).map(([organizationId]) => organizationId)
  );
  const preferences = readProfilePreferences(user.user_metadata);
  const learningGoalLabel =
    LEARNING_GOALS.find((goal) => goal.id === preferences.learningGoal)?.label ??
    LEARNING_GOALS[0].label;

  const kelasRow = kelasData as
    | { classes?: { grade_level?: number } | null }
    | null
    | undefined;
  const selectedGrade = resolveActiveGrade(
    params.kelas,
    cookieStore.get(ACTIVE_GRADE_COOKIE)?.value,
    preferences.preferredGrade,
    kelasRow?.classes?.grade_level
  );
  const jenjangDasbor = selectedGrade ?? JENJANG_MINIMUM;
  // ============================================================
  // MATA PELAJARAN YANG DITAMPILKAN
  // ============================================================
  //
  // Seluruh mata pelajaran yang dapat dimainkan, bukan hanya empat yang
  // pertama. Sebelumnya daftarnya dipotong `slice(0, 4)`, sehingga pemain
  // tidak pernah tahu bahwa mata pelajaran lain tersedia — dan itu bukan
  // pembatasan yang disengaja, melainkan sisa dari saat bank soalnya baru
  // berisi empat mata pelajaran.
  //
  const subjects = selectedGrade === null ? [] : getPlayableSubjects(jenjangDasbor);
  const competencyItems = competencySnapshot.available
    ? competencySnapshot.items.filter((item) => item.grade === jenjangDasbor)
    : [];

  return (
    <main className="min-h-screen">
      <AppHeader grade={selectedGrade} />

      <div className="mx-auto max-w-6xl px-5 py-8 md:py-12">
        {/* ---------- SAMBUTAN ---------- */}
        <section className="bg-atlas-glow relative overflow-hidden rounded-[var(--radius-panel)] border border-[#d9ad55]/20 bg-gradient-to-br from-[#0d2c23] via-[#164334] to-[#25513d] px-7 py-9 text-white shadow-[0_20px_50px_-12px_rgb(12_38_33/0.32)] md:px-10 md:py-11">
          <ArchipelagoMapBackdrop />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[32px] border-amber-200/6"
          />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow text-amber-200">CATATAN PERJALANAN</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
                {displayName}
              </h1>
              <p className="mt-2 text-sm text-[#e7eee5]/80">
                {user.email ?? "Akun terverifikasi"}
              </p>
              <p className="mt-2 text-xs font-semibold text-accent-200">
                Fokus petualangan: {learningGoalLabel}
              </p>
              {familyPlusActive ? (
                <span className="mt-3 inline-flex rounded-full border border-amber-200/40 bg-amber-100/15 px-3 py-1 text-[11px] font-extrabold tracking-wide text-amber-100">
                  KELUARGA PLUS AKTIF
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/profile"
                className="rounded-xl border border-amber-200/30 bg-amber-100/10 px-5 py-2.5 text-xs font-bold text-amber-100 transition hover:bg-amber-100/20"
              >
                Atur profil
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-xl border border-white/20 px-5 py-2.5 text-xs font-bold text-white/90 transition hover:border-white/40 hover:bg-white/6"
                >
                  Keluar
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* ---------- PROGRES PETUALANG ---------- */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-premium surface-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-sand-500">Level</p>
                <p className="font-display mt-2 text-3xl font-extrabold text-brand-950">
                  {String(playerLevel).padStart(2, "0")}
                </p>
              </div>
              <HudBadgeIcon tone="emerald">
                <LevelShieldIcon />
              </HudBadgeIcon>
            </div>
            <div
              className="relative mt-4 flex h-5 items-center justify-between"
              role="progressbar"
              aria-label={`Perjalanan menuju level ${playerLevel + 1}`}
              aria-valuemin={0}
              aria-valuemax={xpForNextLevel}
              aria-valuenow={xpInCurrentLevel}
            >
              <span className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-brand-900/10" />
              <span
                className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-brand-600 to-accent-500"
                style={{ width: `${xpProgressPercent}%` }}
              />
              {Array.from({ length: 5 }, (_, index) => {
                const reached = index * 25 <= xpProgressPercent;
                return (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={`relative z-10 h-2.5 w-2.5 rounded-full border-2 transition-colors ${
                      reached
                        ? "border-accent-300 bg-accent-400 shadow-[0_0_0_3px_rgb(217_173_85/0.14)]"
                        : "border-sand-300 bg-surface"
                    }`}
                  />
                );
              })}
            </div>
            <p className="mt-1 text-[11px] font-medium text-sand-500">
              {progress.isMaxLevel
                ? `${playerXp.toLocaleString("id-ID")} XP · Level tertinggi`
                : `${xpInCurrentLevel} / ${xpForNextLevel} XP · ${progress.xpRemaining} XP menuju Level ${playerLevel + 1}`}
            </p>
          </div>

          <div className="card-premium surface-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-sand-500">Total XP</p>
                <p className="font-display mt-2 text-3xl font-extrabold text-brand-950">
                  {playerXp.toLocaleString("id-ID")}
                </p>
              </div>
              <HudBadgeIcon tone="amber">
                <XpSparkIcon />
              </HudBadgeIcon>
            </div>
            <p className="mt-3 text-[11px] font-medium text-sand-500">
              Kumpulkan XP dari setiap misi
            </p>
          </div>

          <div className="card-premium surface-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-sand-500">Koin Petualang</p>
                <p className="font-display mt-2 text-3xl font-extrabold text-brand-950">
                  {playerCoins.toLocaleString("id-ID")}
                </p>
              </div>
              <HudBadgeIcon tone="orange">
                <CoinTokenIcon />
              </HudBadgeIcon>
            </div>
            <p className="mt-3 text-[11px] font-medium text-sand-500">
              Hadiah ketuntasan &amp; duel
            </p>
          </div>

          <div className="card-premium surface-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-sand-500">Streak Harian</p>
                <p className="font-display mt-2 text-3xl font-extrabold text-brand-950">
                  {playerStreak} Hari
                </p>
              </div>
              <HudBadgeIcon tone="amber">
                <XpSparkIcon />
              </HudBadgeIcon>
            </div>
            <p className="mt-3 text-[11px] font-medium text-sand-500">
              Jaga konsistensi belajarmu
            </p>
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

        {/* ---------- BUKTI BELAJAR DAN KOMPETENSI ---------- */}
        <section className="mt-10" aria-labelledby="capaian-belajar">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-brand-700">Jejak pembelajaran</p>
              <h2
                id="capaian-belajar"
                className="mt-1 text-xl font-extrabold tracking-tight text-brand-950"
              >
                Yang sedang kamu kuasai
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-sand-600">
                Capaian berasal dari jawaban pada misi yang selesai. XP dan koin
                tidak menentukan penguasaan.
              </p>
            </div>
            <Link
              href={selectedGrade ? `/play?kelas=${jenjangDasbor}` : "/play"}
              className="text-sm font-extrabold text-brand-700 hover:text-brand-900"
            >
              Lanjut belajar →
            </Link>
          </div>

          {!competencySnapshot.available ? (
            <div className="surface-card mt-4 p-5 text-sm leading-6 text-sand-600">
              Catatan capaian belum dapat dimuat. Coba buka kembali beberapa saat
              lagi.
            </div>
          ) : selectedGrade === null ? (
            <div className="surface-card mt-4 p-5 text-sm leading-6 text-sand-600">
              Pilih kelas lewat tautan kelas di navigasi atau halaman Beranda untuk melihat capaian yang sesuai.
            </div>
          ) : competencyItems.length === 0 ? (
            <div className="surface-card mt-4 p-5 text-sm leading-6 text-sand-600">
              {competencySnapshot.items.length === 0
                ? "Belum ada bukti asesmen dari misi yang selesai. Mulai satu misi untuk melihat perkembangan belajarmu di sini."
                : `Belum ada bukti asesmen untuk kelas ${jenjangDasbor}. Pilih kelas lain bila ingin melihat capaian dari jenjang tersebut.`}
            </div>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {competencyItems.slice(0, 6).map((item) => {
                const subjectName =
                  SUBJECTS.find((subject) => subject.id === item.subjectId)?.name ??
                  "Tujuan belajar";

                return (
                  <article
                    key={item.objectiveId}
                    className="surface-card p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-sand-600">
                        {subjectName} · Kelas {item.grade}
                      </p>
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-extrabold ${MASTERY_TONES[item.state]}`}
                      >
                        {masteryStateLabel(item.state)}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold leading-6 text-brand-950">
                      {item.description}
                    </h3>
                    <p className="mt-2 text-xs text-sand-600">
                      {item.correctEvidence} dari {item.totalEvidence} jawaban
                      tepat · {item.completedSessions} sesi selesai
                    </p>
                    {item.totalEvidence >= 4 ? (
                      <p className="mt-2 text-xs font-semibold text-brand-700">
                        Ketepatan bukti: {Math.round(item.accuracy * 100)}%
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-sand-600">
                        Kumpulkan beberapa jawaban lagi agar capaian lebih stabil.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
          {competencySnapshot.available && competencyItems.length > 0 ? (
            <p className="mt-3 text-[11px] leading-5 text-sand-500">
              Status memakai hingga 1.000 jawaban terbaru dari sesi selesai dan
              dapat berubah saat kamu berlatih lagi.
            </p>
          ) : null}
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
            <JoinClassForm />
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
                        {activeSchoolPlanIds.has(membership.organization_id) ? (
                          <span className="mt-2 inline-flex rounded-full border border-amber-300/60 bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900 dark:border-amber-200/20 dark:bg-amber-300/10 dark:text-amber-100">
                            Lisensi sekolah aktif
                          </span>
                        ) : null}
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
            {selectedGrade
              ? `Dipetakan ke fase capaian pembelajaran kelas ${jenjangDasbor}. Hanya mata pelajaran yang sudah berisi soal yang ditampilkan.`
              : "Pilih kelas lewat tautan kelas di navigasi untuk melihat mata pelajaran yang tersedia."}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href={`/play?kelas=${jenjangDasbor}&mapel=${subject.id}`}
                className="surface-card surface-interactive block p-5"
              >
                <div className="flex items-center gap-3">
                  <SubjectMark subjectId={subject.id} />
                  <h3 className="font-extrabold text-brand-950">
                    {subject.name}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-6 text-sand-600">
                  {getSubjectTagline(subject.id)} · Siap dijelajahi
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
