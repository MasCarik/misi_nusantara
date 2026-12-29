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
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M8 48c15-1 25-14 31-37 5 20 12 33 25 40 13-7 20-20 25-40 6 23 16 36 31 37l-7 14c-13 3-27-1-38-10-4-3-7-6-11-11-4 5-7 8-11 11-11 9-25 13-38 10L8 48Z"
          fill="currentColor"
          fillOpacity="0.13"
          strokeWidth="2.6"
        />
        <path d="M17 52c14 2 25-3 35-12M111 52c-14 2-25-3-35-12" strokeWidth="1.8" />
        <path d="M19 61c11 3 25 1 36-5M109 61c-11 3-25 1-36-5" strokeWidth="1.8" />
        <path d="M25 68q39 10 78 0v31H25V68Z" fill="currentColor" fillOpacity="0.08" strokeWidth="2.4" />
        <path d="M24 71q40 10 80 0M33 74v25M95 74v25M43 76v23M85 76v23" strokeWidth="1.8" />
        <path d="m43 78 5 4-5 4-5-4 5-4Zm42 0 5 4-5 4-5-4 5-4Z" fill="currentColor" fillOpacity="0.16" strokeWidth="1.4" />
        <path d="M55 99V84a9 9 0 0 1 18 0v15" fill="currentColor" fillOpacity="0.12" strokeWidth="2.2" />
        <path d="M58 91h12M64 76v6M20 103h88M35 99v6M93 99v6M58 103v7M70 103v7" strokeWidth="2" />
        <path d="m64 51 4 4-4 4-4-4 4-4Z" fill="currentColor" fillOpacity="0.24" strokeWidth="1.5" />
        <circle cx="64" cy="18" r="2.5" fill="currentColor" strokeWidth="1" />
      </g>
    </svg>
  );
}

/** Ikon detail Gunungan Wayang (Jawa). */
export function GununganWayangIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M64 8c-7 17-17 25-27 35C25 55 19 68 21 82c2 15 14 27 29 37h28c15-10 27-22 29-37 2-14-4-27-16-39C81 33 71 25 64 8Z"
          fill="currentColor"
          fillOpacity="0.11"
          strokeWidth="2.6"
        />
        <path d="M64 19c-6 14-14 21-23 30-10 10-15 20-13 32 2 11 11 21 24 30M64 19c6 14 14 21 23 30 10 10 15 20 13 32-2 11-11 21-24 30" strokeWidth="1.5" />
        <circle cx="64" cy="28" r="5" fill="currentColor" fillOpacity="0.2" strokeWidth="1.8" />
        <path d="M64 39v57M64 53c-8 0-14-4-18-11M64 53c8 0 14-4 18-11M64 68c-10 0-18-5-23-13M64 68c10 0 18-5 23-13M64 83c-12 0-21-5-28-13M64 83c12 0 21-5 28-13" strokeWidth="2" />
        <path d="m46 42 5 5-5 5-5-5 5-5Zm36 0 5 5-5 5-5-5 5-5ZM41 58l5 5-5 5-5-5 5-5Zm46 0 5 5-5 5-5-5 5-5Z" fill="currentColor" fillOpacity="0.2" strokeWidth="1.3" />
        <path d="M47 98v-9c0-7 7-12 17-12s17 5 17 12v9M53 98V87m22 11V87M41 104h46M47 110h34" strokeWidth="2" />
        <path d="M56 59c3-4 5-6 8-7 3 1 5 3 8 7M54 74c4-5 7-7 10-8 3 1 6 3 10 8" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/** Ikon detail Tongkonan (Toraja / Sulawesi). */
export function TongkonanIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M8 42c12 14 22 18 34 9 8-6 13-18 22-24 9 6 14 18 22 24 12 9 22 5 34-9l-7 20c-11 14-24 17-37 8-5-4-9-9-12-13-3 4-7 9-12 13-13 9-26 6-37-8L8 42Z"
          fill="currentColor"
          fillOpacity="0.13"
          strokeWidth="2.6"
        />
        <path d="M15 47c12 12 20 13 29 6M113 47c-12 12-20 13-29 6M25 58c13 10 24 10 34 2M103 58C90 68 79 68 69 60" strokeWidth="1.6" />
        <path d="M30 68 64 55l34 13v28H30V68Z" fill="currentColor" fillOpacity="0.08" strokeWidth="2.2" />
        <path d="m41 68 23-9 23 9M38 73h52M43 78h42" strokeWidth="1.6" />
        <path d="M43 71c-5-7-10-8-15-6 4 7 8 10 15 10M85 71c5-7 10-8 15-6-4 7-8 10-15 10" strokeWidth="1.8" />
        <path d="m57 73 7-6 7 6-7 6-7-6Z" fill="currentColor" fillOpacity="0.2" strokeWidth="1.6" />
        <circle cx="64" cy="73" r="2" fill="currentColor" strokeWidth="1" />
        <path d="M38 96v16M53 96v16M75 96v16M90 96v16M27 96h74M32 113h64M47 84v12m34-12v12" strokeWidth="2.2" />
        <path d="M57 92h14M64 85v14M57 103h14" strokeWidth="1.5" />
        <path d="m17 42 5 5m84 0 5-5M64 23v-7m-5 8 5-5 5 5" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

/** Ikon detail Perisai Talawang (Dayak / Kalimantan). */
export function TamengDayakIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M64 8c-13 8-27 13-43 16v39c0 25 15 43 43 57 28-14 43-32 43-57V24C91 21 77 16 64 8Z"
          fill="currentColor"
          fillOpacity="0.1"
          strokeWidth="2.8"
        />
        <path d="M64 16c-12 7-23 11-35 14v33c0 20 12 35 35 48 23-13 35-28 35-48V30c-12-3-23-7-35-14Z" strokeWidth="1.8" />
        <path d="M64 24v82M34 38l18 13-18 13M94 38 76 51l18 13M37 78l27 18 27-18" strokeWidth="2" />
        <path d="m64 35 17 15-17 15-17-15 17-15Z" fill="currentColor" fillOpacity="0.16" strokeWidth="2" />
        <path d="m64 43 8 7-8 7-8-7 8-7Z" strokeWidth="1.6" />
        <path d="M48 75 64 66l16 9-16 9-16-9ZM50 94l14-8 14 8M56 103l8-5 8 5" strokeWidth="1.8" />
        <path d="m32 34 8 6-8 6m64-12-8 6 8 6M31 66l9 6-7 7m64-13-9 6 7 7M43 99l7-7m35 7-7-7" strokeWidth="1.8" />
        <circle cx="64" cy="50" r="2.2" fill="currentColor" strokeWidth="1" />
        <circle cx="40" cy="56" r="2" fill="currentColor" strokeWidth="1" />
        <circle cx="88" cy="56" r="2" fill="currentColor" strokeWidth="1" />
      </g>
    </svg>
  );
}
