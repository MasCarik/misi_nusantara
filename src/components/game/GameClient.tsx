"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  startSessionAction,
  submitSessionAction,
  checkAnswerAction,
  type ScorePayload,
  type SessionPayload,
} from "@/app/play/actions";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBatik,
  IconCheck,
  IconDuel,
  IconFlash,
  IconPath,
  IconSpark,
  IconTemple,
  type IconProps,
} from "@/components/brand/Icons";
import { comboMultiplier, formatMultiplier } from "@/lib/game/scoring";
import type { GameModeId } from "@/lib/game/types";

const MODES: {
  id: GameModeId;
  title: string;
  description: string;
  Icon: (props: IconProps) => React.JSX.Element;
  tone: string;
  meta: string;
}[] = [
  {
    id: "quick_mission",
    title: "Misi Kilat",
    description: "Pemanasan singkat untuk mengasah ingatan.",
    Icon: IconFlash,
    tone: "bg-accent-100 text-accent-700",
    meta: "5 soal · tanpa batas waktu",
  },
  {
    id: "random_practice",
    title: "Latihan Acak",
    description: "Kesulitan menyesuaikan kemampuanmu secara otomatis.",
    Icon: IconPath,
    tone: "bg-brand-100 text-brand-700",
    meta: "10 soal · adaptif",
  },
  {
    id: "academy_exam",
    title: "Ujian Akademi",
    description: "Umpan balik diberikan setelah seluruh soal selesai.",
    Icon: IconTemple,
    tone: "bg-sky-100 text-sky-700",
    meta: "20 soal · 120 detik/soal",
  },
  {
    id: "duel_arena",
    title: "Arena Duel",
    description: "Adu ketepatan di bawah tekanan waktu.",
    Icon: IconDuel,
    tone: "bg-rose-100 text-rose-700",
    meta: "10 soal · 30 detik/soal",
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
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<ScorePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [combo, setCombo] = useState(0);
  const [reveal, setReveal] = useState<{
    isCorrect: boolean;
    feedback: string;
  } | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const startedAtRef = useRef<number>(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const begin = useCallback((mode: GameModeId) => {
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
        setIsEphemeral(payload.isEphemeral);
        setCombo(0);
        setReveal(null);
        startedAtRef.current = Date.now();
        setPhase("playing");
      } catch {
        setError("Gagal memulai misi. Silakan coba lagi.");
      }
    });
  }, []);

  // Pindahkan fokus ke judul soal saat soal berganti — penting untuk pengguna
  // pembaca layar agar tahu soal baru sudah tampil.
  useEffect(() => {
    if (phase === "playing") {
      headingRef.current?.focus();
    }
  }, [phase, current]);

  function submitAnswer() {
    if (!session || selected === "" || reveal !== null) return;

    const question = session.questions[current];
    const next: Answer[] = [
      ...answers,
      {
        questionId: question.id,
        response: selected,
        elapsedMs: Date.now() - startedAtRef.current,
      },
    ];

    setAnswers(next);

    // Mode dengan umpan balik langsung menampilkan hasil sebelum lanjut.
    // Inilah yang membuat combo terasa: anak melihat rantainya tumbuh.
    if (session.immediateFeedback) {
      setIsChecking(true);
      startTransition(async () => {
        try {
          const verdict = await checkAnswerAction(question.id, selected);
          setReveal(verdict);
          setCombo(verdict.isCorrect ? combo + 1 : 0);
        } catch {
          // Bila pemeriksaan gagal, jangan hentikan permainan — lanjut saja
          // tanpa menampilkan hasil, dan biarkan penilaian akhir yang menentukan.
          setReveal({ isCorrect: false, feedback: "" });
          setCombo(0);
        } finally {
          setIsChecking(false);
        }
      });
      return;
    }

    setSelected("");
    startedAtRef.current = Date.now();

    if (current + 1 < session.questions.length) {
      setCurrent(current + 1);
      return;
    }

    startTransition(async () => {
      try {
        const scored = await submitSessionAction(session.mode, session.sessionId, next);
        setResult(scored);
        setPhase("result");
      } catch {
        setError("Gagal menilai jawaban. Silakan coba lagi.");
      }
    });
  }

  /** Lanjut ke soal berikutnya setelah umpan balik langsung ditampilkan. */
  function advance() {
    if (!session) return;

    setReveal(null);
    setSelected("");
    startedAtRef.current = Date.now();

    if (current + 1 < session.questions.length) {
      setCurrent(current + 1);
      return;
    }

    startTransition(async () => {
      try {
        const scored = await submitSessionAction(
          session.mode,
          session.sessionId,
          answers
        );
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
        <div className="max-w-2xl">
          <p className="eyebrow text-brand-700">Peta Petualangan</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-brand-950 md:text-5xl">
            Pilih Misimu
          </h1>
          <p className="mt-4 text-sm leading-7 text-sand-600">
            Materi disesuaikan dengan jenjang kelas {initialGrade}. Setiap
            jawaban dinilai di server, jadi hasilmu selalu jujur.
          </p>
        </div>

        {isEphemeral ? (
          <p className="mt-6 rounded-2xl border border-warn-200 bg-warn-50 px-4 py-3 text-xs font-semibold leading-6 text-warn-800">
            Progres belum tersimpan: penyimpanan sedang disiapkan. Kamu tetap
            bisa bermain dan melihat hasilmu sekarang.
          </p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-danger-200 bg-danger-50 px-5 py-4 text-sm font-semibold text-danger-800"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              disabled={isPending}
              onClick={() => begin(mode.id)}
              className="surface-card surface-interactive group p-6 text-left disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${mode.tone}`}
                >
                  <mode.Icon size={26} />
                </span>
              </div>

              <h2 className="mt-5 text-xl font-extrabold text-brand-950">
                {mode.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-sand-600">
                {mode.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-brand-900/8 pt-4">
                <span className="text-2xs font-bold uppercase tracking-wider text-sand-600">
                  {mode.meta}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700">
                  {isPending ? "Menyiapkan…" : "Mulai"}
                  {isPending ? null : <IconArrowRight size={15} />}
                </span>
              </div>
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
    const isLast = current + 1 === session.questions.length;

    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-sand-600">
            Soal {current + 1} dari {session.questions.length}
          </p>
          <span className="rounded-full bg-brand-100 px-3 py-1 text-2xs font-extrabold text-brand-800">
            Kelas {question.grade}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={current + 1}
          aria-valuemin={1}
          aria-valuemax={session.questions.length}
          aria-label="Kemajuan misi"
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-brand-900/8"
        >
          <div
            className="h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-[var(--ease-soft)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="surface-card mt-6 p-7 md:p-8">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-lg font-bold leading-8 text-brand-950 outline-none md:text-xl"
          >
            {question.prompt}
          </h2>

          {question.contextRef ? (
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-accent-50 px-3.5 py-2 text-xs font-bold text-accent-800">
              <IconBatik size={14} />
              Konteks Nusantara:{" "}
              {question.contextRef.replace(/-/g, " ").replace("species", "flora & fauna")}
            </p>
          ) : null}

          {question.type === "short_answer" ? (
            <div className="mt-6">
              <label
                htmlFor="jawaban"
                className="mb-2 block text-2xs font-extrabold uppercase tracking-wider text-sand-600"
              >
                Jawabanmu
              </label>
              <input
                id="jawaban"
                type="text"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitAnswer();
                }}
                autoComplete="off"
                placeholder="Tulis jawabanmu di sini"
                className="w-full rounded-xl border border-brand-900/12 bg-sand-50 px-4 py-3.5 text-sm font-medium text-brand-950 outline-none transition placeholder:text-sand-600 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10"
              />
            </div>
          ) : (
            <div
              role="radiogroup"
              aria-label="Pilihan jawaban"
              className="mt-6 space-y-3"
            >
              {question.options.map((option) => {
                const isChosen = selected === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isChosen}
                    disabled={reveal !== null}
                    onClick={() => setSelected(option.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition ${
                      isChosen
                        ? "border-brand-600 bg-brand-50 text-brand-900 ring-4 ring-brand-600/10"
                        : "border-brand-900/12 bg-sand-50 text-sand-800 hover:border-brand-400 hover:bg-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        isChosen
                          ? "border-brand-600 bg-brand-600"
                          : "border-sand-300"
                      }`}
                    >
                      {isChosen ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      ) : null}
                    </span>
                    {option.text}
                  </button>
                );
              })}
            </div>
          )}

          {/* ---------- PANEL UMPAN BALIK LANGSUNG ---------- */}
          {reveal ? (
            <div
              role="status"
              aria-live="polite"
              className={`mt-7 rounded-2xl border p-5 ${
                reveal.isCorrect
                  ? "border-success-200 bg-success-50"
                  : "border-warn-200 bg-warn-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 shrink-0 ${
                    reveal.isCorrect ? "text-success-600" : "text-warn-600"
                  }`}
                >
                  {reveal.isCorrect ? (
                    <IconCheck size={20} />
                  ) : (
                    <IconSpark size={20} />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-extrabold ${
                      reveal.isCorrect ? "text-success-800" : "text-warn-800"
                    }`}
                  >
                    {reveal.isCorrect ? "Benar!" : "Belum tepat"}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-sand-700">
                    {reveal.feedback}
                  </p>

                  {/* Lencana combo: hanya muncul saat rantai sudah berarti,
                      supaya perayaan tetap terasa istimewa. */}
                  {reveal.isCorrect && combo >= 2 ? (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent-400 px-3 py-1.5 text-2xs font-extrabold text-brand-950">
                      <IconFlash size={13} />
                      Rantai {combo} · pengganda{" "}
                      {formatMultiplier(comboMultiplier(combo))}
                    </p>
                  ) : null}

                  {!reveal.isCorrect && combo > 0 ? (
                    <p className="mt-3 text-2xs font-bold text-warn-700">
                      Rantai {combo} putus. Mulai lagi dari awal — kamu bisa.
                    </p>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={advance}
                disabled={isPending}
                className="mt-5 w-full rounded-xl bg-brand-900 px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-brand-800 disabled:bg-sand-300"
              >
                {isPending
                  ? "Menyiapkan…"
                  : isLast
                    ? "LIHAT HASIL"
                    : "LANJUT"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={selected === "" || isPending || isChecking}
              onClick={submitAnswer}
              className="mt-7 w-full rounded-xl bg-brand-900 px-5 py-4 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-sand-300 disabled:text-sand-500 disabled:shadow-none"
            >
              {isPending || isChecking
                ? "Menilai…"
                : isLast
                  ? "SELESAIKAN MISI"
                  : "JAWAB"}
            </button>
          )}

          {/* Indikator rantai berjalan — hanya saat mode memberi umpan balik
              langsung dan rantai sudah mulai terbentuk. */}
          {session.immediateFeedback && combo >= 2 && !reveal ? (
            <p className="mt-4 flex items-center justify-center gap-2 text-2xs font-extrabold text-accent-700">
              <IconFlash size={14} />
              Rantai {combo} terjaga · pengganda{" "}
              {formatMultiplier(comboMultiplier(combo))}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setPhase("choose")}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-sand-600 transition hover:text-brand-800"
        >
          <IconArrowLeft size={15} />
          Keluar dari misi
        </button>
      </div>
    );
  }

  // ---------- HASIL ----------
  if (phase === "result" && result) {
    const percent = Math.round(result.accuracy * 100);
    const isStrong = percent >= 80;
    const isPassing = percent >= 60;

    return (
      <div className="mx-auto max-w-2xl">
        <div className="relative overflow-hidden rounded-[var(--radius-panel)] bg-brand-950 px-7 py-10 text-center text-white shadow-[0_24px_60px_-12px_rgb(12_38_33/0.5)] md:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[36px] border-white/4"
          />

          <div className="relative">
            <p className="eyebrow text-accent-300">Misi Selesai</p>

            <p className="mt-4 text-[4.5rem] font-extrabold leading-none tabular-nums">
              {percent}
              <span className="text-3xl text-brand-300">%</span>
            </p>

            <p className="mt-3 text-sm text-brand-100/85">
              {result.correctCount} dari {result.answers.length} soal benar
            </p>

            <p className="mx-auto mt-5 max-w-md text-sm font-semibold leading-7 text-accent-200">
              {isStrong
                ? "Luar biasa! Penguasaanmu sudah sangat baik."
                : isPassing
                  ? "Bagus! Sedikit lagi menuju penguasaan penuh."
                  : "Tetap semangat — coba lagi dan kamu akan meningkat."}
            </p>

            <dl className="mt-8 grid grid-cols-3 gap-3">
              <ResultStat label="Poin" value={String(result.totalPoints)} />
              <ResultStat label="XP" value={String(result.xpAwarded)} />
              <ResultStat
                label={result.totalXp === null ? "Maks" : "Total XP"}
                value={String(
                  result.totalXp === null ? result.maxPoints : result.totalXp
                )}
              />
            </dl>

            {/* Rantai terpanjang dirayakan hanya bila bermakna (≥3).
                Memamerkan rantai 1 atau 2 membuat perayaan kehilangan arti. */}
            {result.longestCombo >= 3 ? (
              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent-300/30 bg-accent-400/12 px-4 py-2 text-xs font-extrabold text-accent-200">
                <IconBatik size={14} />
                Rantai terpanjang {result.longestCombo} jawaban benar beruntun
              </p>
            ) : null}
          </div>
        </div>

        <h2 className="mt-8 text-lg font-extrabold text-brand-950">
          Umpan balik per soal
        </h2>

        <ol className="mt-4 space-y-3">
          {result.answers.map((answer, index) => (
            <li
              key={answer.questionId}
              className={`rounded-2xl border p-4 ${
                answer.isCorrect
                  ? "border-success-200 bg-success-50"
                  : "border-warn-200 bg-warn-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 shrink-0 ${
                    answer.isCorrect ? "text-success-600" : "text-warn-600"
                  }`}
                >
                  {answer.isCorrect ? (
                    <IconCheck size={19} />
                  ) : (
                    <IconSpark size={19} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-2xs font-extrabold uppercase tracking-wider text-sand-600">
                      Soal {index + 1}
                    </p>
                    {answer.multiplier > 1 ? (
                      <span className="mr-2 inline-flex items-center rounded-full bg-accent-400 px-2 py-0.5 text-2xs font-extrabold text-brand-950">
                        {formatMultiplier(answer.multiplier)}
                      </span>
                    ) : null}
                    <span
                      className={`text-2xs font-extrabold tabular-nums ${
                        answer.isCorrect ? "text-success-600" : "text-warn-600"
                      }`}
                    >
                      {answer.awardedPoints} poin
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-brand-950">
                    {answer.feedback}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setPhase("choose")}
            className="rounded-xl bg-brand-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800"
          >
            MAIN LAGI
          </button>
          <Link
            href="/"
            className="rounded-xl border border-brand-900/15 px-6 py-3.5 text-sm font-bold text-brand-900 transition hover:bg-brand-50"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return null;
}

function ResultStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/8 px-3 py-4 backdrop-blur-sm">
      <dt className="text-2xs font-bold uppercase tracking-[0.14em] text-brand-300">
        {label}
      </dt>
      <dd className="mt-1 text-xl font-extrabold tabular-nums">{value}</dd>
    </div>
  );
}
