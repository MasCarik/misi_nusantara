"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getGuestStatsServerSnapshot,
  getGuestStatsSnapshot,
  subscribeToGuestStats,
} from "@/lib/game/guest-stats";
import { levelProgress } from "@/lib/game/level";
import { HudBadgeIcon, LevelShieldIcon, XpSparkIcon } from "@/components/ui/GameOrnaments";

/**
 * KARTU PROGRES TAMU DI BERANDA.
 *
 * Sebelum ini, satu-satunya tempat anak melihat kemajuannya adalah layar hasil
 * SETELAH menyelesaikan misi. Anak yang membuka beranda tidak melihat apa pun
 * tentang perjalanannya — seolah setiap kunjungan mulai dari nol. Padahal
 * progresnya sudah tersimpan; ia hanya tidak pernah ditampilkan.
 *
 * Kartu ini menampilkan progres itu di tempat pertama anak mendarat, sehingga
 * ia tahu ada yang menunggu untuk dilanjutkan. Bagi anak yang belum pernah
 * bermain, kartunya mengajak memulai — bukan menampilkan deretan angka nol
 * yang tidak berarti.
 *
 * HANYA UNTUK TAMU. Anak yang sudah masuk melihat progresnya di dasbor, dari
 * server. Menampilkan progres perangkat di sini juga akan menyesatkan: angka
 * localStorage bukan angka akunnya.
 */
export function GuestProgressCard() {
  const stats = useSyncExternalStore(
    subscribeToGuestStats,
    getGuestStatsSnapshot,
    getGuestStatsServerSnapshot
  );

  // Server merender statistik kosong, lalu klien membacanya dari perangkat.
  // Selama belum ada progres, kartu tidak ditampilkan sama sekali — lebih baik
  // tidak ada apa-apa daripada angka nol yang terlihat seperti kegagalan.
  //
  // Catatan: anak yang sudah masuk juga melihat nilai kosong di sini, karena
  // server tidak dapat membedakan keduanya saat render pertama. Karena itu
  // kartu ini dirender HANYA ketika ada progres nyata, yang mustahil terjadi
  // pada akun (akun tidak pernah menulis ke localStorage).
  if (stats.missionsCompleted === 0) return null;

  const progress = levelProgress(stats.xp);
  const accuracy =
    stats.totalAnswers === 0
      ? 0
      : Math.round((stats.correctAnswers / stats.totalAnswers) * 100);

  return (
    <section
      aria-labelledby="progres-tamu"
      className="card-premium relative mt-8 overflow-hidden rounded-3xl border border-emerald-300/60 bg-gradient-to-br from-emerald-50 via-white to-amber-50/60 p-6 dark:border-emerald-400/20 dark:from-[#102b24] dark:via-[#0f2922] dark:to-[#16332a] md:p-7"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <span className="hidden sm:block">
            <HudBadgeIcon tone="emerald">
              <LevelShieldIcon />
            </HudBadgeIcon>
          </span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-emerald-700">
              PROGRESMU DI PERANGKAT INI
            </p>
            <h2
              id="progres-tamu"
              className="font-display mt-2 text-2xl font-extrabold tracking-tight text-emerald-950 md:text-3xl"
            >
              Lanjutkan petualanganmu!
            </h2>

            <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Level
                </dt>
                <dd className="font-display text-2xl font-extrabold text-emerald-950">
                  {progress.level}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total XP
                </dt>
                <dd className="font-display text-2xl font-extrabold text-emerald-950">
                  {stats.xp.toLocaleString("id-ID")}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Misi selesai
                </dt>
                <dd className="font-display text-2xl font-extrabold text-emerald-950">
                  {stats.missionsCompleted}
                </dd>
              </div>
              {stats.streakDays > 1 ? (
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Hari beruntun
                  </dt>
                  <dd className="font-display text-2xl font-extrabold text-amber-600">
                    {stats.streakDays}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 md:w-56">
          {/* Lebar level MELEBAR, jadi angkanya memakai lebar level sebenarnya —
              bukan angka tetap yang membuat bar bergerak mundur. */}
          <div
            role="progressbar"
            aria-label={`Perjalanan menuju level ${progress.level + 1}`}
            aria-valuemin={0}
            aria-valuemax={progress.xpForNextLevel}
            aria-valuenow={progress.xpInLevel}
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <XpSparkIcon />
                {progress.xpInLevel} / {progress.xpForNextLevel} XP
              </span>
              <span>{progress.percent}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-900/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-amber-400"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] font-medium text-slate-500">
              {progress.isMaxLevel
                ? "Level tertinggi sudah dicapai."
                : `${progress.xpRemaining} XP lagi menuju Level ${progress.level + 1}`}
            </p>
          </div>

          {stats.totalAnswers > 0 ? (
            <p className="text-[11px] font-semibold text-slate-500">
              Ketepatan jawaban {accuracy}% dari {stats.totalAnswers} soal
            </p>
          ) : null}

          <Link
            href="/play"
            className="btn-tactile-emerald inline-flex items-center justify-center rounded-xl bg-emerald-900 px-5 py-3 text-xs font-black tracking-wide text-amber-50 hover:bg-emerald-800"
          >
            LANJUT BERMAIN →
          </Link>
        </div>
      </div>
    </section>
  );
}
