"use client";

import { IconFlash, IconBatik } from "@/components/brand/Icons";

/**
 * BILAH HUD — kepala permainan saat bermain.
 *
 * MENGAPA INI ADA:
 * Sebelumnya, keadaan permainan hanya berupa satu baris kecil "Soal 1 dari 5"
 * dan bilah kemajuan setipis 6px. Akibatnya anak tidak punya rasa sedang
 * bermain — terasa seperti mengisi formulir. HUD memberi tiga hal yang membuat
 * permainan terasa hidup:
 *
 *   1. POSISI  — sudah sampai mana, dan berapa yang tersisa (titik, bukan angka)
 *   2. TARUHAN — nyawa yang bisa habis membuat setiap jawaban berarti
 *   3. MOMENTUM— rantai combo yang tumbuh, terlihat tanpa harus dicari
 *
 * Ketiganya dibaca dalam sekali pandang, tanpa membaca angka. Itu disengaja:
 * anak yang sedang berpikir tidak boleh dipaksa membaca teks.
 */

/**
 * Titik kemajuan. Lebih dari 12 soal memakai bilah, karena titik jadi terlalu
 * kecil untuk dibaca.
 *
 * `results` boleh berisi `null` untuk soal yang sudah dijawab tetapi hasilnya
 * sengaja BELUM diungkap (mode ujian). Menampilkan hijau/merah di sana akan
 * membocorkan umpan balik yang justru sedang ditahan mode tersebut — anak bisa
 * tahu benar/salah dan menyesuaikan, padahal ujian menguji tanpa bantuan itu.
 */
function ProgressDots({
  total,
  current,
  results,
}: {
  total: number;
  current: number;
  results: readonly (boolean | null)[];
}) {
  if (total > 12) {
    return (
      <div
        role="progressbar"
        aria-valuenow={current + 1}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Soal ${current + 1} dari ${total}`}
        className="h-2 flex-1 overflow-hidden rounded-full bg-brand-900/10 dark:bg-white/15"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-500 transition-[width] duration-500 ease-[var(--ease-soft)]"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>
    );
  }

  return (
    <ol
      className="flex flex-1 items-center gap-1.5"
      aria-label={`Soal ${current + 1} dari ${total}`}
    >
      {Array.from({ length: total }, (_, i) => {
        const isDone = i < results.length;
        const result = results[i];
        const isNow = i === current;

        return (
          <li
            key={i}
            aria-hidden="true"
            className={`h-2.5 flex-1 rounded-full transition-all duration-400 ease-[var(--ease-soft)] ${
              isNow
                ? "scale-y-150 bg-brand-900"
                : isDone
                  ? result === true
                    ? "bg-success-500"
                    : result === false
                      ? "bg-warn-400"
                      : "bg-brand-600/45"
                  : "bg-brand-900/12 dark:bg-white/20"
            }`}
          />
        );
      })}
    </ol>
  );
}

/** Nyawa. Kehilangan satu terasa — itu intinya. */
function Hearts({ total, left }: { total: number; left: number }) {
  return (
    <span
      className="flex items-center gap-1"
      role="img"
      aria-label={`Nyawa tersisa ${left} dari ${total}`}
    >
      {Array.from({ length: total }, (_, i) => {
        const alive = i < left;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`transition-all duration-300 ease-[var(--ease-soft)] ${
              alive ? "text-danger-500" : "scale-90 text-sand-300"
            }`}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 20.5 C12 20.5 3 15 3 8.8 C3 5.9 5.2 3.7 7.9 3.7 C9.7 3.7 11.2 4.7 12 6.2 C12.8 4.7 14.3 3.7 16.1 3.7 C18.8 3.7 21 5.9 21 8.8 C21 15 12 20.5 12 20.5 Z"
                fill={alive ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        );
      })}
    </span>
  );
}

/** Lencana combo. Hanya muncul saat rantai sudah berarti (≥2). */
export function ComboBadge({
  combo,
  multiplier,
  label,
}: {
  combo: number;
  multiplier: string;
  label: string;
}) {
  const isHot = combo >= 3;

  return (
    <span
      className={`inline-flex shrink-0 animate-burst items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-2xs font-extrabold shadow-sm sm:px-3 ${
        isHot
          ? "bg-gradient-to-r from-accent-400 to-accent-500 text-brand-950"
          : "bg-accent-100 text-accent-800"
      }`}
    >
      <span className={isHot ? "animate-flame" : ""}>
        <IconFlash size={13} />
      </span>
      {/* Di layar sempit label penuh dibuang, dan yang tersisa adalah
          PENGGANDA — bukan jumlah rantai. Menampilkan jumlah rantai (mis. "2×")
          akan terbaca sebagai pengganda dan menyesatkan: rantai 2 sebenarnya
          hanya memberi 1,25×. Pengganda jugalah yang sebenarnya berarti. */}
      <span className="hidden tabular-nums sm:inline">{label} ·</span>
      <span className="tabular-nums">{multiplier}</span>
    </span>
  );
}

export function GameHud({
  total,
  current,
  results,
  combo,
  multiplierLabel,
  comboLabel,
  livesLeft,
  livesTotal,
  points,
  timer,
}: {
  total: number;
  current: number;
  results: readonly (boolean | null)[];
  combo: number;
  multiplierLabel: string;
  comboLabel: string;
  livesLeft: number | null;
  livesTotal: number;
  /** Poin berjalan, atau null bila mode ini menahan umpan balik — menampilkan
   *  poin yang naik akan memberi tahu anak bahwa jawabannya benar. */
  points: number | null;
  /** Slot penghitung waktu, atau null bila mode ini tanpa batas waktu. */
  timer?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand-900/8 bg-white/70 px-4 py-3 shadow-[var(--shadow-soft)] backdrop-blur-sm dark:border-white/10 dark:bg-[#10261f]/95">
      {livesLeft !== null ? (
        <>
          <Hearts total={livesTotal} left={livesLeft} />
          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 bg-brand-900/10 dark:bg-white/15"
          />
        </>
      ) : null}

      <ProgressDots total={total} current={current} results={results} />

      {timer ?? null}

      {points === null ? null : (
        <>
          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 bg-brand-900/10 dark:bg-white/15"
          />

          <span className="flex shrink-0 items-center gap-1.5 text-2xs font-extrabold tabular-nums text-brand-900">
            <span className="text-accent-600">
              <IconBatik size={13} />
            </span>
            {points}
          </span>
        </>
      )}

      {combo >= 2 ? (
        <ComboBadge
          combo={combo}
          multiplier={multiplierLabel}
          label={comboLabel}
        />
      ) : null}
    </div>
  );
}
