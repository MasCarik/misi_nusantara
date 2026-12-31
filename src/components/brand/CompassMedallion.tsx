import Image from "next/image";

/** Hero emblem built from the same premium compass used by the main logo. */
export function CompassMedallion() {
  return (
    <div className="animate-float-slow relative flex h-60 w-60 items-center justify-center rounded-[2.25rem] border border-amber-200/30 bg-[radial-gradient(circle_at_50%_42%,rgba(34,112,81,.92),rgba(5,48,39,.97)_72%)] p-4 shadow-[0_28px_65px_rgba(0,0,0,.4),inset_0_1px_0_rgba(255,255,255,.13)] md:h-72 md:w-72 md:p-5">
      <span aria-hidden="true" className="pointer-events-none absolute inset-5 rounded-full border border-amber-200/15" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-10 rounded-full bg-amber-200/10 blur-2xl" />
      <Image
        src="/brand/compass-medallion.webp"
        alt=""
        aria-hidden="true"
        width={768}
        height={768}
        className="relative z-10 h-full w-full object-contain drop-shadow-[0_16px_18px_rgba(0,0,0,.34)]"
      />
      <span className="absolute -bottom-3 z-20 rounded-full border border-amber-300/55 bg-gradient-to-b from-[#123d31] to-[#07271f] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-[#d8fa72] shadow-[0_8px_20px_rgba(0,0,0,.28)]">
        PUSAT EKSPEDISI
      </span>
    </div>
  );
}
