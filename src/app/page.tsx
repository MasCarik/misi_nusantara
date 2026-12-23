import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import {
  IconArrowRight,
  IconBatik,
  IconBook,
  IconDuel,
  IconFlask,
  IconFlash,
  IconGlobe,
  IconLeaf,
  IconNumbers,
  IconPath,
  IconTemple,
  type IconProps,
} from "@/components/brand/Icons";
import { getAuthUser } from "@/lib/auth/session";
import {
  getSubjectsForGrade,
  PANCASILA_DIMENSIONS,
  type SubjectId,
} from "@/lib/curriculum/framework";
import { SEED_QUESTIONS } from "@/lib/game/content";

const missions: {
  number: string;
  title: string;
  description: string;
  Icon: (props: IconProps) => React.JSX.Element;
  tone: string;
  meta: string;
}[] = [
  {
    number: "01",
    title: "Misi Kilat",
    description: "Lima soal singkat untuk pemanasan. Cocok saat waktu terbatas.",
    Icon: IconFlash,
    tone: "bg-accent-100 text-accent-700",
    meta: "5 soal · tanpa batas waktu",
  },
  {
    number: "02",
    title: "Latihan Acak",
    description: "Tingkat kesulitan menyesuaikan kemampuanmu secara otomatis.",
    Icon: IconPath,
    tone: "bg-brand-100 text-brand-700",
    meta: "10 soal · adaptif",
  },
  {
    number: "03",
    title: "Ujian Akademi",
    description: "Uji kesiapanmu. Umpan balik diberikan setelah selesai.",
    Icon: IconTemple,
    tone: "bg-sky-100 text-sky-700",
    meta: "20 soal · 120 detik/soal",
  },
  {
    number: "04",
    title: "Arena Duel",
    description: "Adu ketepatan dengan batas waktu 30 detik per soal.",
    Icon: IconDuel,
    tone: "bg-rose-100 text-rose-700",
    meta: "10 soal · 30 detik/soal",
  },
];

/** Ikon per mata pelajaran — kunci memakai SubjectId agar tidak bisa menyimpang. */
const SUBJECT_ICONS: Partial<Record<SubjectId, (p: IconProps) => React.JSX.Element>> = {
  matematika: IconNumbers,
  "bahasa-indonesia": IconBook,
  "bahasa-inggris": IconGlobe,
  ipas: IconLeaf,
  ipa: IconFlask,
  ips: IconGlobe,
};

