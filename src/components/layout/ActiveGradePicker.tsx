"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setActiveGradeAction } from "@/app/grade/actions";
import { parseActiveGrade } from "@/lib/curriculum/active-grade";

export function ActiveGradePicker({ initialGrade = null }: { initialGrade?: number | null }) {
  const [grade, setGrade] = useState<number | null>(initialGrade);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (initialGrade !== null) {
      document.cookie = `misi-nusantara-grade=${initialGrade}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }, [initialGrade]);

  async function changeGrade(value: string) {
    const nextGrade = parseActiveGrade(value);
    if (nextGrade === null || isSaving) return;
    setIsSaving(true);
    try {
      const result = await setActiveGradeAction(nextGrade);
      if (!result.ok) {
        document.cookie = `misi-nusantara-grade=${nextGrade}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }
    } catch {
      document.cookie = `misi-nusantara-grade=${nextGrade}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
    window.dispatchEvent(new CustomEvent("mission-grade-change", { detail: nextGrade }));
    const url = new URL(window.location.href);
    if (url.pathname.startsWith("/belajar/pos/")) url.pathname = "/belajar";
    url.searchParams.set("kelas", String(nextGrade));
    url.searchParams.delete("mapel");
    setGrade(nextGrade);
    router.push(`${url.pathname}${url.search}${url.hash}`);
  }

  return (
    <label className="inline-flex shrink-0 items-center rounded-xl border border-brand-900/10 bg-brand-900/[0.045] px-2.5 py-1.5 text-[11px] font-extrabold text-brand-900 dark:border-white/10 dark:bg-white/[0.055] dark:text-white">
      <span className="sr-only">Kelas aktif</span>
      <select
        aria-label="Pilih kelas aktif"
        value={grade ?? ""}
        disabled={isSaving}
        onChange={(event) => void changeGrade(event.target.value)}
        className="max-w-[6.5rem] cursor-pointer bg-transparent pr-1 outline-none disabled:cursor-wait disabled:opacity-60"
      >
        <option value="" disabled>Pilih kelas</option>
        {[4, 5, 6, 7, 8, 9].map((option) => <option key={option} value={option}>Kelas {option}</option>)}
      </select>
      <span aria-hidden="true" className="ml-1 text-[9px] text-accent-700 dark:text-accent-200">▼</span>
    </label>
  );
}
