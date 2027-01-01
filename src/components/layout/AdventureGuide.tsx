import Link from "next/link";
import { Home3DIcon, type Home3DIconName } from "@/components/brand/Home3DIcon";

type AdventureGuideProps = {
  grade: number | null;
  isAuthenticated: boolean;
};

type AdventureStep = {
  number: string;
  label: string;
  title: string;
  description: string;
  icon: Home3DIconName;
  href: string;
  action: string;
};

function AdventureStepCard({ step }: { step: AdventureStep }) {
  return (
    <article className="card-premium flex min-h-full flex-col rounded-2xl border border-emerald-950/10 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/25 hover:shadow-md dark:border-white/10 dark:bg-[#102b24]/90">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200">
            LANGKAH {step.number} · {step.label}
          </p>
          <h3 className="font-display mt-2 text-lg font-extrabold leading-tight text-brand-950 dark:text-white">
            {step.title}
          </h3>
        </div>
        <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-emerald-950/10 bg-gradient-to-br from-emerald-50 to-white dark:border-white/10 dark:from-white/[0.08] dark:to-white/[0.03]">
          <Home3DIcon name={step.icon} className="h-10 w-10" />
        </span>
      </div>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {step.description}
      </p>
      <Link
        href={step.href}
        className="mt-4 inline-flex min-h-10 items-center gap-2 self-start rounded-lg font-extrabold text-emerald-800 transition hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:text-accent-200 dark:hover:text-accent-100"
      >
        {step.action}
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export function AdventureGuide({ grade, isAuthenticated }: AdventureGuideProps) {
  const gradeQuery = grade ? `?kelas=${grade}` : "";
  const learningPath = `/belajar${gradeQuery}`;
  const learningHref = isAuthenticated
    ? learningPath
    : `/login?next=${encodeURIComponent(learningPath)}`;
  const playHref = grade ? `/play?kelas=${grade}` : "/play";

  const steps: AdventureStep[] = [
    {
      number: "01",
      label: "Tentukan tujuan",
      title: "Pilih kelas dan mapel",
      description: grade
        ? `Kelas ${grade} menjadi jenjang aktif. Mulai dari satu mata pelajaran; jalur mapel lainnya tetap tersedia.`
        : "Pilih kelas yang sedang kamu jalani, lalu mulai dari satu mata pelajaran. Mapel lainnya tetap tersedia.",
      icon: "compass",
      href: "#akademi",
      action: "Pilih kelas & mapel",
    },
    {
      number: "02",
      label: "Belajar di pos",
      title: "Pahami, praktikkan, refleksikan",
      description: "Tiap pos punya enam tahap belajar, lab interaktif, papan coret, aktivitas, dan ruang refleksi.",
      icon: "academy",
      href: learningHref,
      action: isAuthenticated ? "Buka materi" : "Masuk untuk belajar",
    },
    {
      number: "03",
      label: "Uji kemampuan",
      title: "Pilih mode misi favoritmu",
      description: "Mainkan Misi Kilat, Latihan Acak, Ujian Akademi, atau Arena Duel. Kumpulkan poin sambil melatih pemahaman.",
      icon: "flash",
      href: playHref,
      action: "Pilih mode latihan",
    },
    {
      number: "04",
      label: "Lihat perjalanan",
      title: "Jelajahi rute Sabang–Merauke",
      description: "Pos yang selesai menggerakkan penjelajah di peta. Dasbor membantumu melihat XP, level, streak, dan progres belajar.",
      icon: "trophy",
      href: "#jalur-ekspedisi",
      action: "Lihat peta ekspedisi",
    },
  ];

  return (
    <section id="cara-bertualang" aria-labelledby="adventure-guide-title" className="mt-5 rounded-[1.75rem] border border-emerald-950/10 bg-gradient-to-br from-white/90 via-white/75 to-emerald-50/70 p-4 shadow-sm dark:border-white/10 dark:from-[#102b24]/95 dark:via-[#102b24]/85 dark:to-[#153a35]/80 sm:p-5 md:mt-6 md:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-accent-200">RUTE PETUALANGAN</p>
          <h2 id="adventure-guide-title" className="font-display mt-1 text-xl font-extrabold tracking-tight text-brand-950 dark:text-white sm:text-2xl">
            Yang paling seru untuk dilakukan
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Pilih kelas dan mapel, belajar di Pos, berlatih lewat misi, lalu pantau progresmu di peta ekspedisi dan Dasbor.
          </p>
        </div>
        <span className="rounded-full border border-emerald-950/10 bg-white/70 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-emerald-800 dark:border-white/10 dark:bg-white/[0.05] dark:text-accent-100">
          Pilih · Jelajahi · Mainkan · Bertumbuh
        </span>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((step) => (
          <li key={step.number} className="min-w-0">
            <AdventureStepCard step={step} />
          </li>
        ))}
      </ol>
    </section>
  );
}
