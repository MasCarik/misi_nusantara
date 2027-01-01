"use client";

import Link from "next/link";
import { useState } from "react";
import { checkLearningPostActivityAction, saveLearningPostProgressAction } from "@/app/belajar/actions";
import type { LearningStageView } from "@/lib/learning-path/types";

export function LearningPostReader({
  postId,
  grade,
  subjectId,
  subjectName,
  postOrder,
  title,
  summary,
  stages,
  currentStage,
  completed,
  sourceReference,
}: {
  postId: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  postOrder: number;
  title: string;
  summary: string;
  stages: LearningStageView[];
  currentStage: number;
  completed: boolean;
  sourceReference: string | null;
}) {
  const [activeStage, setActiveStage] = useState(Math.min(Math.max(currentStage, 0), stages.length - 1));
  const [done, setDone] = useState(completed);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [activityResult, setActivityResult] = useState<{
    is_correct: boolean;
    feedback: string;
    correct_option_text: string | null;
    attempt_count: number;
  } | null>(null);
  const stage = stages[activeStage];
  const pathHref = `/belajar?kelas=${grade}&mapel=${subjectId}`;

  async function advance() {
    setBusy(true);
    setMessage("");
    try {
      const isLast = activeStage === stages.length - 1;
      const checkpoint = isLast ? activeStage : activeStage + 1;
      const result = await saveLearningPostProgressAction(postId, checkpoint, isLast);
      if (!result.ok) {
        setMessage(result.message || "Progres belum tersimpan. Coba lagi.");
        return;
      }
      if (isLast) setDone(true);
      else {
        setActiveStage((current) => current + 1);
        setSelectedOption("");
        setActivityResult(null);
      }
    } catch {
      setMessage("Sambungan terputus. Coba lagi; progres yang sudah tersimpan tetap aman.");
    } finally {
      setBusy(false);
    }
  }

  async function checkActivity() {
    if (!stage.activity || !selectedOption) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await checkLearningPostActivityAction(postId, selectedOption);
      if (!result.ok) setMessage(result.message);
      else setActivityResult(result);
    } catch {
      setMessage("Jawaban belum dapat diperiksa. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="mx-auto max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href={pathHref} className="inline-flex min-h-10 items-center rounded-xl px-2 font-bold text-brand-800 hover:bg-brand-900/5 dark:text-accent-200 dark:hover:bg-white/5">← Kembali ke jalur {subjectName}</Link>
        <span className="rounded-full border border-accent-400/20 bg-accent-300/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-accent-800 dark:text-accent-100">Kelas {grade} · Pos {String(postOrder).padStart(2, "0")}</span>
      </div>

      <header className="rounded-t-[1.75rem] border border-white/10 bg-[radial-gradient(ellipse_at_top_right,rgba(58,152,145,.18),transparent_40%),linear-gradient(135deg,#102d2b,#123e49)] px-5 py-6 text-white md:px-9 md:py-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-lime-200">POS {String(postOrder).padStart(2, "0")} · {subjectName}</p>
        <h1 className="font-display mt-3 max-w-3xl text-3xl font-black leading-tight md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-cyan-50/80 md:text-base">{summary}</p>
      </header>

      <div className="surface-card rounded-b-[1.75rem] border border-t-0 border-emerald-950/10 p-4 shadow-xl dark:border-white/10 md:p-8">
        <ol aria-label="Tahap belajar" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {stages.map((item, index) => {
            const state = index < activeStage || (done && index === activeStage) ? "complete" : index === activeStage ? "active" : "later";
            return (
              <li key={item.key} className="min-w-0">
                <div className={`h-1.5 rounded-full ${state === "complete" ? "bg-accent-500" : state === "active" ? "bg-accent-300" : "bg-slate-200 dark:bg-white/10"}`} />
                <p className={`mt-2 truncate text-[10px] font-black uppercase tracking-wide sm:text-[11px] ${state === "active" ? "text-brand-900 dark:text-accent-100" : state === "complete" ? "text-emerald-700 dark:text-emerald-200" : "text-slate-400"}`}>{item.key}</p>
              </li>
            );
          })}
        </ol>

        <section aria-live="polite" className="mt-5 rounded-2xl border border-emerald-950/10 bg-white/75 p-5 dark:border-white/10 dark:bg-white/[0.035] md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200">TAHAP {activeStage + 1} DARI {stages.length}</p>
            {done ? <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-900 dark:bg-emerald-300/15 dark:text-emerald-100">Pos selesai</span> : null}
          </div>
          <h2 className="font-display mt-3 text-2xl font-extrabold text-brand-950 dark:text-white md:text-3xl">{stage.title}</h2>
          <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-200 md:text-lg">{stage.content}</p>
          {stage.activity ? (
            <div className="mt-5 rounded-2xl border border-accent-500/20 bg-accent-300/[0.07] p-4 md:p-5">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-800 dark:text-accent-200">CEK PENERAPAN · TANPA NILAI</p>
              <h3 className="mt-2 text-base font-extrabold leading-7 text-brand-950 dark:text-white">{stage.activity.question}</h3>
              <fieldset className="mt-3 grid gap-2">
                <legend className="sr-only">Pilih satu jawaban</legend>
                {stage.activity.options.map((option) => (
                  <label key={option.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm font-semibold transition ${selectedOption === option.id ? "border-accent-500 bg-accent-300/15 text-brand-950 dark:text-white" : "border-emerald-950/10 bg-white/60 text-slate-700 hover:border-accent-500/40 dark:border-white/10 dark:bg-white/[0.035] dark:text-slate-200"}`}>
                    <input type="radio" name="learning-activity" value={option.id} checked={selectedOption === option.id} onChange={() => { setSelectedOption(option.id); setActivityResult(null); }} className="accent-emerald-700" />
                    <span>{option.text}</span>
                  </label>
                ))}
              </fieldset>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button type="button" disabled={!selectedOption || busy || activityResult?.is_correct === true} onClick={checkActivity} className="min-h-10 rounded-xl bg-brand-900 px-4 text-xs font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent-300 dark:text-brand-950">{busy ? "Memeriksa…" : "Periksa jawabanku"}</button>
                {activityResult ? <p role="status" className={`min-w-0 flex-1 text-sm font-bold leading-6 ${activityResult.is_correct ? "text-emerald-800 dark:text-emerald-200" : "text-amber-800 dark:text-amber-200"}`}>{activityResult.is_correct ? `Tepat. ${activityResult.correct_option_text ? `Jawaban: ${activityResult.correct_option_text}. ` : ""}` : "Belum tepat. Coba lagi. "}{activityResult.feedback}</p> : null}
              </div>
            </div>
          ) : null}
        </section>

        {sourceReference ? (
          <details className="mt-4 rounded-2xl border border-emerald-950/10 px-4 py-3 text-sm dark:border-white/10">
            <summary className="cursor-pointer font-extrabold text-brand-900 dark:text-accent-100">Rujukan penyusunan materi</summary>
            <p className="mt-3 leading-6 text-slate-600 dark:text-slate-300">{sourceReference}</p>
          </details>
        ) : null}

        {message ? <p role="alert" className="mt-4 rounded-xl border border-rose-300/40 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-900 dark:border-rose-200/15 dark:bg-rose-950/30 dark:text-rose-100">{message}</p> : null}
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {activeStage > 0 ? (
            <button type="button" disabled={busy} onClick={() => setActiveStage((current) => current - 1)} className="min-h-12 rounded-xl border border-emerald-950/15 px-5 text-sm font-extrabold text-brand-900 transition hover:bg-emerald-50 disabled:opacity-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5">← Tahap sebelumnya</button>
          ) : <span />}
          {done ? (
            <Link href={pathHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent-300 px-6 text-sm font-black text-brand-950 shadow-[0_4px_0_#789c27] hover:bg-accent-200">Kembali ke peta pos →</Link>
          ) : (
            <button type="button" disabled={busy || Boolean(stage.activity && activityResult?.is_correct !== true)} onClick={advance} className="min-h-12 rounded-xl bg-brand-900 px-6 text-sm font-black text-white shadow-[0_4px_0_#0b2826] transition hover:-translate-y-0.5 hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60 dark:bg-accent-300 dark:text-brand-950 dark:shadow-[0_4px_0_#789c27] dark:hover:bg-accent-200">
              {busy ? "Menyimpan…" : activeStage === stages.length - 1 ? "Tuntaskan pos" : "Lanjut ke tahap berikutnya →"}
            </button>
          )}
        </div>
      </div>
      <p className="mt-4 text-center text-xs leading-5 text-slate-500 dark:text-slate-400">Menyelesaikan materi membuka pos berikutnya. Penyelesaian materi tidak menambah nilai kompetensi secara otomatis.</p>
    </article>
  );
}
