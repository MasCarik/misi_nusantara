import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { SubjectMark } from "@/components/brand/SubjectMark";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";
import {
  AdventureMapCanvas,
  ArchipelagoMapBackdrop,
  CoinTokenIcon,
  ExplorerMedallion,
  GununganWayangIcon,
  HudBadgeIcon,
  LevelShieldIcon,
  NusantaraCornerOrnament,
  RumahGadangIcon,
  TamengDayakIcon,
  TongkonanIcon,
  TrophyCrestIcon,
  XpSparkIcon,
} from "@/components/ui/GameOrnaments";

const missions = [
  {
    number: "01",
    region: "Pos 01 · Lembah Kilat",
    cultureIcon: <RumahGadangIcon className="h-44 w-44" />,
    title: "Misi Kilat",
    badge: "Cepat & ringan",
    description:
      "Pemanasan singkat untuk membangun ritme belajar dan menjaga semangat.",
    surface: "bg-amber-50 border-amber-200/80 text-amber-700",
    accent: "text-amber-700",
    ring: "hover:border-amber-300",
    cta: "Mulai Misi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    number: "02",
    region: "Pos 02 · Rimba Acak",
    cultureIcon: <GununganWayangIcon className="h-44 w-44" />,
    title: "Latihan Acak",
    badge: "Adaptif",
    description:
      "Asah ketajaman berpikir dengan soal pilihan acak lintas bab dan tingkat kesulitan.",
    surface: "bg-emerald-50 border-emerald-200/80 text-emerald-700",
    accent: "text-emerald-700",
    ring: "hover:border-emerald-300",
    cta: "Jelajahi",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    ),
  },
  {
    number: "03",
    region: "Pos 03 · Benteng Akademi",
    cultureIcon: <TongkonanIcon className="h-44 w-44" />,
    title: "Ujian Akademi",
    badge: "Terstruktur",
    description:
      "Uji kesiapan menghadapi penilaian sekolah melalui simulasi ujian berwaktu.",
    surface: "bg-sky-50 border-sky-200/80 text-sky-700",
    accent: "text-sky-700",
    ring: "hover:border-sky-300",
    cta: "Ikuti Ujian",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M4 10h16M5 6l7-3 7 3M6 10v8M10 10v8M14 10v8M18 10v8" />
      </svg>
    ),
  },
  {
    number: "04",
    region: "Pos 04 · Pulau Duel",
    cultureIcon: <TamengDayakIcon className="h-44 w-44" />,
    title: "Arena Duel",
    badge: "Kompetitif",
    description:
      "Uji strategi, kecepatan, dan ketepatanmu dalam tantangan akademik.",
    surface: "bg-rose-50 border-rose-200/80 text-rose-700",
    accent: "text-rose-700",
    ring: "hover:border-rose-300",
    cta: "Masuk Arena",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2" />
        <path d="M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2" />
      </svg>
    ),
  },
];

