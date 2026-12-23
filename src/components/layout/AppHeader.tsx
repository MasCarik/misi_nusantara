import Link from "next/link";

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
  /** "solid" untuk halaman dalam, "float" untuk beranda di atas hero. */
  variant?: "solid" | "float";
  showNav?: boolean;
}) {
  const isFloat = variant === "float";

  return (
    <header
      className={
        isFloat
          ? "sticky top-0 z-30 border-b border-brand-900/8 bg-sand-100/85 backdrop-blur-md"
          : "sticky top-0 z-30 border-b border-brand-900/8 bg-surface/90 backdrop-blur-md"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl"
          aria-label="Misi Nusantara — kembali ke beranda"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-900 text-xl shadow-[0_2px_8px_rgb(12_38_33/0.18)] transition group-hover:scale-105"
          >
            🧭
          </span>
          <span className="leading-none">
            <span className="block text-[0.95rem] font-extrabold tracking-tight text-brand-950">
              MISI NUSANTARA
            </span>
            <span className="eyebrow mt-0.5 block text-brand-700">
              Akademi Petualang
            </span>
          </span>
        </Link>

        {showNav ? (
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 text-sm font-semibold text-sand-700 md:flex"
          >
            <NavLink href="/">Beranda</NavLink>
            <NavLink href="/play">Peta Misi</NavLink>
            <NavLink href="/dashboard">Dasbor</NavLink>
          </nav>
        ) : null}

        <Link
          href="/play"
          className="shrink-0 rounded-xl bg-brand-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_2px_10px_rgb(12_38_33/0.2)] transition hover:bg-brand-800 hover:shadow-[0_4px_16px_rgb(12_38_33/0.25)]"
        >
          MAIN SEKARANG
        </Link>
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
      className="rounded-lg px-3 py-2 transition hover:bg-brand-900/6 hover:text-brand-900"
    >
      {children}
    </Link>
  );
}
