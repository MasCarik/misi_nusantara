"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  startSessionAction,
  submitSessionAction,
  type ScorePayload,
  type SessionPayload,
} from "@/app/play/actions";
import type { GameModeId } from "@/lib/game/types";

const MODES: { id: GameModeId; title: string; description: string; icon: string }[] = [
  {
    id: "quick_mission",
    title: "Misi Kilat",
    description: "5 soal singkat untuk pemanasan.",
    icon: "⚡",
  },
  {
    id: "random_practice",
    title: "Latihan Acak",
    description: "10 soal dengan tingkat kesulitan menyesuaikan kemampuanmu.",
    icon: "🧭",
  },
  {
    id: "academy_exam",
    title: "Ujian Akademi",
    description: "20 soal, tanpa umpan balik sampai selesai.",
    icon: "🏛️",
  },
  {
    id: "duel_arena",
    title: "Arena Duel",
    description: "10 soal dengan batas waktu 30 detik per soal.",
    icon: "⚔️",
  },
];

type Phase = "choose" | "playing" | "result";

interface Answer {
  questionId: string;
  response: string;
  elapsedMs: number;
}

export function GameClient({ initialGrade }: { initialGrade: number }) {
  const [phase, setPhase] = useState<Phase>("choose");
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [result, setResult] = useState<ScorePayload | null>(null);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function begin(mode: GameModeId) {
    setError(null);
    startTransition(async () => {
      try {
        const payload = await startSessionAction(mode);
        if (payload.questions.length === 0) {
          setError("Belum ada soal untuk jenjangmu. Coba lagi nanti ya.");
          return;
        }
        setSession(payload);
        setAnswers([]);
        setCurrent(0);
        setSelected("");
        setResult(null);
        setStartedAt(Date.now());
        setPhase("playing");
      } catch {
        setError("Gagal memulai misi. Silakan coba lagi.");
      }
    });
  }

  function submitAnswer() {
    if (!session || selected === "") return;

    const question = session.questions[current];
    const elapsed = Date.now() - startedAt;
    const next: Answer[] = [
      ...answers,
      { questionId: question.id, response: selected, elapsedMs: elapsed },
    ];

    setAnswers(next);
    setSelected("");
    setStartedAt(Date.now());

    if (current + 1 < session.questions.length) {
      setCurrent(current + 1);
      return;
    }

    startTransition(async () => {
      try {
        const scored = await submitSessionAction(session.mode, next);
        setResult(scored);
        setPhase("result");
      } catch {
        setError("Gagal menilai jawaban. Silakan coba lagi.");
      }
    });
  }

  // ---------- PILIH MODE ----------
  if (phase === "choose") {
    return (
      <div>
        <div className="rounded-3xl bg-emerald-950 p-7 text-white md:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
            Peta Petualangan
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Pilih Misimu
          </h1>
          <p className="mt-3 text-sm text-emerald-100/80">
            Materi disesuaikan dengan jenjang kelas {initialGrade}. Setiap
            jawaban dinilai di server, jadi hasilmu selalu jujur.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              disabled={isPending}
              onClick={() => begin(mode.id)}
              className="rounded-2xl border border-emerald-900/10 bg-white p-6 text-left transition hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-3xl">
                {mode.icon}
              </div>
              <h2 className="mt-5 text-xl font-black text-emerald-950">
                {mode.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {mode.description}
              </p>
              <span className="mt-5 inline-block text-xs font-black tracking-wider text-emerald-700">
                {isPending ? "MENYIAPKAN…" : "MULAI →"}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ---------- BERMAIN ----------
  if (phase === "playing" && session) {
    const question = session.questions[current];
    const progress = ((current + 1) / session.questions.length) * 100;

    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          <span>
            Soal {current + 1} dari {session.questions.length}
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
            Kelas {question.grade}
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-6 rounded-3xl border border-emerald-900/10 bg-white p-7">
          <p className="text-lg font-bold leading-8 text-emerald-950">
            {question.prompt}
          </p>

          {question.contextRef ? (
            <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              ✦ Konteks Nusantara: {question.contextRef.replace(/-/g, " ")}
            </p>
          ) : null}

          {question.type === "short_answer" ? (
            <input
              type="text"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitAnswer();
              }}
              placeholder="Tulis jawabanmu di sini"
              className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-600 focus:bg-white"
            />
          ) : (
            <div className="mt-5 space-y-3">
              {question.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelected(option.id)}
                  className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                    selected === option.id
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                  }`}
                >
                  {option.text}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={selected === "" || isPending}
            onClick={submitAnswer}
            className="mt-6 w-full rounded-xl bg-emerald-900 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending
              ? "Menilai…"
              : current + 1 < session.questions.length
                ? "JAWAB & LANJUT"
                : "SELESAIKAN MISI"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPhase("choose")}
          className="mt-5 text-xs font-bold text-slate-500 transition hover:text-emerald-800"
        >
          ← Keluar dari misi
        </button>
      </div>
    );
  }

  // ---------- HASIL ----------
  if (phase === "result" && result) {
    const percent = Math.round(result.accuracy * 100);

    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl bg-emerald-950 p-7 text-center text-white md:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
            Misi Selesai
          </p>
          <p className="mt-3 text-6xl font-black">{percent}%</p>
          <p className="mt-2 text-sm text-emerald-100/80">
            {result.correctCount} dari {result.answers.length} soal benar
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-900/60 p-4">
              <p className="text-xs font-bold text-emerald-300">POIN</p>
              <p className="mt-1 text-xl font-black">{result.totalPoints}</p>
            </div>
            <div className="rounded-2xl bg-emerald-900/60 p-4">
              <p className="text-xs font-bold text-emerald-300">XP</p>
              <p className="mt-1 text-xl font-black">{result.xpAwarded}</p>
            </div>
            <div className="rounded-2xl bg-emerald-900/60 p-4">
              <p className="text-xs font-bold text-emerald-300">MAKS</p>
              <p className="mt-1 text-xl font-black">{result.maxPoints}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {result.answers.map((answer, index) => (
            <div
              key={answer.questionId}
              className={`rounded-2xl border p-4 ${
                answer.isCorrect
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-amber-200 bg-amber-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg">{answer.isCorrect ? "✅" : "💡"}</span>
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    Soal {index + 1}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-950">
                    {answer.feedback}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {answer.awardedPoints} poin
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setPhase("choose")}
            className="rounded-xl bg-emerald-900 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-800"
          >
            MAIN LAGI
          </button>
          <Link
            href="/"
            className="rounded-xl border border-emerald-900/15 px-5 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