export default function Home() {
  const subjectsByGrade = Array.from({ length: 6 }, (_, index) => index + 4).map(
    (grade) => ({ grade, subjects: getPlayableSubjects(grade) })
  );
  const subjectCoverage = new Map<
    string,
    { id: string; name: string; questionCount: number; grades: number[] }
  >();

  for (const { grade, subjects: gradeSubjects } of subjectsByGrade) {
    for (const subject of gradeSubjects) {
      const coverage = subjectCoverage.get(subject.id) ?? {
        id: subject.id,
        name: subject.name,
        questionCount: 0,
        grades: [],
      };
      coverage.questionCount += subject.questionCount;
      coverage.grades.push(grade);
      subjectCoverage.set(subject.id, coverage);
    }
  }

  const subjects = Array.from(subjectCoverage.values());

  return (
    <main className="min-h-screen">
      <AppHeader variant="float" />

      <div id="beranda" className="mx-auto max-w-7xl px-5 py-7 md:py-11">
        {/* HERO */}
        <section className="bg-atlas-glow relative overflow-hidden rounded-[2rem] border border-[#d9ad55]/25 bg-gradient-to-br from-[#0d2c23] via-[#164334] to-[#25513d] p-7 text-white shadow-2xl shadow-emerald-950/20 md:p-12">
          <ArchipelagoMapBackdrop />
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border-[40px] border-amber-200/[0.06]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-amber-300/10 blur-3xl" />

          <div className="relative z-10 grid gap-10 md:grid-cols-[1.45fr_1fr] md:items-center">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-100/25 bg-gradient-to-r from-white/10 to-white/5 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-slate-100 shadow-[inset_0_1px_0_rgb(255_255_255/0.13)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-200 shadow-[0_0_10px_rgb(226_232_240/0.85)]" />
                  ATLAS BELAJAR NUSANTARA
                </span>
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/85">
                  KELAS 4–9
                </span>
              </div>

              <h1 className="font-display max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">
                <span className="hero-platinum-title">Jelajahi Ilmu.</span>
                <br />
                <span className="text-amber-300">Taklukkan Tantangan!</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#e7eee5] md:text-base">
                Ubah belajar menjadi petualangan seru di kepulauan pengetahuan.
                Selesaikan misi harian, naikkan level, dan bertanding sehat
                bersama teman sekolahmu.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#misi"
                  className="btn-tactile-gold inline-flex items-center gap-2 rounded-xl bg-[#e5bd69] px-6 py-3.5 text-sm font-extrabold tracking-wide text-[#14271e] hover:bg-[#f0d28a]"
                >
                  MULAI PETUALANGAN
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
                <Link
                  href="/login"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-white/8 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Masuk ke Akun
                </Link>
              </div>
            </div>

            {/* Stylized Compass Emblem Card */}
            <div className="relative flex justify-center md:justify-end">
              <div className="pointer-events-none absolute inset-0 m-auto h-72 w-72 rounded-full border border-amber-200/20" />
              <ExplorerMedallion />
            </div>
          </div>
        </section>

        {/* HUD PREVIEW */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            accent="bg-emerald-600"
            label="Mode Petualangan"
            value="04"
            detail="Misi kilat, latihan acak, ujian, dan duel"
            icon={
              <HudBadgeIcon tone="emerald">
                <LevelShieldIcon />
              </HudBadgeIcon>
            }
          />
          <StatCard
            accent="bg-amber-500"
            label="Jenjang Tersedia"
            value="4–9"
            detail="SD kelas 4–6 · SMP kelas 7–9"
            icon={
              <HudBadgeIcon tone="amber">
                <XpSparkIcon />
              </HudBadgeIcon>
            }
          />
          <StatCard
            accent="bg-orange-500"
            label="Mapel Tersedia"
            value={String(subjects.length).padStart(2, "0")}
            detail="Materi tersedia di kelas 4 sampai 9"
            icon={
              <HudBadgeIcon tone="orange">
                <CoinTokenIcon />
              </HudBadgeIcon>
            }
          />
        </section>

        {/* MISSION MAP */}
        <section id="misi" className="mt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-[0.22em] text-emerald-700">
                PETA PETUALANGAN
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 md:text-4xl">
                Pilih Arena Tantanganmu
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Empat mode permainan edukasi yang dirancang untuk melatih
                kecepatan, ketelitian, dan kerja sama.
              </p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-extrabold tracking-wide text-emerald-800">
              4 AREA AKTIF
            </span>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-[#6e795e]/15 bg-[#f0ecdf] p-5 shadow-inner dark:border-emerald-300/10 dark:bg-[#0b231c]/75 md:p-7">
            <AdventureMapCanvas />
            <div className="relative z-10 grid gap-5 sm:grid-cols-2">
            {missions.map((mission) => (
              <article
                key={mission.number}
                className={`card-premium group relative overflow-hidden rounded-3xl border border-[#6e795e]/15 bg-[#fffdf8] p-6 dark:bg-[#0f2922]/95 ${mission.ring}`}
              >
                <NusantaraCornerOrnament className="absolute right-0 top-0 h-28 w-28 text-emerald-900 dark:text-amber-300" />
                {/* Landmark budaya Nusantara sebagai latar khas tiap pos */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-5 -right-4 opacity-[0.11] transition duration-300 group-hover:scale-105 group-hover:opacity-[0.18] dark:opacity-[0.15] dark:group-hover:opacity-[0.24] ${mission.accent}`}
                >
                  {mission.cultureIcon}
                </div>
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border shadow-xs ${mission.surface}`}
                  >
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

                <div className="mt-5 flex items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-700/80 dark:text-amber-300/80">
                    {mission.region}
                  </p>
                </div>
                <h3 className="font-display mt-1 text-2xl font-extrabold text-emerald-950">
                  {mission.title}
                </h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">
                  {mission.description}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-emerald-950/8 pt-4 dark:border-emerald-300/10">
                  <span className="text-[11px] font-semibold text-slate-500">Lihat detail misi</span>
                  <Link
                    href="/play"
                    className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider transition group-hover:translate-x-1 ${mission.accent}`}
                  >
                    {mission.cta}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
            </div>
          </div>
        </section>

        {/* ACADEMY */}
        <section id="akademi" className="mt-16">
          <div className="mb-7">
            <p className="text-xs font-extrabold tracking-[0.22em] text-emerald-700">
              AKADEMI PENGETAHUAN
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 md:text-4xl">
              Kuasai Setiap Bidang Ilmu
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Jelajahi mapel lintas jenjang. Jumlah soal merangkum bank soal yang tersedia pada kelas 4 sampai 9.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                href="/play"
                className="card-premium group rounded-2xl border border-emerald-950/10 bg-white p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SubjectMark subjectId={subject.id} />
                    <div>
                      <h3 className="font-display font-extrabold text-emerald-950">
                        {subject.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Kelas {subject.grades.join(", ")}
                      </p>
                    </div>
                  </div>
                  <span className="font-display text-sm font-extrabold text-emerald-900">
                    {subject.questionCount} soal
                  </span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-emerald-950/10 pt-4 text-xs font-bold text-emerald-800">
                  <span>Pilih jenjang dan mulai</span>
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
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
                <TrophyCrestIcon />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-[0.22em] text-amber-700 dark:text-amber-300">
                  PENCAPAIAN BERIKUTNYA
                </p>
                <h2 className="font-display mt-2 text-2xl font-extrabold text-emerald-950 md:text-3xl">
                  Perjalanan Hebat Dimulai dari Satu Langkah!
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-700 dark:text-emerald-100/80">
                  Daftar akun petualangmu, bergabung dengan kelas sekolah, dan
                  mulai kumpulkan lencana prestasi.
                </p>
              </div>
            </div>
            <Link
              href="/login"
              className="btn-tactile-emerald inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-900 px-6 py-3.5 text-sm font-black text-amber-50 hover:bg-emerald-800"
            >
              Mulai Sekarang →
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
            &copy; 2026 Misi Nusantara. Semua hak dilindungi.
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
