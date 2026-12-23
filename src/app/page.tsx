
import Link from "next/link";

const missions = [
  {
    number: "01",
    title: "Misi Kilat",
    description: "Selesaikan tantangan singkat dan kumpulkan XP.",
    icon: "⚡",
    color: "bg-amber-100",
    accent: "text-amber-700",
    status: "MULAI MISI",
  },
  {
    number: "02",
    title: "Latihan Acak",
    description: "Asah kemampuan dengan soal pilihan acak.",
    icon: "🧭",
    color: "bg-emerald-100",
    accent: "text-emerald-700",
    status: "JELAJAHI",
  },
  {
    number: "03",
    title: "Ujian Akademi",
    description: "Uji kesiapanmu menghadapi ujian akademik.",
    icon: "🏛️",
    color: "bg-sky-100",
    accent: "text-sky-700",
    status: "IKUTI UJIAN",
  },
  {
    number: "04",
    title: "Arena Duel",
    description: "Adu strategi dan pengetahuan bersama teman.",
    icon: "⚔️",
    color: "bg-rose-100",
    accent: "text-rose-700",
    status: "MASUK ARENA",
  },
];

/**
 * Mata pelajaran yang tersedia. Sengaja TIDAK memuat angka progres: progres
 * seorang anak hanya boleh berasal dari datanya sendiri, bukan dari nilai
 * contoh yang ditampilkan seolah-olah nyata.
 */
