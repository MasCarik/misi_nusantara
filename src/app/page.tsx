import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { SubjectMark } from "@/components/brand/SubjectMark";
import { MissionActivitySprite } from "@/components/brand/MissionActivitySprite";
import { AdventurePhotoSpot } from "@/components/brand/AdventurePhotoSpot";
import { Home3DIcon } from "@/components/brand/Home3DIcon";
import { ExpeditionJourney } from "@/components/expedition/ExpeditionJourney";
import { getSubjectTagline } from "@/lib/game/subject-taglines";
import { GuestProgressCard } from "@/components/game/GuestProgressCard";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";
import { cookies } from "next/headers";
import { ACTIVE_GRADE_COOKIE, resolveActiveGrade } from "@/lib/curriculum/active-grade";
import { getAuthUser } from "@/lib/auth/session";
import { readProfilePreferences } from "@/lib/profile/preferences";
import { createClient } from "@/lib/supabase/server";
import { TimeGreeting } from "@/components/layout/TimeGreeting";
import { AdventureGuide } from "@/components/layout/AdventureGuide";
import { GradeChooser } from "@/components/layout/GradeChooser";
import {
  AdventureMapCanvas,
  HudBadgeIcon,
  ArchipelagoMapBackdrop,
  NusantaraCornerOrnament,
} from "@/components/ui/GameOrnaments";

