import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { IconArrowLeft } from "@/components/brand/Icons";

/**
 * Header aplikasi bersama.
 *
 * Sebelumnya setiap halaman menyalin blok header yang sama, sehingga setiap
 * perubahan harus dilakukan berkali-kali dan mudah menyimpang. Satu komponen
 * memastikan navigasi konsisten di seluruh produk.
 */
export function AppHeader({
  variant = "solid",
  showNav = true,
}: {
  /** "solid" untuk halaman dalam, "float" untuk beranda di atas hero,
   *  "focus" untuk saat bermain — tanpa navigasi, agar tidak mengalihkan
   *  perhatian dari soal. */
  variant?: "solid" | "float" | "focus";
  showNav?: boolean;
}) {
  const isFloat = variant === "float";
  const isFocus = variant === "focus";

  return (
    <header
      className={
        isFloat
          ? "sticky top-0 z-30 border-b border-brand-900/8 bg-[#fbf9f3]/88 backdrop-blur-xl"
          : isFocus
            ? "sticky top-0 z-30 border-b border-brand-900/8 bg-surface/95 backdrop-blur-md"
            : "sticky top-0 z-30 border-b border-brand-900/8 bg-surface/90 backdrop-blur-md"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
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
            className="hidden items-center gap-1 rounded-full border border-brand-900/8 bg-white/70 p-1 text-sm font-semibold text-sand-700 shadow-sm md:flex"
          >
            <NavLink href="/">Beranda</NavLink>
            <NavLink href="/play">Peta Misi</NavLink>
            <NavLink href="/dashboard">Dasbor</NavLink>
          </nav>
        ) : null}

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
            href="/play"
            className="shrink-0 rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_2px_10px_rgb(12_38_33/0.2)] transition hover:bg-brand-800 hover:shadow-[0_4px_16px_rgb(12_38_33/0.25)]"
          >
            JELAJAHI MISI
          </Link>
        )}
      </div>
    </header>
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
      className="rounded-full px-4 py-2 transition hover:bg-brand-50 hover:text-brand-900"
    >
      {children}
    </Link>
  );
}
