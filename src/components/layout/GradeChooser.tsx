"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setActiveGradeAction } from "@/app/grade/actions";

export function GradeChooser({
  currentGrade = null,
  destination = "home",
}: {
  currentGrade?: number | null;
  destination?: "home" | "learning";
}) {
  const router = useRouter();
  const [pendingGrade, setPendingGrade] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function chooseGrade(grade: number) {
    if (pendingGrade !== null) return;
    setPendingGrade(grade);
    setError(null);

    try {
      const result = await setActiveGradeAction(grade);
      if (!result.ok) {
        setError("Kelas belum tersimpan. Coba pilih lagi.");
        return;
      }

      window.dispatchEvent(new CustomEvent("mission-grade-change", { detail: grade }));
      router.push(destination === "learning" ? `/belajar?kelas=${grade}` : `/?kelas=${grade}#akademi`);
    } catch {
      setError("Kelas belum tersimpan. Periksa koneksi, lalu coba lagi.");
    } finally {
      setPendingGrade(null);
    }
  }

  return (
    <div>
      <div role="group" aria-label="Pilih kelas" className="flex flex-wrap gap-2">
        {[4, 5, 6, 7, 8, 9].map((grade) => {
          const selected = currentGrade === grade;
          const pending = pendingGrade === grade;
          return (
            <button
              key={grade}
              type="button"
              aria-pressed={selected}
              disabled={pendingGrade !== null}
              onClick={() => void chooseGrade(grade)}
              className={`inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-60 ${
                selected
                  ? "border-lime-300 bg-lime-200 text-emerald-950 shadow-sm"
                  : "border-emerald-950/10 bg-white/75 text-brand-950 hover:border-emerald-700/30 hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/10"
              }`}
            >
              {pending ? "Menyimpan…" : `Kelas ${grade}`}
            </button>
          );
        })}
      </div>
      {error ? <p role="alert" className="mt-3 text-sm font-semibold text-rose-700 dark:text-rose-200">{error}</p> : null}
    </div>
  );
}
