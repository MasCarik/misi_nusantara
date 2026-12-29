import type { ReactNode } from "react";

/**
 * Ornamen sudut bergaya geometris Nusantara (terinspirasi motif kawung)
 * untuk memberi karakter game edukasi tanpa mengganggu keterbacaan teks.
 */
export function NusantaraCornerOrnament({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle
        cx="100"
        cy="20"
        r="52"
        stroke="currentColor"
        strokeOpacity="0.12"
        strokeWidth="1.5"
        strokeDasharray="4 6"
      />
      <circle
        cx="100"
        cy="20"
        r="34"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
      <path
        d="M100 0C100 11 89 20 78 20C89 20 100 29 100 40C100 29 111 20 122 20C111 20 100 11 100 0Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </svg>
  );
}

export function ArchipelagoMapBackdrop() {
  return (
    <svg
      viewBox="0 0 800 360"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Topographic contour rings */}
      <path
        d="M-40 290 C 120 220, 240 320, 410 240 C 560 170, 680 250, 840 160"
        stroke="#efe7d2"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M-20 330 C 160 255, 290 345, 450 270 C 600 200, 710 270, 850 205"
        stroke="#efe7d2"
        strokeOpacity="0.14"
        strokeWidth="1.2"
      />
      {/* Dashed expedition sea route */}
      <path
        d="M70 275 Q 210 190, 355 215 T 625 135"
        stroke="#e4bf70"
        strokeOpacity="0.48"
        strokeWidth="2"
        strokeDasharray="6 8"
      />
      {/* Island waypoints */}
      <circle cx="70" cy="275" r="4.5" fill="#e4bf70" fillOpacity="0.7" />
      <circle cx="355" cy="215" r="4.5" fill="#e4bf70" fillOpacity="0.7" />
      <circle cx="625" cy="135" r="5.5" fill="#e4bf70" fillOpacity="0.9" />
    </svg>
  );
}

/** Peta kepulauan Indonesia sebagai watermark rute Sabang–Merauke. */
export function IndonesiaMapBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden bg-center bg-no-repeat opacity-75 md:block"
      style={{
        backgroundImage: "url('/maps/indonesia-natural-earth.svg')",
        backgroundSize: "100% 100%",
      }}
    />
  );
}
export function AdventureMapCanvas() {
  return (
    <svg
      viewBox="0 0 1000 520"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-emerald-900/15 dark:text-amber-300/15"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Subtle cartography grid */}
      <path
        d="M0 130H1000M0 260H1000M0 390H1000M250 0V520M500 0V520M750 0V520"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 8"
      />
      {/* Topographic island contours */}
      <ellipse
        cx="220"
        cy="140"
        rx="165"
        ry="85"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <ellipse
        cx="780"
        cy="380"
        rx="185"
        ry="95"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Expedition trail connecting Pos 01 -> 02 -> 03 -> 04 */}
      <path
        d="M170 135 C 340 85, 580 185, 760 135 C 860 110, 260 350, 210 385 C 165 415, 580 340, 790 390"
        stroke="#d97706"
        strokeOpacity="0.32"
        strokeWidth="2.5"
        strokeDasharray="8 8"
      />
      <circle cx="170" cy="135" r="6" fill="#d97706" fillOpacity="0.45" />
      <circle cx="760" cy="135" r="6" fill="#d97706" fillOpacity="0.45" />
      <circle cx="210" cy="385" r="6" fill="#d97706" fillOpacity="0.45" />
      <circle cx="790" cy="390" r="7" fill="#d97706" fillOpacity="0.6" />
    </svg>
  );
}

/**
 * Medali kompas Nusantara berlapis untuk Hero utama.
 */