const missions = [
  {
    number: "01",
    region: "Pos 01 · Lembah Kilat",
    cultureIcon: <MissionActivitySprite variant="explorer" className="h-28 w-28 sm:h-36 sm:w-36" />,
    title: "Misi Kilat",
    badge: "Cepat & ringan",
    description: "Lima soal ringan tanpa timer. Pas buat mulai petualangan!",
    accent: "text-amber-700",
    ring: "hover:border-amber-300",
    cta: "Pilih mode",
    icon: (
      <Home3DIcon name="flash" className="h-16 w-16" depth="prominent" />
    ),
  },
  {
    number: "02",
    region: "Pos 02 · Rimba Acak",
    cultureIcon: <MissionActivitySprite variant="hornbill" className="h-28 w-28 sm:h-36 sm:w-36" />,
    title: "Latihan Acak",
    badge: "Adaptif",
    description: "Soalnya berubah-ubah, jadi tiap latihan terasa berbeda.",
    accent: "text-emerald-700",
    ring: "hover:border-emerald-300",
    cta: "Pilih mode",
    icon: (
      <Home3DIcon name="compass" className="h-16 w-16" depth="prominent" />
    ),
  },
  {
    number: "03",
    region: "Pos 03 · Benteng Akademi",
    cultureIcon: <MissionActivitySprite variant="academy" className="h-28 w-28 sm:h-36 sm:w-36" />,
    title: "Ujian Akademi",
    badge: "Terstruktur",
    description: "Tantang dirimu dengan 20 soal dan lihat hasil di akhir.",
    accent: "text-sky-700",
    ring: "hover:border-sky-300",
    cta: "Pilih mode",
    icon: (
      <Home3DIcon name="academy" className="h-16 w-16" depth="prominent" />
    ),
  },
  {
    number: "04",
    region: "Pos 04 · Pulau Duel",
    cultureIcon: <MissionActivitySprite variant="shield" className="h-28 w-28 sm:h-36 sm:w-36" />,
    title: "Arena Duel",
    badge: "Kompetitif",
    description: "Pecahkan soal secepat dan setepat mungkin sebelum waktu habis.",
    accent: "text-rose-700",
    ring: "hover:border-rose-300",
    cta: "Pilih mode",
    icon: (
      <Home3DIcon name="duel" className="h-16 w-16" depth="prominent" />
    ),
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, cookieStore, user] = await Promise.all([searchParams, cookies(), getAuthUser()]);
  const preferences = readProfilePreferences(user?.user_metadata);
  const profile = user
    ? await (await createClient())
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle()
    : null;
  const displayName = profile?.data?.display_name
    ?? (typeof user?.user_metadata?.display_name === "string" ? user.user_metadata.display_name : null)
    ?? "Petualang";
  const selectedGrade = resolveActiveGrade(params.kelas, cookieStore.get(ACTIVE_GRADE_COOKIE)?.value, preferences.preferredGrade);
  const subjects = selectedGrade === null ? [] : getPlayableSubjects(selectedGrade);

  return (
    <main className="min-h-screen">
      <AppHeader variant="float" grade={selectedGrade} />

      <div id="beranda" className="mx-auto max-w-7xl px-5 py-7 md:py-11">
        {/* HERO */}
        <section className="bg-atlas-glow relative w-full overflow-hidden rounded-[2rem] border border-[#d9ad55]/25 bg-gradient-to-br from-[#0d2c23] via-[#164334] to-[#25513d] p-5 text-white shadow-2xl shadow-emerald-950/20 sm:p-6 md:p-7 lg:p-8">
          <ArchipelagoMapBackdrop />
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border-[40px] border-amber-200/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />

          <div className="relative z-10 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(190px,0.7fr)] md:items-center md:gap-6">
            <div className="py-1 md:py-2">
              <div className="mb-4">
                <TimeGreeting name={displayName} />
                <p className="mt-1 text-xs font-semibold text-white/75 sm:text-sm">Petualangan baru menunggumu hari ini.</p>
              </div>
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-100/25 bg-gradient-to-r from-white/10 to-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-slate-100 shadow-[inset_0_1px_0_rgb(255_255_255/0.13)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-200 shadow-[0_0_10px_rgb(226_232_240/0.85)]" />
                  JURNAL EKSPEDISI · EDISI NUSANTARA
                </span>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/85">
                  {selectedGrade ? `FOKUS KELAS ${selectedGrade}` : "PILIH KELAS PETUALANG"}
                </span>
              </div>

              <h1 className="font-display max-w-3xl text-3xl font-extrabold leading-[1.08] tracking-tight md:text-4xl xl:text-5xl">
                <span className="hero-platinum-title">Belajar jadi petualangan.</span>
                <br />
                <span className="text-[#d8fa72]">Mulai dari satu misi!</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-[#e7eee5] md:text-base md:leading-7">
                Pilih kelas dan mapel, belajar di Pos, mainkan misi untuk berlatih,
                lalu lihat progresmu di peta dan Dasbor.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  href="#akademi"
                  className="btn-tactile-gold inline-flex items-center gap-2 rounded-xl bg-[#d8fa72] px-6 py-3.5 text-sm font-extrabold tracking-wide text-[#102b36] hover:bg-[#e9ff9c]"
                >
                  {selectedGrade ? "PILIH MAPEL" : "PILIH KELAS"}
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </Link>
                <Link
                  href="#cara-bertualang"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Lihat alur petualangan
                </Link>
                <Link
                  href="/paket"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Paket &amp; harga
                </Link>
              </div>
              <p className="mt-3 text-xs font-semibold text-white/75">
                Misi bisa dicoba gratis · progres tamu tersimpan di perangkatmu
              </p>
            </div>

            <div className="flex min-h-52 items-center justify-center py-2 md:min-h-0 md:py-0">
              <AdventurePhotoSpot />
            </div>
          </div>
        </section>

        <AdventureGuide grade={selectedGrade} isAuthenticated={Boolean(user)} />

        {/* AKADEMI: pilih jenjang dan mata pelajaran untuk membuka pos materi. */}
        <section id="akademi" className="mt-8 scroll-mt-28">
          <div className="mb-5">
            <p className="text-xs font-extrabold tracking-[0.22em] text-emerald-700 dark:text-accent-200">
              LANGKAH 01 · PILIH JALUR BELAJAR
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 dark:text-white md:text-4xl">
              {selectedGrade ? `Belajar di Pos · Kelas ${selectedGrade}` : "Pilih kelas dan mapelmu"}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              {selectedGrade
                ? "Mulai dari satu mata pelajaran. Semua jalur mapel Kelas " + selectedGrade + " tetap tersedia; pelajari materi di Pos, coba aktivitas dan lab, lalu refleksikan cara berpikirmu."
                : "Pilih kelas yang sedang kamu jalani. Setelah itu pilih satu mapel untuk memulai; semua mapel pada kelasmu tetap bisa dijelajahi."}
            </p>
            {!user ? (
              <p className="mt-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                Masuk untuk belajar di Pos dan menyimpan progres materi. Misi permainan tetap bisa dicoba tanpa akun.
              </p>
            ) : null}
          </div>

          {selectedGrade === null ? (
            <div className="mt-5 rounded-2xl border border-emerald-950/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="mb-3 text-sm font-extrabold text-brand-950 dark:text-white">Kamu sekarang duduk di kelas berapa?</p>
              <GradeChooser />
            </div>
          ) : <div className="grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => {
              const materialPath = `/belajar?kelas=${selectedGrade}&mapel=${subject.id}`;
              const href = user ? materialPath : `/login?next=${encodeURIComponent(materialPath)}`;
              return (
                <Link
                  key={subject.id}
                  href={href}
                  className="card-premium group rounded-2xl border border-emerald-950/10 bg-white p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:bg-[#102b24]/90"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SubjectMark subjectId={subject.id} />
                      <div>
                        <h3 className="font-display font-extrabold text-emerald-950 dark:text-white">
                          {subject.name}
                        </h3>
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Kelas {selectedGrade} · Pos materi
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200">
                      {getSubjectTagline(subject.id)}
                    </span>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-emerald-950/10 pt-4 text-xs font-bold text-emerald-800 dark:border-white/10 dark:text-accent-200">
                    <span>{user ? "Buka jalur Pos Materi" : "Masuk untuk belajar"}</span>
                    <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                  </div>
                </Link>
              );
            })}
          </div>}
          {selectedGrade !== null ? (
            <details id="ubah-kelas" className="group mt-5 scroll-mt-32 rounded-2xl border border-emerald-950/10 bg-white/55 p-4 dark:border-white/10 dark:bg-white/[0.035]">
              <summary className="min-h-11 cursor-pointer list-none text-sm font-extrabold text-emerald-900 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:text-accent-100">
                Kelas {selectedGrade} aktif <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-300">· Ganti kelas</span><span aria-hidden="true" className="ml-3 inline-block transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mb-3 mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">Pilih kelas yang sesuai dengan jenjang belajarmu. Pilihan mapel dan latihan akan mengikuti kelas tersebut.</p>
              <GradeChooser currentGrade={selectedGrade} />
            </details>
          ) : null}
        </section>

        {/* MISSION MAP */}
        <section id="misi" className="mt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-[0.22em] text-emerald-700 dark:text-accent-200">
                LANGKAH 03 · UJI PEMAHAMAN
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 dark:text-white md:text-4xl">
                Mainkan misi dengan caramu
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Pilih pemanasan singkat, latihan acak, ujian terstruktur, atau duel. Gunakan materi yang baru kamu pelajari untuk menaklukkan tantangan.
              </p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold tracking-wide text-emerald-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-accent-100">
              4 MODE MISI
            </span>
          </div>

          <div className="relative overflow-hidden rounded-[1.5rem] border border-brand-900/12 bg-[#e5e9e4] p-5 shadow-inner dark:border-brand-200/10 dark:bg-[#10232b] md:p-7">
            <AdventureMapCanvas />
            <div className="relative z-10 grid gap-5 lg:grid-cols-2">
            {missions.map((mission) => (
              <article
                key={mission.number}
                className={`card-premium group relative flex min-h-[310px] flex-col overflow-hidden rounded-3xl border border-[#6e795e]/15 bg-[#fffdf8] p-5 sm:p-6 dark:bg-[#0f2922]/95 ${mission.ring}`}
              >
                <NusantaraCornerOrnament className="absolute right-0 top-0 h-28 w-28 text-emerald-900 dark:text-amber-300" />
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center">
                    {mission.icon}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="font-display text-sm font-extrabold text-slate-300">
                      {mission.number}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                      {mission.badge}
                    </span>
                  </div>
                </div>

                <div className="relative z-10 mt-4 grid flex-1 grid-cols-[minmax(0,1fr)_7rem] items-center gap-2 sm:mt-5 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-emerald-700/80 sm:text-[11px] sm:tracking-[0.18em] dark:text-amber-300/80">
                      {mission.region}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-extrabold text-emerald-950 sm:text-2xl dark:text-white">
                      {mission.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {mission.description}
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="justify-self-end drop-shadow-[0_10px_10px_rgba(15,35,42,.2)] transition-transform duration-300 group-hover:scale-105"
                  >
                    {mission.cultureIcon}
                  </div>
                </div>

                <div className="relative z-10 mt-5 border-t border-emerald-950/8 pt-4 dark:border-emerald-300/10">
                  <Link
                    href={selectedGrade ? `/play?kelas=${selectedGrade}` : "/play"}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#d4ee70] bg-gradient-to-r from-[#d8fa72] to-[#c1ed56] px-4 text-sm font-black uppercase tracking-wide text-[#102b36] shadow-[0_4px_0_#91b833,0_8px_16px_rgba(16,43,54,.12)] transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25"
                  >
                    {mission.cta}
                    <span aria-hidden="true" className="text-base">→</span>
                  </Link>
                </div>
              </article>
            ))}
            </div>
          </div>
        </section>

        {/* LANGKAH 04 · lihat hasil latihan bergerak pada peta ekspedisi. */}
        <ExpeditionJourney grade={selectedGrade} />

        {/* PROGRES TAMU — tampil hanya bila ada progres nyata di perangkat ini. */}
        <GuestProgressCard />

        {/* RINGKASAN PLATFORM */}
        <section aria-label="Ringkasan Misi Nusantara" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            accent="bg-emerald-600"
            label="Mode Petualangan"
            value="04"
            detail="Misi kilat, latihan acak, ujian, dan duel"
            icon={<HudBadgeIcon tone="emerald"><Home3DIcon name="shield" className="h-9 w-9" /></HudBadgeIcon>}
          />
          <StatCard
            accent="bg-amber-500"
            label="Jenjang Aktif"
            value={selectedGrade ? `Kelas ${selectedGrade}` : "Belum dipilih"}
            detail={selectedGrade ? "Mengikuti pilihan Petualang" : "Pilih di langkah belajar"}
            icon={<HudBadgeIcon tone="amber"><Home3DIcon name="star" className="h-9 w-9" /></HudBadgeIcon>}
          />
          <StatCard
            accent="bg-orange-500"
            label="Mapel per jenjang"
            value={selectedGrade ? String(subjects.length).padStart(2, "0") : "8–10"}
            detail={selectedGrade ? `Untuk kelas ${selectedGrade}` : "8 mapel SD · 10 mapel SMP"}
            icon={<HudBadgeIcon tone="orange"><Home3DIcon name="coin" className="h-9 w-9" /></HudBadgeIcon>}
          />
        </section>

        {/* ACHIEVEMENT */}
        <section
          id="pencapaian"
          className="relative mt-16 overflow-hidden rounded-3xl border border-amber-300/70 bg-gradient-to-r from-amber-50 via-[#fff7df] to-amber-100/70 p-7 shadow-sm dark:border-amber-400/25 dark:from-[#123128] dark:via-[#163a2f] dark:to-[#1d4638] md:p-10"
        >
          <NusantaraCornerOrnament className="absolute right-2 top-0 h-32 w-32 text-amber-700 dark:text-amber-300" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-300/70 bg-amber-100 text-amber-800 shadow-sm dark:border-amber-300/30 dark:bg-amber-400/15 dark:text-amber-300 sm:flex">
                <Home3DIcon name="trophy" className="h-12 w-12" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-amber-700 dark:text-amber-300">
                  PENCAPAIAN BERIKUTNYA
                </p>
                <h2 className="font-display mt-2 text-2xl font-extrabold text-emerald-950 md:text-3xl">
                  {user ? "Lanjutkan perjalanan belajarmu" : "Dampingi perjalanan belajar Petualang"}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-700 dark:text-emerald-100/80">
                  {user
                    ? "Dasbor merangkum XP, level, streak, pos yang telah kamu tuntaskan, dan perkembangan belajarmu."
                    : "Buat akun dengan dukungan orang tua atau wali untuk belajar di Pos dan menyimpan progres materi. Misi permainan tetap bisa dicoba tanpa akun."}
                </p>
              </div>
            </div>
            <Link
              href={user ? "/dashboard" : "/login"}
              className="btn-tactile-emerald inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-900 px-6 py-3.5 text-sm font-black text-amber-50 hover:bg-emerald-800"
            >
              {user ? "Buka Dasbor →" : "Daftar sebagai Orang Tua →"}
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-16 border-t border-emerald-950/10 py-8 text-center">
          <p className="font-display text-sm font-extrabold tracking-[0.18em] text-emerald-950">
            MISI NUSANTARA
          </p>
          <p className="mt-2 text-xs font-medium text-slate-500">
            Akademi Petualang &bull; Jelajahi Ilmu, Taklukkan Tantangan.
          </p>
          <p className="mt-3 text-[11px] text-slate-400">
            &copy; {new Date().getFullYear()} Misi Nusantara. Semua hak dilindungi.
          </p>
        </footer>
      </div>
    </main>
  );
}

function StatCard({
  accent,
  label,
  value,
  detail,
  progress,
  icon,
}: {
  accent: string;
  label: string;
  value: string;
  detail: string;
  progress?: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="card-premium relative overflow-hidden rounded-2xl border border-slate-300/55 bg-gradient-to-br from-white via-white to-slate-50/75 p-5 dark:from-[#102b24] dark:via-[#0f2922] dark:to-slate-300/[0.04]">
      <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="font-display mt-2 text-3xl font-extrabold tracking-tight text-emerald-950">
            {value}
          </p>
        </div>
        {icon}
      </div>
      {typeof progress === "number" ? (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${accent}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}
      <p className="mt-2 text-xs font-medium text-slate-500">{detail}</p>
    </div>
  );
}
