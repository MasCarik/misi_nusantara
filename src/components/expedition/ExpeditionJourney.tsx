"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  COMPLETION_SIGNAL_KEY,
  GUEST_PROGRESS_KEY,
  MISSION_COMPLETED_EVENT,
  parseCompletionSignal,
  readGuestCompletedStopIds,
  type CompletionSignal,
} from "@/lib/expedition/progress";
import {
  EXPEDITION_CHAPTERS,
  EXPEDITION_MAP_BOUNDS,
  EXPEDITION_STOPS,
  getCompletedExpeditionRouteSegments,
  getExpeditionTravelerStop,
  getNextExpeditionStop,
  getExpeditionStop,
  normalizeCompletedExpeditionStops,
  projectExpeditionStop,
} from "@/lib/expedition/itinerary";
export function ExpeditionJourney({ grade = null }: { grade?: number | null }) {
  const [completedStopIds, setCompletedStopIds] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const isAuthenticatedRef = useRef(false);
  const seenSignals = useRef(new Set<string>());
  const orderedCompletedStops =
    normalizeCompletedExpeditionStops(completedStopIds);
  const completedCount = orderedCompletedStops.length;
  const stopPositions = EXPEDITION_STOPS.map(projectExpeditionStop);
  const travelerPosition = projectExpeditionStop(
    getExpeditionTravelerStop(completedCount)
  );
  const travelerStyle = {
    left: `${(travelerPosition.x / EXPEDITION_MAP_BOUNDS.width) * 100}%`,
    top: `${(travelerPosition.y / EXPEDITION_MAP_BOUNDS.height) * 100}%`,
  };
  const completedRouteSegments =
    getCompletedExpeditionRouteSegments(completedCount);
  const routePath = stopPositions
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`)
    .join(" ");
  const progress = completedCount / EXPEDITION_STOPS.length;
  const progressPercent = Math.round(progress * 100);
  const nextStop = getNextExpeditionStop(orderedCompletedStops);

  const refreshProgress = useCallback(async () => {
    try {
      const response = await fetch("/api/expedition/progress", {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        isAuthenticated?: unknown;
        completedStopIds?: unknown;
      };
      if (!response.ok) {
        if (data.isAuthenticated === true) {
          setIsAuthenticated(true);
          isAuthenticatedRef.current = true;
        }
        throw new Error("Progres ekspedisi tidak tersedia");
      }
      if (
        typeof data.isAuthenticated !== "boolean" ||
        !Array.isArray(data.completedStopIds)
      ) {
        throw new Error("Respons progres ekspedisi tidak valid");
      }

      const completed = data.isAuthenticated
        ? normalizeCompletedExpeditionStops(
            data.completedStopIds.filter(
              (id): id is string =>
                typeof id === "string" && getExpeditionStop(id) !== undefined
            )
          )
        : readGuestCompletedStopIds();

      setIsAuthenticated(data.isAuthenticated);
      isAuthenticatedRef.current = data.isAuthenticated;
      setCompletedStopIds(completed);
      setProgressError(null);
      setIsConnected(true);
    } catch (error) {
      console.error("Gagal memuat progres ekspedisi:", error);
      setProgressError(
        "Progres belum dapat dimuat. Coba muat ulang halaman beberapa saat lagi."
      );
      setIsConnected(false);
      if (!isAuthenticatedRef.current) {
        setCompletedStopIds(readGuestCompletedStopIds());
      }
    }
  }, []);

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => {
      void refreshProgress();
    }, 0);

    function applySignal(signal: CompletionSignal) {
      if (seenSignals.current.has(signal.id)) return;
      seenSignals.current.add(signal.id);
      if (!signal.expeditionStopId) return;

      if (signal.sessionId) {
        setCompletedStopIds((current) =>
          normalizeCompletedExpeditionStops([
            ...current,
            signal.expeditionStopId!,
          ])
        );
        window.setTimeout(() => void refreshProgress(), 900);
      } else {
        setCompletedStopIds(readGuestCompletedStopIds());
      }
    }

    function onMissionCompleted(event: Event) {
      const signal = (event as CustomEvent<CompletionSignal>).detail;
      if (signal?.id) applySignal(signal);
    }

    function onStorage(event: StorageEvent) {
      if (event.key === COMPLETION_SIGNAL_KEY) {
        const signal = parseCompletionSignal(event.newValue);
        if (signal) applySignal(signal);
      } else if (
        event.key === GUEST_PROGRESS_KEY &&
        !isAuthenticatedRef.current
      ) {
        setCompletedStopIds(readGuestCompletedStopIds());
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") void refreshProgress();
    }

    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshProgress();
    }, 15_000);

    window.addEventListener(MISSION_COMPLETED_EVENT, onMissionCompleted);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearTimeout(initialRefresh);
      window.clearInterval(poll);
      window.removeEventListener(MISSION_COMPLETED_EVENT, onMissionCompleted);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refreshProgress]);

  return (
    <section
      id="jalur-ekspedisi"
      className="relative mt-7 min-w-0 scroll-mt-32 overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#0e3440]/85 p-4 text-white shadow-xl shadow-slate-950/15 md:mt-9 md:scroll-mt-24 md:rounded-[2rem] md:p-5"
      aria-labelledby="expedition-journey-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border-[42px] border-white/[0.035]"
      />
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[#d8fa72]">JALUR EKSPEDISI</p>
          <h2
            id="expedition-journey-title"
            className="font-display mt-2 text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Sabang sampai Merauke
          </h2>
          <p className="mt-2 text-sm text-white/75">
            Jelajahi 24 pos pilihan dalam enam bab wilayah Nusantara. {grade ? `Tantangan mengikuti kelas ${grade}.` : "Pilih kelas sebelum memulai tantangan."}
          </p>
        </div>
        <div
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-xs font-extrabold tabular-nums text-white"
          aria-live="polite"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${isConnected ? "animate-pulse bg-[#d8fa72]" : "bg-white/45"}`}
          />
          {completedCount} / {EXPEDITION_STOPS.length} POS
        </div>
      </div>

      <div className="relative -mx-4 mt-3 aspect-[1200/520] min-h-40 overflow-hidden bg-transparent md:mx-0 md:mt-4 md:aspect-[1200/440] md:min-h-0">
        <div className="absolute inset-x-[8%] top-[15%] bottom-[14%] md:top-[8%] md:bottom-[8%]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-center bg-no-repeat opacity-90"
            style={{
              backgroundImage: "url('/maps/indonesia-topography-islands.webp')",
              backgroundSize: "100% 100%",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-center bg-no-repeat opacity-45"
            style={{
              backgroundImage: "url('/maps/indonesia-coastlines.svg')",
              backgroundSize: "100% 100%",
            }}
          />
          <svg
            viewBox="0 0 1200 440"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <path
              d={routePath}
              fill="none"
              stroke="#e8f7ef"
              strokeOpacity=".52"
              strokeWidth="3"
              strokeDasharray="3 9"
              strokeLinecap="round"
            />
            {completedRouteSegments.map(({ from: fromStop, to: toStop }) => {
              const from = stopPositions[fromStop.order - 1];
              const point = stopPositions[toStop.order - 1];
              if (!from || !point) return null;
              return (
                <line
                  key={`completed-route-${fromStop.id}-${toStop.id}`}
                  x1={from.x}
                  y1={from.y}
                  x2={point.x}
                  y2={point.y}
                  stroke="#d8fa72"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_5px_rgba(216,250,114,0.55)]"
                />
              );
            })}
          </svg>

          {stopPositions.map((point, index) => {
            const stop = EXPEDITION_STOPS[index];
            if (!stop) return null;

            const isComplete = index < completedCount;
            const isAvailable = index <= completedCount;
            const marker = (
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  isAvailable ? "bg-[#123d49]/75 group-hover:bg-[#123d49]" : ""
                }`}
              >
                <span
                  className={`rounded-full border-[1.5px] border-[#123d49] ${
                    isComplete
                      ? "h-3 w-3 bg-[#d8fa72]"
                      : index === completedCount
                        ? "h-4 w-4 bg-[#f7fbf4] ring-2 ring-[#d8fa72]/50"
                        : "h-2 w-2 bg-white/75"
                  }`}
                />
              </span>
            );
            const position = {
              left: `${(point.x / 1200) * 100}%`,
              top: `${(point.y / 440) * 100}%`,
            };

            // Keep one active hit target on the map so nearby city markers do
            // not compete for the same tap area. Completed stops can be replayed
            // from their chapter list below.
            return index === completedCount ? (
              <Link
                key={stop.id}
                href={`/play?ekspedisi=${stop.id}`}
                aria-label={`Pos ${stop.order}, ${stop.name}, ${stop.province}. ${
                  isComplete ? "Sudah tuntas, pilih untuk bermain ulang." : "Pos berikutnya, pilih untuk mulai."
                }`}
                aria-current={index === completedCount ? "step" : undefined}
                title={`${stop.order}. ${stop.name} · ${isComplete ? "Mainkan ulang" : "Mulai pos"}`}
                className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#123d49]"
                style={position}
              >
                {marker}
              </Link>
            ) : (
              <span
                key={stop.id}
                aria-hidden="true"
                title={`Pos ${stop.order} terkunci`}
                className="pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-1/2"
                style={position}
              >
                {marker}
              </span>
            );
          })}

          <span className="pointer-events-none absolute left-[12%] top-[7%] z-10 text-[9px] font-extrabold tracking-[0.16em] text-white md:left-[4%] md:top-3 md:text-[10px]">
            SABANG
          </span>
          <span className="pointer-events-none absolute bottom-[6%] right-[10%] z-10 text-[9px] font-extrabold tracking-[0.16em] text-white md:bottom-3 md:right-3 md:text-[10px]">
            MERAUKE
          </span>

          <div
            aria-hidden="true"
            className="traveler-marker pointer-events-none absolute z-20"
            style={travelerStyle}
          >
            <span className="absolute bottom-1 left-1/2 h-4 w-9 -translate-x-1/2 rounded-full bg-[#d8fa72]/35 blur-md" />
            <span
              className="relative block h-9 w-9 bg-contain bg-center bg-no-repeat drop-shadow-[0_7px_8px_rgba(3,23,30,0.42)] sm:h-12 sm:w-12 lg:h-[4.5rem] lg:w-[4.5rem]"
              style={{ backgroundImage: "url('/mission-icons/explorer-3d.webp')" }}
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex items-center justify-between gap-4 text-[11px] font-bold text-white/75 md:mt-5 md:text-xs">
        <span>
          {isConnected
            ? isAuthenticated
              ? "Progres akun tersimpan"
              : "Progres tersimpan di perangkat ini"
            : "Status progres belum terhubung"}
        </span>
        <span className="tabular-nums text-[#d8fa72]">
          {progressPercent}% perjalanan
        </span>
      </div>
      {progressError ? (
        <p role="status" className="relative z-10 mt-2 text-xs text-amber-100">
          {progressError}
        </p>
      ) : null}
      <p className="relative z-10 mt-2 text-[11px] leading-5 text-white/60">
        Pilih pos aktif pada peta untuk melanjutkan. Pos yang sudah tuntas dapat dimainkan ulang dari daftar bab.
      </p>

      <div className="relative z-10 mt-5 grid gap-4 lg:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.15fr)]">
        {nextStop ? (
        <div className="flex min-h-full flex-col justify-between gap-4 rounded-2xl border border-[#d8fa72]/25 bg-white/[0.06] p-4 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#d8fa72]">
              Pos berikutnya · {nextStop.chapterName}
            </p>
            <h3 className="mt-1 text-lg font-extrabold">
              {nextStop.order}. {nextStop.name}, {nextStop.province}
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-white/75">
              {nextStop.focus}
            </p>
          </div>
          <Link
            href={`/play?${grade ? `kelas=${grade}&` : ""}ekspedisi=${nextStop.id}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#d8fa72] px-4 py-2.5 text-xs font-black text-[#102b36] transition hover:bg-[#e9ff9c] lg:self-start"
          >
            Mulai misi pos
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#d8fa72]/25 bg-white/[0.06] p-4">
          <p className="text-sm font-extrabold text-[#d8fa72]">
            Ekspedisi selesai!
          </p>
          <p className="mt-1 text-xs leading-5 text-white/75">
            Kamu telah menuntaskan 24 pos pilihan dari Sabang sampai Merauke.
          </p>
        </div>
      )}

      <div className="grid content-start gap-2 sm:grid-cols-2">
        {EXPEDITION_CHAPTERS.map((chapter) => (
          <details
            key={chapter.id}
            className="rounded-xl border border-white/10 bg-white/[0.035] open:bg-white/[0.06]"
          >
            <summary className="cursor-pointer px-3.5 py-3 text-xs font-extrabold text-white marker:text-[#d8fa72]">
              Bab {chapter.order} · {chapter.name}
              <span className="ml-2 font-semibold text-white/55">
                ({chapter.stops.length} pos)
              </span>
            </summary>
            <ol className="grid gap-2 px-4 pb-4 sm:grid-cols-2">
              {chapter.stops.map((stop, stopIndex) => {
                const order = (chapter.order - 1) * 4 + stopIndex + 1;
                const isComplete = order <= completedCount;
                const isNext = order === completedCount + 1;
                const stopContent = (
                  <>
                    <p className="text-xs font-bold">
                      {order}. {stop.name}
                      <span className="ml-1 font-medium text-white/60">
                        · {stop.province}
                      </span>
                    </p>
                    <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#d8fa72]">
                      {isComplete
                        ? "Mainkan ulang"
                        : isNext
                          ? "Pos berikutnya"
                          : "Terkunci"}
                    </p>
                  </>
                );
                return (
                  <li
                    key={stop.id}
                    className="rounded-lg border border-white/10 bg-black/10"
                  >
                    {isComplete || isNext ? (
                      <Link
                        href={`/play?${grade ? `kelas=${grade}&` : ""}ekspedisi=${stop.id}`}
                        className="block rounded-lg p-3 transition hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8fa72]"
                      >
                        {stopContent}
                      </Link>
                    ) : (
                      <div className="p-3">{stopContent}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </details>
        ))}
      </div>
      </div>

      <div
        className="sr-only"
        role="progressbar"
        aria-label="Progres ekspedisi Sabang sampai Merauke"
        aria-valuemin={0}
        aria-valuemax={EXPEDITION_STOPS.length}
        aria-valuenow={completedCount}
      >
        {completedCount} dari {EXPEDITION_STOPS.length} pos selesai
      </div>
    </section>
  );
}