export function ExplorerMedallion() {
  return (
    <div className="animate-float-slow relative flex h-60 w-60 items-center justify-center rounded-[2.25rem] border border-amber-200/25 bg-gradient-to-b from-emerald-800/70 to-emerald-950/85 p-6 shadow-2xl shadow-black/35 md:h-72 md:w-72">
      <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="goldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f5c15d" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Outer orbital ring & degree ticks */}
        <circle
          cx="120"
          cy="120"
          r="106"
          fill="none"
          stroke="#f5c15d"
          strokeOpacity="0.25"
          strokeWidth="1.5"
          strokeDasharray="3 7"
        />
        <circle
          cx="120"
          cy="120"
          r="88"
          fill="none"
          stroke="#a7f3d0"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <circle
          cx="120"
          cy="120"
          r="66"
          fill="#071f19"
          fillOpacity="0.55"
          stroke="#f5c15d"
          strokeOpacity="0.18"
          strokeWidth="1"
        />

        {/* Cardinal diamond points */}
        <polygon
          points="120,22 134,106 218,120 134,134 120,218 106,134 22,120 106,106"
          fill="url(#goldStar)"
        />
        {/* Inner counter-star */}
        <polygon
          points="120,52 129,111 188,120 129,129 120,188 111,129 52,120 111,111"
          fill="#0b2c24"
        />
        {/* Subtle 45-degree secondary rays */}
        <polygon
          points="66,66 114,110 120,120 110,114"
          fill="#fde68a"
          fillOpacity="0.45"
        />
        <polygon
          points="174,174 126,130 120,120 130,126"
          fill="#d97706"
          fillOpacity="0.55"
        />
        <polygon
          points="174,66 130,114 120,120 126,110"
          fill="#fde68a"
          fillOpacity="0.35"
        />
        <polygon
          points="66,174 110,126 120,120 114,130"
          fill="#d97706"
          fillOpacity="0.45"
        />

        {/* Center jewel */}
        <circle
          cx="120"
          cy="120"
          r="12"
          fill="#fef3c7"
          stroke="#0b2c24"
          strokeWidth="4"
        />
        <circle cx="120" cy="120" r="4" fill="#d97706" />
      </svg>

      <span className="absolute -bottom-3 rounded-full border border-amber-300/45 bg-[#0b2c24] px-4 py-1 text-[11px] font-extrabold tracking-[0.2em] text-amber-300 shadow-lg">
        EXPLORER HUB
      </span>
    </div>
  );
}

