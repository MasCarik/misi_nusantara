"use client";

import { useState } from "react";
import type { LearningStudyCard } from "@/lib/learning-path/types";

export function StudyCards({ cards }: { cards: LearningStudyCard[] }) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  if (!cards.length) return null;
  return (
    <section aria-label="Kartu belajar" className="mt-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200">COBA INGAT</p>
          <h3 className="mt-1 text-base font-extrabold text-brand-950 dark:text-white">Kartu belajar</h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Pikirkan dulu, lalu buka jawabannya.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((card, index) => {
          const isRevealed = Boolean(revealed[index]);
          return (
            <button
              key={`${index}-${card.prompt}`}
              type="button"
              aria-expanded={isRevealed}
              onClick={() => setRevealed((current) => ({ ...current, [index]: !current[index] }))}
              className="group min-h-32 rounded-2xl border border-emerald-900/15 bg-[linear-gradient(145deg,rgba(220,252,231,.78),rgba(255,255,255,.82))] p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/30 dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(17,69,61,.58),rgba(255,255,255,.035))]"
            >
              <span className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200">
                {isRevealed ? "INTI GAGASAN" : `KARTU ${String(index + 1).padStart(2, "0")}`}
              </span>
              <span className="mt-2 block text-sm font-bold leading-6 text-brand-950 dark:text-white" aria-live="polite">
                {isRevealed ? card.reveal : card.prompt}
              </span>
              <span className="mt-3 inline-flex text-xs font-extrabold text-emerald-800 group-hover:underline dark:text-accent-200">
                {isRevealed ? "Tutup kartu" : "Buka kartu →"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
