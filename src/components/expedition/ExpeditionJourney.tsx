"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  COMPLETION_SIGNAL_KEY,
  MISSION_COMPLETED_EVENT,
  parseCompletionSignal,
  readGuestCompletedMissions,
  type CompletionSignal,
} from "@/lib/expedition/progress";

const EXPEDITION_GOAL = 10;
const ROUTE_PATH =
  "M47.7 31.2C82 75 142 125 194.7 151.8C245 190 280 260 323 301.7C380 330 453 350 524.5 350.9C565 345 595 298 625.2 277.1C690 253 762 245 836.2 245.7C930 240 1030 218 1136 218.9C1135 265 1131 310 1128.8 353.1";

export function ExpeditionJourney() {
  const [completedMissions, setCompletedMissions] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const isAuthenticatedRef = useRef(false);
  const routeRef = useRef<SVGPathElement>(null);
  const seenSignals = useRef(new Set<string>());
  const [travelerPosition, setTravelerPosition] = useState({ x: 4, y: 7 });
  const progress = Math.min(completedMissions / EXPEDITION_GOAL, 1);
  const progressPercent = Math.round(progress * 100);

  const refreshProgress = useCallback(async () => {
    try {
      const response = await fetch("/api/expedition/progress", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Progres ekspedisi tidak tersedia");
      const data = (await response.json()) as {
        isAuthenticated: boolean;
        completedMissions: number;
      };
      setIsAuthenticated(data.isAuthenticated);
      isAuthenticatedRef.current = data.isAuthenticated;
      setCompletedMissions(
        data.isAuthenticated
          ? data.completedMissions
          : readGuestCompletedMissions()
      );
      setIsConnected(true);
    } catch {
      setIsAuthenticated(false);
      isAuthenticatedRef.current = false;
      setCompletedMissions(readGuestCompletedMissions());
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    const initialRefresh = window.setTimeout(() => {
      void refreshProgress();
    }, 0);

    function applySignal(signal: CompletionSignal) {
      if (seenSignals.current.has(signal.id)) return;
      seenSignals.current.add(signal.id);

      if (signal.sessionId) {
        setCompletedMissions((current) => current + 1);
        window.setTimeout(() => void refreshProgress(), 900);
      } else {
        setIsAuthenticated(false);
        isAuthenticatedRef.current = false;
        setCompletedMissions(
          signal.guestCompletedMissions ?? readGuestCompletedMissions()
        );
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
        event.key === "misi-nusantara-guest-missions" &&
        !isAuthenticatedRef.current
      ) {
        setCompletedMissions(readGuestCompletedMissions());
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

  useEffect(() => {
    const route = routeRef.current;
    if (!route) return;
    const point = route.getPointAtLength(route.getTotalLength() * progress);
    setTravelerPosition({
      x: (point.x / 1200) * 100,
      y: (point.y / 440) * 100,
    });
  }, [progress]);

  return (
    <section
      className="relative mt-7 overflow-hidden rounded-[1.8rem] border border-brand-900/12 bg-gradient-to-br from-[#0e3440] via-[#16495a] to-[#1b5964] p-5 text-white shadow-[0_20px_55px_rgba(13,47,59,0.18)] md:mt-9 md:rounded-[2rem] md:p-8"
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
            Selesaikan 10 misi untuk menuntaskan perjalananmu.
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
          {Math.min(completedMissions, EXPEDITION_GOAL)} / {EXPEDITION_GOAL} MISI
        </div>
      </div>

      <div className="relative mt-5 aspect-[1200/440] min-h-36 overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#123d49] md:mt-7 md:min-h-0 md:rounded-[1.5rem]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-center bg-no-repeat opacity-75"
          style={{
            backgroundImage: "url('/maps/indonesia-natural-earth.svg')",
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
            d={ROUTE_PATH}
            fill="none"
            stroke="#e8f7ef"
            strokeOpacity=".52"
            strokeWidth="3"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
          <path
            ref={routeRef}
            d={ROUTE_PATH}
            fill="none"
            pathLength="100"
            stroke="#d8fa72"
            strokeWidth="4"
            strokeDasharray={`${progressPercent} ${100 - progressPercent}`}
            strokeLinecap="round"
            className="drop-shadow-[0_0_5px_rgba(216,250,114,0.55)]"
          />
          <circle cx="47.7" cy="31.2" r="6" fill="#d8fa72" />
          <circle cx="1128.8" cy="353.1" r="6" fill="#d8fa72" />
          <g
            fill="#f4fbf6"
            fontFamily="system-ui, sans-serif"
            fontSize="14"
            fontWeight="800"
            letterSpacing="2"
          >
            <text x="61" y="25">SABANG</text>
            <text x="1040" y="382">MERAUKE</text>
          </g>
        </svg>

        <div
          aria-hidden="true"
          className="traveler-marker absolute z-10"
          style={{ left: `${travelerPosition.x}%`, top: `${travelerPosition.y}%` }}
        >
          <span className="absolute -inset-2 animate-pulse rounded-[1.2rem] bg-[#d8fa72]/20 blur-sm" />
          <span className="relative flex h-12 w-11 items-center justify-center rounded-[1rem] border-2 border-[#d8fa72] bg-[#f7fbf4] shadow-[0_5px_18px_rgba(3,23,30,0.42)] md:h-14 md:w-12">
            <ExplorerFlagIcon />
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex items-center justify-between gap-4 text-[11px] font-bold text-white/75 md:mt-5 md:text-xs">
        <span>{isAuthenticated ? "Progres akun tersimpan" : "Progres tersimpan di perangkat ini"}</span>
        <span className="tabular-nums text-[#d8fa72]">
          {progressPercent}% perjalanan
        </span>
      </div>
      <div
        className="sr-only"
        role="progressbar"
        aria-label="Progres ekspedisi Sabang sampai Merauke"
        aria-valuemin={0}
        aria-valuemax={EXPEDITION_GOAL}
        aria-valuenow={Math.min(completedMissions, EXPEDITION_GOAL)}
      >
        {completedMissions} dari {EXPEDITION_GOAL} misi selesai
      </div>
    </section>
  );
}

function ExplorerFlagIcon() {
  return (
    <svg viewBox="0 0 56 64" className="h-11 w-10 overflow-visible" aria-hidden="true">
      <path d="M39 6v19" stroke="#173b49" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M40 7h12v7H40Z" fill="#e44d46" />
      <path d="M40 14h12v7H40Z" fill="#fff" />
      <path d="M13 35c1-7 5-10 10-10h8c5 0 8 4 9 10l3 18H10l3-18Z" fill="#d8fa72" stroke="#173b49" strokeWidth="2" />
      <path d="M14 34 8 40l5 5 6-5M35 34l6 5 3-7" fill="#efbd8f" stroke="#173b49" strokeWidth="2" strokeLinejoin="round" />
      <path d="m18 51-2 9h8l3-9m2 0 2 9h8l-3-9" fill="#285264" stroke="#173b49" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 35c-1-5 1-9 5-10 2-8 14-8 17 0 3 1 4 5 3 10l-5 6H19l-5-6Z" fill="#f2c79c" stroke="#173b49" strokeWidth="2" />
      <path d="M14 27c1-9 7-14 14-14 8 0 13 5 14 14l-4 2c-2-3-7-5-12-5s-9 2-11 5l-1-2Z" fill="#17495a" stroke="#173b49" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 29h31" stroke="#d8fa72" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="32" r="1.2" fill="#173b49" />
      <circle cx="34" cy="32" r="1.2" fill="#173b49" />
      <path d="M26 37c2 2 4 2 6 0" stroke="#a74b42" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 60h10m10 0h10" stroke="#173b49" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
