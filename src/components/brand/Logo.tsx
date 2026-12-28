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
    sm: "h-9 w-9 rounded-xl",
    md: "h-10 w-10 rounded-[0.9rem]",
    lg: "h-14 w-14 rounded-[1.15rem]",
  }[size];

  const glyph = { sm: 20, md: 22, lg: 32 }[size];

  const title = { sm: "text-sm", md: "text-[0.95rem]", lg: "text-lg" }[size];

  return (
    <span className="flex items-center gap-3">
      <span
        className={`flex ${box} shrink-0 items-center justify-center border border-accent-300/30 bg-gradient-to-b from-[#2b735b] via-[#14513f] to-[#09382c] text-[#f5ce70] shadow-[0_4px_14px_rgb(12_38_33/0.16)]`}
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
