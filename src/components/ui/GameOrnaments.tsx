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
    <svg
      viewBox="0 0 1200 440"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden h-full w-full opacity-35 md:block"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="indonesiaIslandFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d7f3e7" stopOpacity=".28" />
          <stop offset="100%" stopColor="#7cc8bf" stopOpacity=".08" />
        </linearGradient>
      </defs>

      <g
        fill="url(#indonesiaIslandFill)"
        stroke="#dcf8ee"
        strokeOpacity=".48"
        strokeWidth="1.4"
        strokeLinejoin="round"
      >
        {/* Sumatra */}
        <path d="M164 61c17-7 33 2 39 17l-3 18 13 15 2 21 14 18 5 20 17 18 8 22 15 16 7 20-8 17-17 13-11-8-8-18-14-9-6-19-13-10-7-19-13-13-7-18-13-12-4-17-11-13-4-17-9-12 1-13 7-11 10-8Z" />
        <path d="m270 245 15-5 12 8 2 12-12 8-13-5-6-9 2-9Z" />
        <path d="m303 265 12-4 10 7-2 10-13 4-8-7 1-10Z" />

        {/* Jawa and Bali */}
        <path d="M302 315c22-7 43 0 64 2l35-1 30 6 22 1 13 5-16 7-27-2-29-4-31 4-30-3-23 4-15-7 7-12Z" />
        <path d="m472 329 12-3 7 5-7 5-11-2-1-5Z" />

        {/* Nusa Tenggara */}
        <path d="m496 335 18-5 18 4 8 6-14 5-19-2-11-4Z" />
        <path d="m534 343 18-7 25 1 11 5-14 6-24 1-14-3Z" />
        <path d="m583 344 21-7 27 2 12 6-17 6-26-1-17-3Z" />
        <path d="m551 366 18-5 17 5-9 8-17 1-9-4Z" />

        {/* Kalimantan */}
        <path d="M449 105c17-15 39-20 60-14l18 10 21-1 18 13 3 20 15 15-4 20-13 13-2 22-16 12-7 20-17 5-13-12-18 4-11-14-18-4-7-17-17-11-5-19-13-15 2-19 11-13-1-13 7-12-3-13 10-7Z" />

        {/* Sulawesi */}
        <path d="m650 155 14-13 10-24 12-4 7 15-7 25 10 12 19-4 21-16 18 1-5 13-23 15-22 9 17 14 24 5 15 15-9 10-20-9-21-10-11 3 7 22-5 17-12-6-8-25-12-16-15 5-8 24-12 10-8-9 9-24 1-15-14-2-15 15-13 4-4-12 18-20 18-10-3-13 2-15Z" />
        <path d="m697 217 10 3 8 14-3 16-8 7-6-14-1-14Z" />

        {/* Maluku and small island chains */}
        <path d="m775 184 13-8 8 5-6 12-12 2-3-11Z" />
        <path d="m793 212 15-7 13 5-4 11-16 3-8-5Z" />
        <path d="m778 245 18-8 17 4 8 10-15 6-19-2-9-5Z" />
        <path d="m824 274 10-4 8 6-6 8-10-2-2-8Z" />
        <path d="m846 293 9-4 7 5-5 7-9-2-2-6Z" />

        {/* Papua */}
        <path d="M858 193c20-12 39-19 60-17l16 9 18-10 21 3 20-14 20 3 20-8 20 7 18-2 16 11-5 15-18 8-14 17-18 12-14 22-18 5-13 18-18 9-18 20-16 2-14-16-18-4-15-14-17-6-17-15-18-6-16-15-17-10-14-17 1-16 13-9Z" />
      </g>

      {/* Rute ekspedisi dari ujung barat Sumatra menuju Merauke. */}
      <path
        d="M164 70C190 143 257 239 321 291S477 337 568 343s153-36 212-70 123-26 174-26 102 18 156 27"
        stroke="#d8fa72"
        strokeOpacity=".72"
        strokeWidth="2.2"
        strokeDasharray="5 9"
        strokeLinecap="round"
      />
      <g fill="#d8fa72" stroke="#153b43" strokeWidth="2">
        <circle cx="164" cy="70" r="6" />
        <circle cx="321" cy="291" r="4.5" />
        <circle cx="568" cy="343" r="4.5" />
        <circle cx="780" cy="273" r="4.5" />
        <circle cx="1110" cy="274" r="6" />
      </g>
      <g
        fill="#e8f7ef"
        fontFamily="system-ui, sans-serif"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.5"
      >
        <text x="116" y="53">SABANG</text>
        <text x="1050" y="301">MERAUKE</text>
      </g>
    </svg>
  );
}

/**
 * Latar peta kartografi untuk seksi Peta Petualangan (rute ekspedisi 4 pos).
 */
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
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {/* Atap gonjong bertingkat */}
      <path
        d="M3 10.5c2.5 4 6.5 5.5 13 5.5s10.5-1.5 13-5.5c-2.5 1.5-5 .5-6.5-2.5-1.5 2.8-4 4-6.5 4s-5-1.2-6.5-4C8 11 5.5 12 3 10.5Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Badan rumah */}
      <rect x="7" y="16" width="18" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      {/* Pintu & jendela ukir */}
      <path d="M13.5 26v-5.5a2.5 2.5 0 0 1 5 0V26" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.6" />
      <rect x="9.5" y="18.5" width="2.2" height="3" rx="0.5" fill="currentColor" />
      <rect x="20.3" y="18.5" width="2.2" height="3" rx="0.5" fill="currentColor" />
      {/* Puncak mahkota */}
      <circle cx="16" cy="9.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** Ikon detail Gunungan Wayang (Jawa). */
export function GununganWayangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 3C11 9.5 7.5 16 7.5 23h17C24.5 16 21 9.5 16 3Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Sulur & pohon hayat */}
      <path d="M16 7v16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 14c-2.5 0-4-1.5-4.5-3M16 14c2.5 0 4-1.5 4.5-3M16 18.5c-3 0-4.8-1.5-5.5-3M16 18.5c3 0 4.8-1.5 5.5-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="10.5" r="1.5" fill="currentColor" />
      <path d="M10 26.5h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Ikon detail Tongkonan (Toraja / Sulawesi). */
export function TongkonanIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.5 9c5.5 5.2 21.5 5.2 27 0l-4 7.5H6.5L2.5 9Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Tiang & badan panggung */}
      <rect x="8.5" y="16.5" width="15" height="6" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10 22.5v5M16 22.5v5M22 22.5v5M6.5 27.5h19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {/* Ornamen ukiran depan */}
      <circle cx="16" cy="19.5" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Ikon detail Perisai Talawang (Dayak / Kalimantan). */
export function TamengDayakIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 3l8 4.5v17L16 29l-8-4.5v-17L16 3Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M16 6.5l5 3v13l-5 3-5-3v-13l5-3Z" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
      <circle cx="16" cy="16" r="3" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 8v5M16 19v5M10.5 16H13M19 16h2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
