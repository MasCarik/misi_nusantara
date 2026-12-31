import Image from "next/image";

/**
 * Lambang kompas berilustrasi untuk identitas produk.
 *
 * Sebelumnya lambang ini adalah emoji kompas di dalam kotak berwarna.
 * Emoji dirender berbeda di setiap sistem operasi — Windows, macOS, Android,
 * dan iOS masing-masing punya gaya sendiri — sehingga identitas produk
 * berubah-ubah tergantung perangkat pengguna. Aset terpasang selalu sama.
 */
export function Logo({
  size = "md",
  showWordmark = true,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
}) {
  const box = {
    sm: "h-10 w-10 rounded-[0.9rem]",
    md: "h-12 w-12 rounded-[1rem]",
    lg: "h-16 w-16 rounded-[1.25rem]",
  }[size];

  const glyph = { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-14 w-14" }[size];

  const title = { sm: "text-sm", md: "text-[0.95rem]", lg: "text-lg" }[size];

  return (
    <span className="flex items-center gap-3">
      <span
        className={`relative flex ${box} shrink-0 items-center justify-center overflow-hidden border border-[#ecc267]/55 bg-[radial-gradient(circle_at_32%_22%,#27644f_0%,#123c31_50%,#08251f_100%)] text-[#ecc267] shadow-[0_6px_18px_rgb(12_38_33/0.24),inset_0_1px_0_rgb(255_255_255/0.18)]`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-[3px] rounded-[inherit] border border-white/10" />
        <Image
          src="/brand/compass-medallion.webp"
          alt=""
          aria-hidden="true"
          width={128}
          height={128}
          className={`relative z-10 object-contain ${glyph}`}
        />
      </span>

      {showWordmark ? (
        <span className="leading-none">
          <span
            className={`block ${title} font-black tracking-[-0.045em] text-brand-950`}
          >
            MISI NUSANTARA
          </span>
          <span className="eyebrow mt-1 block text-brand-700">
            Akademi Petualang
          </span>
        </span>
      ) : null}
    </span>
  );
}