export default async function Home() {
  const user = await getAuthUser();

  // Angka di halaman ini dihitung dari data nyata, bukan ditulis tangan.
  const gradesCovered = [...new Set(SEED_QUESTIONS.map((q) => q.grade))].sort(
    (a, b) => a - b
  );
  const sampleGrade = gradesCovered[0] ?? 4;
  const availableSubjects = getSubjectsForGrade(sampleGrade);

  const subjectCards = availableSubjects
    .filter((s) =>
      ["matematika", "bahasa-indonesia", "bahasa-inggris", "ipas", "ipa"].includes(
        s.id
      )
    )
    .slice(0, 6);

  return (
    <main className="min-h-screen">
      <AppHeader variant="float" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 md:pt-12">
        {/* ---------- HERO ---------- */}
        <section className="relative overflow-hidden rounded-[var(--radius-panel)] bg-brand-950 px-7 py-12 text-white shadow-[0_24px_60px_-12px_rgb(12_38_33/0.5)] md:px-14 md:py-16">
          {/* Ornamen: lingkaran konsentris samar, memberi kedalaman tanpa
              menambah warna. Opasitas rendah agar tidak bersaing dengan teks. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border-[44px] border-white/4"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 right-24 h-80 w-80 rounded-full bg-brand-700/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-accent-500/8 blur-3xl"
          />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-accent-300/25 bg-white/6 px-4 py-2 text-2xs font-extrabold uppercase tracking-[0.18em] text-accent-200">
                <IconBatik size={13} />
                Dunia Petualangan Ilmu
              </p>

              <h1 className="mt-6 max-w-2xl text-[2.5rem] font-extrabold leading-[1.08] tracking-tight md:text-6xl">
                Jelajahi Ilmu.
                <br />
                <span className="text-accent-300">Taklukkan Tantangan.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-brand-100/85">
                Setiap pengetahuan adalah kekuatan. Setiap tantangan adalah
                kesempatan menjadi petualang yang lebih hebat — dengan materi
                yang mengikuti kurikulum Indonesia dan kekayaan Nusantara.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/play"
                  className="group inline-flex items-center gap-2 rounded-xl bg-accent-400 px-7 py-4 text-sm font-extrabold text-brand-950 shadow-[var(--shadow-glow)] transition hover:bg-accent-300 hover:shadow-[0_12px_40px_rgb(230_173_72/0.4)]"
                >
                  MULAI PETUALANGAN
                  <span className="transition-transform group-hover:translate-x-1">
                    <IconArrowRight size={18} />
                  </span>
                </Link>

                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="rounded-xl border border-white/20 px-7 py-4 text-sm font-bold text-white/90 transition hover:border-white/40 hover:bg-white/6"
                >
                  {user ? "Buka Dasbor" : "Masuk Petualang"}
                </Link>
              </div>

              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6">
                <Stat label="Soal tersedia" value={String(SEED_QUESTIONS.length)} />
                <Stat
                  label="Jenjang kelas"
                  value={`${gradesCovered[0]}–${gradesCovered[gradesCovered.length - 1]}`}
                />
                <Stat label="Fase kurikulum" value="B–D" />
              </dl>
            </div>

            {/* Peta mini: tiga kartu mode sebagai pratinjau, bukan lambang
                kosong di tengah lingkaran. Memberi gambaran isi produk dan
                mengisi ruang dengan informasi, bukan kekosongan. */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[19rem]">
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded-[2rem] bg-accent-400/12 blur-3xl"
                />

                <div className="relative space-y-3">
                  {missions.slice(0, 3).map((m, i) => (
                    <div
                      key={m.number}
                      className="flex items-center gap-4 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-md"
                      style={{ marginLeft: `${i * 1.25}rem` }}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-400 text-brand-950">
                        <m.Icon size={24} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-extrabold text-white">
                          {m.title}
                        </span>
                        <span className="mt-0.5 block truncate text-2xs font-semibold text-brand-200">
                          {m.meta}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- AJAKAN JUJUR ---------- */}
        <section className="surface-card mt-6 flex flex-col gap-6 p-7 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <p className="eyebrow text-brand-700">Mulai dari sini</p>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-950">
              {user
                ? "Siap melanjutkan petualangan?"
                : "Belum ada misi yang selesai"}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-7 text-sand-700">
              Setiap jawaban dinilai di server, jadi poin dan XP yang kamu lihat
              benar-benar hasil kerjamu — bukan angka contoh.
            </p>
          </div>
          <Link
            href="/play"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800"
          >
            COBA MISI PERTAMA
            <IconArrowRight size={17} />
          </Link>
        </section>

        {/* ---------- PETA MISI ---------- */}
        <section className="mt-14" aria-labelledby="peta-misi">
          <SectionHeading
            id="peta-misi"
            eyebrow="Empat cara belajar"
            title="Peta Petualangan"
            description="Pilih misi dan mulailah perjalananmu. Setiap mode punya aturan dan ritme yang berbeda."
          />

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {missions.map((mission) => (
              <Link
                key={mission.number}
                href="/play"
                className="surface-card surface-interactive group block p-6"
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${mission.tone}`}
                  >
                    <mission.Icon size={30} />
                  </span>
                  <span className="text-sm font-extrabold tabular-nums text-sand-300">
                    {mission.number}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-brand-950">
                  {mission.title}
                </h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-sand-600">
                  {mission.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                  Mulai
                  <span className="transition-transform group-hover:translate-x-1">
                    <IconArrowRight size={15} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- AKADEMI ---------- */}
        <section className="mt-16" aria-labelledby="akademi">
          <SectionHeading
            id="akademi"
            eyebrow="Berdasarkan kurikulum"
            title="Akademi Pengetahuan"
            description={`Materi dipetakan ke fase capaian pembelajaran. Jenjang kelas ${gradesCovered[0]}–${gradesCovered[gradesCovered.length - 1]}, sesuai Kurikulum Merdeka.`}
          />

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjectCards.map((subject) => {
              const Icon = SUBJECT_ICONS[subject.id] ?? IconBook;
              const count = SEED_QUESTIONS.filter(
                (q) => q.subjectId === subject.id
              ).length;

              return (
                <Link
                  key={subject.id}
                  href="/play"
                  className="surface-card surface-interactive group block p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon size={24} />
                    </span>
                    <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-2xs font-extrabold tabular-nums text-brand-700">
                      {count} soal
                    </span>
                  </div>

                  <h3 className="mt-4 font-extrabold leading-snug text-brand-950">
                    {subject.name}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-sand-600">
                    {subject.isIntegratedSdSubject
                      ? "Mata pelajaran gabungan alam dan sosial untuk jenjang SD."
                      : `Tersedia untuk ${subject.phases.length} fase capaian pembelajaran.`}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ---------- KARAKTER ---------- */}
        <section
          className="mt-16 overflow-hidden rounded-[var(--radius-panel)] border border-accent-200 bg-accent-50 p-7 md:p-10"
          aria-labelledby="karakter"
        >
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <p className="eyebrow text-accent-700">
                Profil Pelajar Pancasila
              </p>
              <h2
                id="karakter"
                className="mt-2 text-3xl font-extrabold text-brand-950"
              >
                Bukan hanya pintar, tapi berkarakter
              </h2>
              <p className="mt-3 text-sm leading-7 text-sand-700">
                Setiap misi dirancang menumbuhkan enam dimensi yang ditetapkan
                dalam Standar Kompetensi Lulusan — dari bernalar kritis sampai
                berkebinekaan global.
              </p>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {PANCASILA_DIMENSIONS.map((dimension) => (
                <li
                  key={dimension.id}
                  className="flex items-start gap-3 rounded-2xl border border-accent-200/70 bg-white/70 px-4 py-3"
                >
                  <span className="mt-0.5 shrink-0 text-accent-600">
                    <IconBatik size={15} />
                  </span>
                  <span className="text-xs font-bold leading-5 text-brand-950">
                    {dimension.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- FOOTER ---------- */}
        <footer className="mt-16 border-t border-brand-900/8 pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-extrabold tracking-tight text-brand-950">
                MISI NUSANTARA
              </p>
              <p className="mt-1 text-xs text-sand-600">
                Akademi Petualang · Jelajahi Ilmu, Taklukkan Tantangan.
              </p>
            </div>
            <p className="text-2xs text-sand-600">
              © 2026 Misi Nusantara. Semua hak dilindungi.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-2xs font-bold uppercase tracking-[0.14em] text-brand-300">
        {label}
      </dt>
      <dd className="mt-1 text-2xl font-extrabold tabular-nums text-white">
        {value}
      </dd>
    </div>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow text-brand-700">{eyebrow}</p>
      <h2
        id={id}
        className="mt-2 text-3xl font-extrabold tracking-tight text-brand-950 md:text-4xl"
      >
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-sand-600">{description}</p>
    </div>
  );
}
