import Link from "next/link";
import { cookies } from "next/headers";
import { Logo } from "@/components/brand/Logo";
import { IconArrowLeft } from "@/components/brand/Icons";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ACTIVE_GRADE_COOKIE, parseActiveGrade } from "@/lib/curriculum/active-grade";

/**
 * Header aplikasi bersama.
 *
 * Sebelumnya setiap halaman menyalin blok header yang sama, sehingga setiap
 * perubahan harus dilakukan berkali-kali dan mudah menyimpang. Satu komponen
 * memastikan navigasi konsisten di seluruh produk.
 */
export async function AppHeader({
  variant = "solid",
  showNav = true,
  grade = null,
}: {
  /** "solid" untuk halaman dalam, "float" untuk beranda di atas hero,
   *  "focus" untuk saat bermain — tanpa navigasi, agar tidak mengalihkan
   *  perhatian dari soal. */
  variant?: "solid" | "float" | "focus";
  showNav?: boolean;
  grade?: number | null;
}) {
  const isFloat = variant === "float";
  const isFocus = variant === "focus";
  const cookieGrade = showNav && !isFocus && grade === null
    ? parseActiveGrade((await cookies()).get(ACTIVE_GRADE_COOKIE)?.value)
    : null;
  const activeGrade = grade ?? cookieGrade;

  return (
    <header
      className={
        isFloat
          ? "sticky top-0 z-30 border-b border-slate-300/45 bg-background/88 shadow-[0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-2xl"
          : isFocus
            ? "sticky top-0 z-30 border-b border-slate-300/40 bg-surface/95 shadow-[0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl"
            : "sticky top-0 z-30 border-b border-slate-300/40 bg-surface/90 shadow-[0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3">
        <Link
          href="/"
          className="group rounded-xl transition-opacity hover:opacity-85"
          aria-label="Misi Nusantara — kembali ke beranda"
        >
          <Logo />
        </Link>

        {/* Saat bermain, navigasi disembunyikan sepenuhnya. Bermain adalah
            aktivitas fokus: menu di atas layar hanya mengundang anak keluar
            di tengah misi. */}
        {showNav && !isFocus ? (
          <nav
            aria-label="Navigasi utama"
            className="primary-navigation hidden items-center gap-1 rounded-2xl border border-brand-900/10 bg-white/75 p-1.5 text-sm font-bold text-sand-700 shadow-sm lg:flex"
          >
            <NavLink href="/">Beranda</NavLink>
            <NavLink href="/belajar">Belajar</NavLink>
            <NavLink href="/play">Latihan</NavLink>
            <NavLink href="/dashboard">Dasbor</NavLink>
            <NavLink href="/profile">Profil</NavLink>
            <span className="mx-1 h-6 w-px bg-brand-900/10" />
            <GradeStatusLink grade={activeGrade} />
          </nav>
        ) : null}

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {isFocus ? (
          /* Mode fokus tidak boleh terasa seperti jebakan: navigasi penuh
             dihapus agar tidak mengalihkan perhatian, tetapi satu jalan keluar
             tetap disediakan. */
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-sand-600 transition hover:bg-brand-50 hover:text-brand-800"
          >
            <IconArrowLeft size={14} />
            Beranda
          </Link>
          ) : (
            <Link
              href="/#jalur-ekspedisi"
              className="shrink-0 rounded-xl border border-white/10 bg-gradient-to-b from-brand-800 to-brand-950 px-4 py-2.5 text-[11px] font-extrabold tracking-wide text-white shadow-[0_5px_14px_rgb(12_38_33/0.2),inset_0_1px_0_rgb(255_255_255/0.14)] transition hover:-translate-y-0.5 hover:from-brand-700 hover:to-brand-900 hover:shadow-[0_8px_20px_rgb(12_38_33/0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 lg:py-3 lg:text-sm"
            >
              BUKA PETA
            </Link>
          )}
        </div>
      </div>
      {showNav && !isFocus ? (
        <nav
          aria-label="Navigasi utama seluler"
          className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-5 pb-3 text-sm font-bold text-sand-600 lg:hidden"
        >
          <MobileNavLink href="/">Beranda</MobileNavLink>
          <MobileNavLink href="/belajar">Belajar</MobileNavLink>
          <MobileNavLink href="/play">Latihan</MobileNavLink>
          <MobileNavLink href="/dashboard">Dasbor</MobileNavLink>
          <MobileNavLink href="/profile">Profil</MobileNavLink>
          <GradeStatusLink grade={activeGrade} />
        </nav>
      ) : null}
    </header>
  );
}

function GradeStatusLink({ grade }: { grade: number | null }) {
  const href = grade === null ? "/#akademi" : `/?kelas=${grade}#ubah-kelas`;
  return (
    <Link
      href={href}
      title={grade === null ? "Pilih kelas untuk memulai" : "Kelas aktif. Buka Beranda untuk mengganti kelas."}
      aria-label={grade === null ? "Pilih kelas" : `Kelas ${grade} aktif. Ganti kelas dari Beranda.`}
      className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-emerald-300/20 bg-emerald-900/[0.06] px-4 text-sm font-extrabold text-emerald-900 transition hover:border-emerald-500/30 hover:bg-emerald-50 dark:border-white/10 dark:bg-white/[0.05] dark:text-accent-100 dark:hover:bg-white/10"
    >
      {grade === null ? "Pilih kelas" : `Kelas ${grade}`}
      <span aria-hidden="true" className="ml-1.5 text-xs opacity-70">↗</span>
    </Link>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl px-4 py-3 transition hover:bg-brand-50 hover:text-brand-900"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="shrink-0 rounded-full border border-slate-300/50 bg-white/55 px-4 py-3 transition hover:border-brand-500/35 hover:bg-white hover:text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10 dark:hover:text-accent-200"
    >
      {children}
    </Link>
  );
}
