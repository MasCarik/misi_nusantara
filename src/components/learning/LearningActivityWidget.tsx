"use client";

import { useState } from "react";
import { checkLearningPostActivityAction } from "@/app/belajar/actions";
import { IconPen } from "@/components/brand/Icons";
import { LearningWhiteboard } from "@/components/learning/LearningWhiteboard";
import type { ChoiceLearningActivity, LearningActivityView } from "@/lib/learning-path/types";

type ActivityResult = {
  is_correct: boolean;
  feedback: string;
  correct_option_text: string | null;
  attempt_count: number;
};

function moveItem(values: string[], index: number, direction: -1 | 1) {
  const destination = index + direction;
  if (destination < 0 || destination >= values.length) return values;
  const next = [...values];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

function isChoiceActivity(activity: LearningActivityView): activity is ChoiceLearningActivity {
  return activity.type === undefined || activity.type === "choice";
}

export function LearningActivityWidget({
  postId,
  activity,
  onCorrectChange,
}: {
  postId: string;
  activity: LearningActivityView;
  onCorrectChange: (isCorrect: boolean) => void;
}) {
  const [selectedOption, setSelectedOption] = useState("");
  const [order, setOrder] = useState(() => activity.type === "sequence" ? activity.items.map((item) => item.id) : []);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActivityResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const activityLabel = activity.type === "sequence"
    ? "SUSUN URUTAN"
    : activity.type === "categorize"
      ? "KELOMPOKKAN CONTOH"
      : "PILIH JAWABAN";
  const ready = isChoiceActivity(activity)
    ? selectedOption.length > 0
    : activity.type === "sequence"
      ? order.length === activity.items.length
      : activity.items.every((item) => Boolean(assignments[item.id]));

  function clearResult() {
    setResult(null);
    onCorrectChange(false);
  }

  function updateOption(value: string) {
    setSelectedOption(value);
    clearResult();
  }

  function updateOrder(index: number, direction: -1 | 1) {
    setOrder((current) => moveItem(current, index, direction));
    clearResult();
  }

  function updateAssignment(itemId: string, categoryId: string) {
    setAssignments((current) => ({ ...current, [itemId]: categoryId }));
    clearResult();
  }

  async function checkAnswer() {
    if (!ready || busy) return;
    const submitted = isChoiceActivity(activity)
      ? selectedOption
      : activity.type === "sequence"
        ? JSON.stringify({ type: "sequence", order })
        : JSON.stringify({ type: "categorize", assignments });
    setBusy(true);
    setMessage("");
    try {
      const checked = await checkLearningPostActivityAction(postId, submitted);
      if (!checked.ok) {
        setMessage(checked.message);
        return;
      }
      setResult(checked);
      onCorrectChange(checked.is_correct);
    } catch {
      setMessage("Jawaban belum dapat diperiksa. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="learning-activity-question" className="mt-6 rounded-2xl border border-accent-500/25 bg-[linear-gradient(145deg,rgba(217,249,157,.12),rgba(255,255,255,.035))] p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-800 dark:text-accent-200">CEK PENERAPAN · TANPA NILAI</p>
        <span className="rounded-full border border-emerald-700/15 bg-white/45 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-800 dark:border-white/10 dark:bg-white/5 dark:text-accent-100">{activityLabel}</span>
      </div>
      <h3 id="learning-activity-question" className="mt-2 text-base font-extrabold leading-7 text-brand-950 dark:text-white">{activity.question}</h3>
      <details className="group mt-4 rounded-xl border border-emerald-950/10 bg-white/35 px-3 dark:border-white/10 dark:bg-white/[0.025]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 text-sm font-extrabold text-brand-950 marker:content-none dark:text-white">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent-300/20 text-brand-900 dark:text-accent-200"><IconPen size={18} /></span>
          <span className="min-w-0 flex-1">Buka papan coret</span>
          <span className="hidden text-xs font-semibold text-slate-500 sm:inline dark:text-slate-400">Mouse · sentuh · stylus</span>
          <span aria-hidden="true" className="text-lg text-accent-700 transition-transform group-open:rotate-180 dark:text-accent-200">⌄</span>
        </summary>
        <LearningWhiteboard />
      </details>

      {isChoiceActivity(activity) ? (
        <fieldset className="mt-4 grid gap-2">
          <legend className="sr-only">Pilih satu jawaban</legend>
          {activity.options.map((option, index) => (
            <label key={option.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm font-semibold transition ${selectedOption === option.id ? "border-accent-500 bg-accent-300/15 text-brand-950 dark:text-white" : "border-emerald-950/10 bg-white/60 text-slate-700 hover:border-accent-500/40 dark:border-white/10 dark:bg-white/[0.035] dark:text-slate-200"}`}>
              <input type="radio" name="learning-activity" value={option.id} checked={selectedOption === option.id} disabled={busy} onChange={() => updateOption(option.id)} className="accent-emerald-700" />
              <span className="mr-1 text-xs font-black text-emerald-700 dark:text-accent-200">{String.fromCharCode(65 + index)}</span>
              <span>{option.text}</span>
            </label>
          ))}
        </fieldset>
      ) : activity.type === "sequence" ? (
        <ol className="mt-4 space-y-2" aria-label="Urutan yang kamu susun">
          {order.map((itemId, index) => {
            const item = activity.items.find((entry) => entry.id === itemId);
            if (!item) return null;
            return (
              <li key={itemId} className="flex items-center gap-3 rounded-xl border border-emerald-950/10 bg-white/65 p-3 dark:border-white/10 dark:bg-white/[0.035]">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-900/10 text-sm font-black text-emerald-800 dark:bg-accent-300/10 dark:text-accent-200">{index + 1}</span>
                <span className="min-w-0 flex-1 text-sm font-semibold leading-6 text-brand-950 dark:text-slate-100">{item.text}</span>
                <div className="flex shrink-0 gap-1">
                  <button type="button" aria-label={`Naikkan urutan: ${item.text}`} disabled={index === 0 || busy} onClick={() => updateOrder(index, -1)} className="grid size-9 place-items-center rounded-lg border border-emerald-950/10 font-bold text-brand-900 disabled:opacity-30 dark:border-white/10 dark:text-white">↑</button>
                  <button type="button" aria-label={`Turunkan urutan: ${item.text}`} disabled={index === order.length - 1 || busy} onClick={() => updateOrder(index, 1)} className="grid size-9 place-items-center rounded-lg border border-emerald-950/10 font-bold text-brand-900 disabled:opacity-30 dark:border-white/10 dark:text-white">↓</button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-4 space-y-2">
          {activity.items.map((item, index) => (
            <label key={item.id} className="grid gap-2 rounded-xl border border-emerald-950/10 bg-white/65 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(9rem,0.7fr)] sm:items-center dark:border-white/10 dark:bg-white/[0.035]">
              <span className="text-sm font-semibold leading-6 text-brand-950 dark:text-slate-100"><span className="mr-2 text-xs font-black text-emerald-700 dark:text-accent-200">{String(index + 1).padStart(2, "0")}</span>{item.text}</span>
              <select value={assignments[item.id] ?? ""} disabled={busy} onChange={(event) => updateAssignment(item.id, event.target.value)} aria-label={`Kelompok untuk ${item.text}`} className="min-h-10 rounded-lg border border-emerald-950/15 bg-white px-3 text-sm font-semibold text-brand-950 outline-none focus:border-emerald-600 dark:border-white/15 dark:bg-slate-900 dark:text-white">
                <option value="">Pilih kelompok</option>
                {activity.categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="button" disabled={!ready || busy || result?.is_correct === true} onClick={checkAnswer} className="min-h-11 rounded-xl bg-brand-900 px-4 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent-300 dark:text-brand-950">
          {busy ? "Memeriksa…" : result?.is_correct ? "Sudah tepat" : "Periksa jawabanku"}
        </button>
        {result ? (
          <p role="status" className={`min-w-0 flex-1 text-sm font-bold leading-6 ${result.is_correct ? "text-emerald-800 dark:text-emerald-200" : "text-amber-800 dark:text-amber-200"}`}>
            {result.is_correct ? `Tepat. ${result.correct_option_text ? `Jawaban: ${result.correct_option_text}. ` : ""}` : "Belum tepat. Gunakan petunjuk ini untuk mencoba lagi. "}{result.feedback}
          </p>
        ) : null}
        {message ? <p role="alert" className="text-sm font-bold text-rose-800 dark:text-rose-200">{message}</p> : null}
      </div>
      {result && !result.is_correct ? <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">Perbaiki susunan atau pilihanmu, lalu periksa kembali. Jawaban benar akan membuka tahap berikutnya.</p> : null}
    </section>
  );
}