export function HudBadgeIcon({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "emerald" | "amber" | "orange";
}) {
  const styles = {
    emerald:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700/40",
    amber:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-700/40",
    orange:
      "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300 dark:border-orange-700/40",
  }[tone];

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${styles}`}
    >
      {children}
    </div>
  );
}

export function LevelShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function XpSparkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="12 2 14.9 8.6 22 9.3 16.6 14 18.2 21 12 17.3 5.8 21 7.4 14 2 9.3 9.1 8.6 12 2" />
    </svg>
  );
}

export function CoinTokenIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.5h5a1.5 1.5 0 0 1 0 3h-5a1.5 1.5 0 0 0 0 3h5" />
    </svg>
  );
}

export function TrophyCrestIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

/**
 * Ikon pelajar laki-laki dengan topi petualang, lencana kompas, dan kerah seragam.
 */
export function MaleExplorerStudentIcon({
  className = "h-11 w-11",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-label="Pelajar Petualang Laki-laki"
    >
      <circle cx="24" cy="24" r="22" fill="#d6f2e4" />
      {/* Uniform shoulders + explorer scarf */}
      <path d="M10 43c2-7 8-10 14-10s12 3 14 10" fill="#144d3e" />
      <path d="M19 33l5 5 5-5" fill="#ffffff" />
      <path d="M17 34l7 6 7-6" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Face */}
      <circle cx="24" cy="23" r="8" fill="#f7cfa8" />
      <circle cx="21.2" cy="22.8" r="1.1" fill="#122822" />
      <circle cx="26.8" cy="22.8" r="1.1" fill="#122822" />
      <path d="M21.8 26.2c1.3 1.1 3.1 1.1 4.4 0" stroke="#9a5b32" strokeWidth="1.5" strokeLinecap="round" />
      {/* Explorer hat */}
      <path d="M13 17.5c0-5 5-8.5 11-8.5s11 3.5 11 8.5H13Z" fill="#b45309" />
      <rect x="11" y="16.5" width="26" height="3" rx="1.5" fill="#d97706" />
      <circle cx="24" cy="13.5" r="2" fill="#fde68a" />
    </svg>
  );
}

/**
 * Ikon pelajar perempuan dengan topi petualang, lencana kompas, syal, dan kerah seragam.
 */
export function FemaleExplorerStudentIcon({
  className = "h-11 w-11",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-label="Pelajar Petualang Perempuan"
    >
      <circle cx="24" cy="24" r="22" fill="#fef3c7" />
      {/* Hair back */}
      <path d="M14 21c0-6 4.5-10 10-10s10 4 10 10v11H14V21Z" fill="#2f2a22" />
      {/* Uniform shoulders + explorer scarf */}
      <path d="M10 43c2-7 8-10 14-10s12 3 14 10" fill="#144d3e" />
      <path d="M19 33l5 5 5-5" fill="#ffffff" />
      <path d="M17 34l7 6 7-6" stroke="#d95d43" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Face */}
      <circle cx="24" cy="23.5" r="7.8" fill="#f7cfa8" />
      <circle cx="21.3" cy="23.2" r="1.1" fill="#122822" />
      <circle cx="26.7" cy="23.2" r="1.1" fill="#122822" />
      <path d="M21.8 26.6c1.3 1.1 3.1 1.1 4.4 0" stroke="#9a5b32" strokeWidth="1.5" strokeLinecap="round" />
      {/* Explorer hat */}
      <path d="M14 17c0-4.6 4.5-8 10-8s10 3.4 10 8H14Z" fill="#0f3d30" />
      <rect x="12" y="16" width="24" height="2.8" rx="1.4" fill="#177a5a" />
      <circle cx="24" cy="13.2" r="2" fill="#fcd34d" />
    </svg>
  );
}

/** Ikon detail Rumah Gadang — multi-gonjong, anjuang, ukiran, dan tangga. */
export function RumahGadangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gadangRoof" x1="80" y1="12" x2="80" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity=".42" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".12" />
        </linearGradient>
        <pattern id="gadangCarving" width="16" height="12" patternUnits="userSpaceOnUse">
          <path d="M1 6c3-5 7-5 9 0s6 5 8 0M5 11c2-3 5-3 6 0M8 1v2" stroke="currentColor" strokeOpacity=".32" strokeWidth=".8" fill="none" />
        </pattern>
      </defs>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 129h136M20 134h120" strokeOpacity=".45" strokeWidth="1.5" />
        {/* Bubungan berlapis dengan lima gonjong yang melengkung ke langit. */}
        <path d="M8 65c10-3 17-10 22-24l5-17 5 15c5 15 12 23 22 25 7-7 11-17 14-31l4-20 5 20c4 15 9 25 17 31 10-5 15-14 19-29l4-16 5 18c4 13 10 21 19 24l-7 14c-10 1-19-3-27-10-8 9-17 12-27 8-9 9-18 10-28 4-10 8-20 8-29 1-8 6-17 8-26 5L8 65Z" fill="url(#gadangRoof)" strokeWidth="2.6" />
        <path d="M13 65c10-2 17-9 22-22m-17 28c11 0 19-5 26-13m91-13c5 13 12 20 22 22m-30 2c-8 8-17 12-27 10M34 49c8 11 18 18 30 21m62-20c-7 10-16 17-28 21" strokeWidth="1.35" />
        {/* Susunan sirap pada bidang atap. */}
        <path d="M24 61c8-4 12-10 15-17m-8 22c7-2 12-6 17-11m-3 14c6-2 11-5 16-9m13-27c4 12 9 21 17 28m-12-40c4 13 10 23 18 31m11 5c7-4 12-10 15-18m-8 22c7-3 12-7 17-13" strokeWidth="1" strokeOpacity=".8" />
        <path d="M20 76q60 13 120 0v38H20V76Z" fill="currentColor" fillOpacity=".12" strokeWidth="2.3" />
        <path d="M23 82q57 12 114 0v24H23V82Z" fill="url(#gadangCarving)" strokeWidth=".8" />
        <path d="M21 78q59 13 118 0M23 107q57 8 114 0" strokeWidth="1.5" />
        {/* Anjuang pada kedua ujung dan panel ukiran fasad. */}
        <path d="M14 86h12v18H14zm120 0h12v18h-12z" fill="currentColor" fillOpacity=".16" strokeWidth="1.5" />
        <path d="M29 85h17v17H29zm88 0h17v17h-17z" fill="currentColor" fillOpacity=".08" strokeWidth="1.25" />
        <path d="m37.5 87 6 6.5-6 6.5-6-6.5 6-6.5Zm85 0 6 6.5-6 6.5-6-6.5 6-6.5Z" strokeWidth="1.15" />
        <path d="M52 104V91c0-8 6-13 12-13s12 5 12 13v13" fill="currentColor" fillOpacity=".2" strokeWidth="2" />
        <path d="M57 104V92c0-5 3-8 7-8s7 3 7 8v12m-7-18v18m-6-8h12" strokeWidth="1.2" />
        <circle cx="64" cy="91" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="74" cy="91" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="86" cy="91" r="1.1" fill="currentColor" stroke="none" />
        <circle cx="96" cy="91" r="1.1" fill="currentColor" stroke="none" />
        {/* Kolong rumah panggung, balok pengikat, dan tangga tengah. */}
        <path d="M20 114h120m-112 5h104M29 114v13m16-13v13m16-13v13m38-13v13m16-13v13m16-13v13" strokeWidth="2" />
        <path d="M66 115h28l4 5H62l4-5Zm-4 5h36l4 5H58l4-5Zm-4 5h44l4 5H54l4-5Z" fill="currentColor" fillOpacity=".17" strokeWidth="1.5" />
        <path d="M39 70v7m21-4v8m40-8v8m21-11v7m-82 43v12m12-12v12m58-12v12m12-12v12" strokeWidth="1.5" />
        {/* Pucuk rebung di puncak dan sulur di pangkal fasad. */}
        <path d="m30 32 5-8 5 8m-8-2 3-5 3 5m39-37 5-9 5 9m-8-3 3-5 3 5m34 31 5-8 5 8m-8-3 3-5 3 5" strokeWidth="1" />
        <path d="M27 109c5-5 9-5 13 0s8 5 12 0m56 0c5-5 9-5 13 0s8 5 12 0" strokeWidth="1.1" />
      </g>
    </svg>
  );
}
/** Ikon detail Gunungan Wayang — kayon, pohon hayat, fauna, dan gapura. */
export function GununganWayangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gununganBody" x1="80" y1="8" x2="80" y2="151" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity=".35" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Siluet kayon dengan pucuk api, bahu melebar, dan kaki berundak. */}
        <path d="M80 7c-6 17-15 28-29 40C31 65 20 84 23 105c3 20 21 36 47 47h20c26-11 44-27 47-47 3-21-8-40-28-58C95 35 86 24 80 7Z" fill="url(#gununganBody)" strokeWidth="2.5" />
        <path d="M80 15c-7 16-16 25-29 37-17 16-25 32-22 50 3 17 19 31 42 41m18-128c7 16 16 25 29 37 17 16 25 32 22 50-3 17-19 31-42 41" strokeWidth="1.2" />
        <path d="M80 20c-5 11-12 20-24 30-15 13-21 27-19 41 2 15 17 27 36 37m14-108c5 11 12 20 24 30 15 13 21 27 19 41-2 15-17 27-36 37" strokeWidth=".8" strokeDasharray="2 3" />
        {/* Cakra/pusaka di pucuk dan sulur penjaga. */}
        <circle cx="80" cy="34" r="10" fill="currentColor" fillOpacity=".12" strokeWidth="1.6" />
        <circle cx="80" cy="34" r="4" fill="currentColor" strokeWidth="1.2" />
        <path d="M80 19v5m-3-2 3-4 3 4M70 34h-5m25 0h5m-13-13v4" strokeWidth="1.1" />
        <path d="M51 48c6-2 11 0 15 5-5 0-8 3-10 7m53-12c-6-2-11 0-15 5 5 0 8 3 10 7" strokeWidth="1.4" />
        {/* Pohon hayat / kalpataru, cabang bertingkat, daun, dan bunga. */}
        <path d="M80 48v66m0-49c-10 0-19-5-26-15m26 15c10 0 19-5 26-15M80 77c-14 0-25-7-34-19m34 19c14 0 25-7 34-19M80 93c-16 0-30-8-40-21m40 21c16 0 30-8 40-21M80 108c-10 7-18 15-22 24m22-24c10 7 18 15 22 24" strokeWidth="2" />
        <path d="m53 49 5 5-5 5-5-5 5-5Zm54 0 5 5-5 5-5-5 5-5ZM43 64l5 5-5 5-5-5 5-5Zm74 0 5 5-5 5-5-5 5-5ZM39 83l5 4-5 4-5-4 5-4Zm82 0 5 4-5 4-5-4 5-4Z" fill="currentColor" fillOpacity=".2" strokeWidth="1" />
        {/* Sepasang burung di dahan atas. */}
        <path d="M45 58c5-6 11-7 17-2l-5 1 4 5-8-2-5 4-1-5-6-1Zm70 0c-5-6-11-7-17-2l5 1-4 5 8-2 5 4 1-5 6-1Z" fill="currentColor" fillOpacity=".2" strokeWidth="1.2" />
        <circle cx="53" cy="58" r=".9" fill="currentColor" stroke="none" />
        <circle cx="107" cy="58" r=".9" fill="currentColor" stroke="none" />
        {/* Sepasang satwa penjaga menghadap pohon hayat. */}
        <path d="M35 91c4-5 10-7 16-5l6 4 8-1 5 5-4 4-7-1-3 7h-4l1-7-5-2-3 7h-4l1-8-5-3-4 1 2-5Zm90 0c-4-5-10-7-16-5l-6 4-8-1-5 5 4 4 7-1 3 7h4l-1-7 5-2 3 7h4l-1-8 5-3 4 1-2-5Z" fill="currentColor" fillOpacity=".16" strokeWidth="1.4" />
        <path d="M41 89l3 2m75-2-3 2M52 87l2-4m52 4-2-4M47 99l-2 5m70-5 2 5" strokeWidth="1" />
        <circle cx="59" cy="92" r=".9" fill="currentColor" stroke="none" />
        <circle cx="101" cy="92" r=".9" fill="currentColor" stroke="none" />
        {/* Gapura, nyala, air, dan akar pohon pada kaki gunungan. */}
        <path d="M52 130v-11c0-9 11-15 28-15s28 6 28 15v11m-46 0v-10c0-5 7-9 18-9s18 4 18 9v10M59 130h42m-53 5h64m-52 6h40" strokeWidth="1.7" />
        <path d="M74 130v-10c0-4 2-7 6-7s6 3 6 7v10m-6-15v15M56 117l-5-4m53 4 5-4M61 144c5-4 10-4 15 0s10 4 15 0 10-4 15 0" strokeWidth="1.1" />
        <path d="M80 98c-4-5-5-9 0-14 5 5 4 9 0 14Z" fill="currentColor" fillOpacity=".3" strokeWidth="1" />
        <path d="M80 132v10m-5-5 5-5 5 5" strokeWidth="1.2" />
      </g>
    </svg>
  );
}
/** Ikon detail Tongkonan (Toraja / Sulawesi). */
export function TongkonanIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Atap perahu bertanduk dengan tiga lapis sirap dan ujung menjulang */}
        <path d="M5 40c13 13 24 17 36 8 9-7 14-19 23-26 9 7 14 19 23 26 12 9 23 5 36-8l-7 22c-12 15-25 18-39 9-5-3-10-9-13-13-3 4-8 10-13 13-14 9-27 6-39-9L5 40Z" fill="currentColor" fillOpacity=".2" strokeWidth="2.3" />
        <path d="M10 43c12 12 21 13 32 6 9-6 14-18 22-24 8 6 13 18 22 24 11 7 20 6 32-6M13 49c11 9 20 10 30 4m72-4c-11 9-20 10-30 4M20 57c10 9 20 11 31 5m26 0c11 6 21 4 31-5" strokeWidth="1.2" />
        <path d="M28 66 64 52l36 14v33H28V66Z" fill="currentColor" fillOpacity=".11" strokeWidth="2.2" />
        <path d="m36 67 28-11 28 11M32 72h64m-58 5h52" strokeWidth="1.5" />
        {/* Ukiran pa'barre allo pada badan, tanduk kerbau dan bukaan rumah */}
        <path d="M43 68c-5-9-12-12-20-9 4 8 10 13 20 14m42-5c5-9 12-12 20-9-4 8-10 13-20 14" fill="currentColor" fillOpacity=".16" strokeWidth="1.5" />
        <path d="m50 71 7-5 7 5 7-5 7 5v7H50v-7Z" fill="currentColor" fillOpacity=".16" strokeWidth="1.3" />
        <path d="m57 72 7-6 7 6-7 6-7-6Zm-20 8 5 4-5 4-5-4 5-4Zm54 0 5 4-5 4-5-4 5-4Z" strokeWidth="1.3" />
        <path d="M53 99V86c0-7 5-11 11-11s11 4 11 11v13" fill="currentColor" fillOpacity=".17" strokeWidth="1.9" />
        <path d="M58 99V87c0-4 2-7 6-7s6 3 6 7v12m-6-18v18m-6-8h12" strokeWidth="1.15" />
        <path d="M35 99v14m14-14v14m30-14v14m14-14v14M25 99h78m-70 16h62M45 83v10m38-10v10" strokeWidth="2" />
        <path d="M47 108h34m-41 4h48m-27-14v15" strokeWidth="1.2" />
        {/* Tiang penyangga dan detail tepi atap */}
        <path d="m12 43 7 6m97-6-7 6M64 24v-8m-6 8 6-6 6 6m-5 1 5 5-6 5-5-5 6-5Z" strokeWidth="1.5" />
        <circle cx="64" cy="29" r="1.8" fill="currentColor" />
      </g>
    </svg>
  );
}

/** Ikon detail Perisai Talawang (Dayak / Kalimantan). */
export function TamengDayakIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Bilah kayu memanjang dan bingkai anyaman rotan */}
        <path d="M64 6c-14 9-28 14-44 18v40c0 26 16 45 44 59 28-14 44-33 44-59V24C92 20 78 15 64 6Z" fill="currentColor" fillOpacity=".16" strokeWidth="2.5" />
        <path d="M64 13c-12 7-24 12-37 15v36c0 21 13 38 37 50 24-12 37-29 37-50V28c-13-3-25-8-37-15Z" strokeWidth="1.5" />
        <path d="M64 19c-10 6-20 10-31 13v31c0 19 10 33 31 45 21-12 31-26 31-45V32c-11-3-21-7-31-13Z" strokeWidth=".9" strokeDasharray="2 3" />
        {/* Silang rotan dan simpul di sisi-sisinya */}
        <path d="M34 38 94 81M94 38 34 81M37 31l54 58M91 31 37 89M64 23v79" strokeWidth="1.15" />
        <path d="m34 38 5-4 5 7-5 4-5-7Zm60 0-5-4-5 7 5 4 5-7ZM34 81l5-4 5 7-5 4-5-7Zm60 0-5-4-5 7 5 4 5-7Z" fill="currentColor" fillOpacity=".25" strokeWidth="1.1" />
        {/* Motif aso bergaya pahatan di pusat talawang */}
        <path d="m64 31 18 15-6 9 7 7-19 18-19-18 7-7-6-9 18-15Z" fill="currentColor" fillOpacity=".18" strokeWidth="1.8" />
        <path d="m64 38 11 9-5 7 6 7-12 11-12-11 6-7-5-7 11-9Z" strokeWidth="1.4" />
        <path d="M64 42v27m-13-22 13 7 13-7M51 61l13-7 13 7M46 54c-5-1-9 1-12 5 5 3 10 3 15 1m33-6c5-1 9 1 12 5-5 3-10 3-15 1" strokeWidth="1.35" />
        <circle cx="64" cy="55" r="2.5" fill="currentColor" strokeWidth="1" />
        {/* Pucuk, matahari, dan pita geometri di bagian bawah */}
        <path d="M64 81 45 92l19 11 19-11-19-11Zm0 5 10 6-10 6-10-6 10-6Zm-10 14 10 6 10-6m-28-9-7 7 7 6m35-13 7 7-7 6" strokeWidth="1.6" />
        <path d="m64 14 4 6-4 6-4-6 4-6Zm-22 9 3 4-3 4-3-4 3-4Zm44 0 3 4-3 4-3-4 3-4Z" fill="currentColor" fillOpacity=".26" strokeWidth="1" />
        <path d="M52 109h24m-17 4h10" strokeWidth="1.3" />
      </g>
    </svg>
  );
}
