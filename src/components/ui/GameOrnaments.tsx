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

/** Ikon detail Rumah Gadang (Minangkabau / Sumatra). */
export function RumahGadangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gadangRoof" x1="64" y1="12" x2="64" y2="67" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity=".34" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".1" />
        </linearGradient>
        <pattern id="gadangWall" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0l5 5-5 5L0 5Z" fill="currentColor" fillOpacity=".1" />
        </pattern>
      </defs>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Sepasang gonjong dan bubungan utama dengan susunan sirap */}
        <path d="M5 47c13-1 23-11 29-31 3-10 4-16 5-17 5 25 12 40 25 47 13-7 20-22 25-47 1 1 2 7 5 17 6 20 16 30 29 31l-8 17c-16 1-29-5-39-15L64 57 52 49C42 59 29 65 13 64L5 47Z" fill="url(#gadangRoof)" strokeWidth="2.4" />
        <path d="M11 49c13-2 22-11 28-27M16 54c13-1 21-6 28-15M117 49c-13-2-22-11-28-27M112 54c-13-1-21-6-28-15M42 37c5 9 12 15 22 20 10-5 17-11 22-20" strokeWidth="1.35" />
        <path d="m25 57 8-3m62 0 8 3M54 49l10 7 10-7" strokeWidth="1.2" />
        <path d="M18 68q46 12 92 0v36H18V68Z" fill="currentColor" fillOpacity=".12" strokeWidth="2.2" />
        <path d="M20 72q44 10 88 0" strokeWidth="2" />
        <path d="M24 76v27m80-27v27M35 78v25m58-25v25M47 80v23m34-23v23" strokeWidth="1.4" />
        {/* Papan ukir pucuak rabuang, jendela, dan pintu rumah gadang */}
        <path d="M27 81h13v13H27zM88 81h13v13H88z" fill="currentColor" fillOpacity=".08" strokeWidth="1.3" />
        <path d="m33.5 83 4.5 4.5-4.5 4.5-4.5-4.5 4.5-4.5Zm61 0 4.5 4.5-4.5 4.5-4.5-4.5 4.5-4.5Z" strokeWidth="1.2" />
        <path d="M53 104V88c0-6 5-10 11-10s11 4 11 10v16" fill="currentColor" fillOpacity=".18" strokeWidth="2" />
        <path d="M57 103V89c0-4 3-7 7-7s7 3 7 7v14M64 84v19m-8-8h16" strokeWidth="1.2" />
        <path d="M13 106h102m-94 5h86M30 104v8m68-8v8M42 104v8m44-8v8M58 104v8m12-8v8" strokeWidth="2" />
        <path d="M53 65h22l-3 5H56l-3-5Zm5 5h12v4H58z" fill="currentColor" fillOpacity=".18" strokeWidth="1.2" />
        <circle cx="64" cy="13" r="2.7" fill="currentColor" />
      </g>
    </svg>
  );
}

/** Ikon detail Gunungan Wayang (Jawa). */
export function GununganWayangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gununganBody" x1="64" y1="8" x2="64" y2="119" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity=".3" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Kayon berlapis: pucuk, sayap sulur, dan bingkai ukiran */}
        <path d="M64 6c-5 15-12 22-24 33C25 53 17 68 19 83c2 15 14 28 31 39h28c17-11 29-24 31-39 2-15-6-30-21-44C76 28 69 21 64 6Z" fill="url(#gununganBody)" strokeWidth="2.4" />
        <path d="M64 15c-6 15-14 22-25 33-12 12-18 24-16 35 2 13 14 25 28 34m13-102c6 15 14 22 25 33 12 12 18 24 16 35-2 13-14 25-28 34" strokeWidth="1.1" />
        <path d="M64 13v12m-4-6 4-5 4 5M31 82c8-3 13-9 15-17 7 3 12 8 14 14m37 3c-8-3-13-9-15-17-7 3-12 8-14 14" strokeWidth="1.5" />
        <circle cx="64" cy="31" r="8" fill="currentColor" fillOpacity=".12" strokeWidth="1.5" />
        <circle cx="64" cy="31" r="3" fill="currentColor" strokeWidth="1" />
        {/* Pohon hayat dengan ranting bertingkat dan daun kawung */}
        <path d="M64 42v54m0-39c-8 0-15-5-20-13m20 13c8 0 15-5 20-13M64 68c-11 0-20-6-27-16m27 16c11 0 20-6 27-16M64 84c-13 0-24-7-32-17m32 17c13 0 24-7 32-17M64 91c-7 5-13 10-17 17m17-17c7 5 13 10 17 17" strokeWidth="1.9" />
        <path d="m43 43 5 5-5 5-5-5 5-5Zm42 0 5 5-5 5-5-5 5-5ZM36 59l5 5-5 5-5-5 5-5Zm56 0 5 5-5 5-5-5 5-5ZM33 77l5 4-5 4-5-4 5-4Zm62 0 5 4-5 4-5-4 5-4Z" fill="currentColor" fillOpacity=".19" strokeWidth="1.1" />
        <path d="M52 102c3-8 7-12 12-15 5 3 9 7 12 15M57 106h14m-23 7h32m-39 6h46" strokeWidth="1.6" />
        {/* Gapura kecil, api, dan sulur di kaki kayon */}
        <path d="M48 103v-7c0-8 7-13 16-13s16 5 16 13v7m-25 0v-8m18 8v-8M42 107h44" strokeWidth="1.7" />
        <path d="M56 63c2-4 5-6 8-8 3 2 6 4 8 8m-19 13c3-4 7-7 11-9 4 2 8 5 11 9" strokeWidth="1.1" />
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