const subjects = [
  {
    name: "Matematika",
    icon: "🔢",
    detail: "Bilangan, pecahan, aljabar, dan pemecahan masalah.",
  },
  {
    name: "Bahasa Indonesia",
    icon: "📖",
    detail: "Membaca, menulis, dan memahami gagasan dalam teks.",
  },
  {
    name: "IPAS",
    icon: "🌿",
    detail: "Alam dan sosial terpadu — untuk jenjang SD kelas 3–6.",
  },
  {
    name: "IPA & IPS",
    icon: "🔬",
    detail: "Sains dan sosial — untuk jenjang SMP kelas 7–9.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* HEADER */}
      <header className="sticky top-0 z-20 border-b border-emerald-900/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-2xl">
              🧭
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-emerald-950">
                MISI NUSANTARA
              </h1>
              <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700">
                AKADEMI PETUALANG
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/" className="text-emerald-800">
              Beranda
            </Link>
            <Link href="/play" className="hover:text-emerald-800">
              Peta Misi
            </Link>
            <Link href="/play" className="hover:text-emerald-800">
              Akademi
            </Link>
            <Link href="/dashboard" className="hover:text-emerald-800">
              Pencapaian
            </Link>
          </nav>

          <Link
            href="/login"
            className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Masuk Petualang
          </Link>
        </div>
      </header>

      <div id="beranda" className="mx-auto max-w-7xl px-5 py-8 md:py-12">
        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl bg-emerald-950 p-7 text-white md:p-12">
          <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-emerald-800/40 blur-2xl" />

          <div className="relative z-10 grid gap-8 md:grid-cols-[1.5fr_1fr] md:items-center">
            <div>
              <div className="mb-5 inline-flex rounded-full border border-emerald-300/30 bg-emerald-800/50 px-4 py-2 text-xs font-bold tracking-wider text-emerald-200">
                ✦ DUNIA PETUALANGAN ILMU ✦
              </div>

              <h2 className="max-w-2xl text-4xl font-black leading-tight tracking-tight md:text-5xl">
                Jelajahi Ilmu.
                <br />
                Taklukkan Tantangan!
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-emerald-100/80 md:text-base">
                Setiap pengetahuan adalah kekuatan. Setiap tantangan adalah
                kesempatan untuk menjadi petualang yang lebih hebat.
              </p>

              <Link
                href="/play"
                className="mt-7 inline-flex rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-black text-emerald-950 shadow-lg shadow-black/10 transition hover:bg-amber-300"
              >
                MULAI PETUALANGAN <span className="ml-2">→</span>
              </Link>
            </div>

            <div className="flex justify-center">
              <div className="flex h-56 w-56 items-center justify-center rounded-full border border-emerald-300/20 bg-emerald-800/40 text-8xl shadow-2xl shadow-black/20 md:h-64 md:w-64 md:text-9xl">
                🏝️
              </div>
            </div>
          </div>
        </section>

        {/* AJAKAN BERMAIN — menggantikan kartu statistik contoh.
            Sebelumnya blok ini menampilkan nama, level, XP, dan koin yang
            di-hardcode, sehingga tampak seperti data nyata padahal bukan.
            Progres seorang anak hanya boleh berasal dari datanya sendiri. */}
        <section className="mt-8 rounded-3xl border border-emerald-900/10 bg-white p-7 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-emerald-700">
                MULAI DARI SINI
              </p>
              <h2 className="mt-2 text-2xl font-black text-emerald-950">
                Belum ada misi yang kamu selesaikan
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                Setiap soal dinilai di server, jadi poin dan XP yang kamu lihat
                nanti benar-benar hasil kerjamu — bukan angka contoh.
              </p>
            </div>
            <Link
              href="/play"
              className="inline-flex shrink-0 rounded-xl bg-emerald-900 px-6 py-3.5 text-sm font-black text-white transition hover:bg-emerald-800"
            >
              COBA MISI PERTAMA →
            </Link>
          </div>
        </section>

        {/* MISSION MAP */}
        <section id="misi" className="mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-emerald-700">
                EXPLORE YOUR WORLD
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-emerald-950">
                Peta Petualangan
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Pilih misi dan mulailah perjalananmu.
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">
              4 AREA PETUALANGAN
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {missions.map((mission) => (
              <article
                key={mission.number}
                className="group rounded-2xl border border-emerald-900/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/5"
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${mission.color}`}>
                    {mission.icon}
                  </div>
                  <span className="text-sm font-black text-slate-300">
                    {mission.number}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-black text-emerald-950">
                  {mission.title}
                </h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {mission.description}
                </p>

                <Link
                  href="/play"
                  className={`mt-5 inline-block text-xs font-black tracking-wider transition group-hover:translate-x-1 ${mission.accent}`}
                >
                  {mission.status} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* ACADEMY */}
        <section id="akademi" className="mt-14">
          <p className="text-xs font-black tracking-[0.2em] text-emerald-700">
            KNOWLEDGE CENTER
          </p>
          <h2 className="mt-2 text-3xl font-black text-emerald-950">
            Akademi Pengetahuan
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Tingkatkan kemampuanmu di berbagai bidang ilmu.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {subjects.map((subject) => (
              <Link
                key={subject.name}
                href="/play"
                className="rounded-2xl border border-emerald-900/10 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-950/5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{subject.icon}</span>
                    <h3 className="font-bold text-emerald-950">
                      {subject.name}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-emerald-700">
                    LATIH →
                  </span>
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-500">
                  {subject.detail}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* ACHIEVEMENT */}
        <section
          id="pencapaian"
          className="mt-14 rounded-3xl border border-amber-200 bg-amber-50 p-7 md:p-9"
        >
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-black tracking-[0.2em] text-amber-700">
                YOUR NEXT ACHIEVEMENT
              </p>
              <h2 className="mt-2 text-2xl font-black text-emerald-950">
                Perjalanan Hebat Dimulai dari Satu Langkah!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Selesaikan misi pertamamu dan kumpulkan pengalaman.
              </p>
            </div>
            <div className="text-center text-6xl">🎖️</div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-14 border-t border-emerald-900/10 py-7 text-center">
          <p className="text-sm font-black tracking-wider text-emerald-900">
            MISI NUSANTARA
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Akademi Petualang · Jelajahi Ilmu, Taklukkan Tantangan.
          </p>
          <p className="mt-3 text-[10px] text-slate-400">
            © 2026 Misi Nusantara. Semua hak dilindungi.
          </p>
        </footer>
      </div>
    </main>
  );
}
