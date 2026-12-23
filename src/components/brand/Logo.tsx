import { CompassRose } from "@/components/brand/Icons";

/**
 * Lambang produk.
 *
 * Sebelumnya lambang ini adalah emoji kompas di dalam kotak berwarna.
 * Emoji dirender berbeda di setiap sistem operasi — Windows, macOS, Android,
 * dan iOS masing-masing punya gaya sendiri — sehingga identitas produk
 * berubah-ubah tergantung perangkat pengguna. Lambang vektor selalu sama.
 */
export function Logo({
  size = "md",
  showWordmark = true,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
}) {
  const box = {
    sm: "h-9 w-9 rounded-[0.65rem]",
    md: "h-10 w-10 rounded-xl",
    lg: "h-14 w-14 rounded-2xl",
  }[size];

  const glyph = { sm: 20, md: 22, lg: 32 }[size];

  const title = { sm: "text-sm", md: "text-[0.95rem]", lg: "text-lg" }[size];

  return (
    <span className="flex items-center gap-3">
      <span
        className={`flex ${box} shrink-0 items-center justify-center bg-brand-900 text-accent-300 shadow-[0_2px_10px_rgb(12_38_33/0.22)]`}
      >
        <CompassRose size={glyph} />
      </span>

      {showWordmark ? (
        <span className="leading-none">
          <span
            className={`block ${title} font-extrabold tracking-tight text-brand-950`}
          >
            MISI NUSANTARA
          </span>
          <span className="eyebrow mt-0.5 block text-brand-700">
            Akademi Petualang
          </span>
        </span>
      ) : null}
    </span>
  );
}
