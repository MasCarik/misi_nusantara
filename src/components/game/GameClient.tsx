"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startSessionAction,
  submitSessionAction,
  checkAnswerAction,
  type ScorePayload,
  type SessionPayload,
} from "@/app/play/actions";
import { setActiveGradeAction } from "@/app/grade/actions";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBatik,
  IconCheck,
  IconClose,
  IconDuel,
  IconFlash,
  IconPath,
  IconSpark,
  IconTemple,
  type IconProps,
} from "@/components/brand/Icons";
import { comboMultiplier, formatMultiplier } from "@/lib/game/scoring";
import { GameHud } from "@/components/game/GameHud";
import { QuestionTimer } from "@/components/game/QuestionTimer";
import { SubjectMark } from "@/components/brand/SubjectMark";
import type { GameModeId } from "@/lib/game/types";
import {
  JENJANG_MAKSIMUM,
  JENJANG_MINIMUM,
} from "@/lib/curriculum/framework";
import { TrophyCrestIcon } from "@/components/ui/GameOrnaments";
import type { SubjectOption } from "@/lib/game/types";
import { publishMissionCompleted } from "@/lib/expedition/progress";
import { getSubjectTagline } from "@/lib/game/subject-taglines";
import { getSubjectLearningGuide } from "@/lib/game/subject-learning-guide";
import {
  getGuestStatsServerSnapshot,
  getGuestStatsSnapshot,
  recordGuestSession,
  subscribeToGuestStats,
} from "@/lib/game/guest-stats";
import {
  EXPEDITION_STOPS,
  getFollowingExpeditionStop,
  type ExpeditionStop,
} from "@/lib/expedition/itinerary";
import { createExpeditionMission } from "@/lib/missions/expedition";
import {
  getHabitReflection,
  HABIT_REFLECTIONS,
  type HabitReflectionId,
} from "@/lib/character/habits";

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
    description: "Pemanasan 5 soal tanpa diburu waktu.",
    Icon: IconFlash,
    tone: "bg-accent-100 text-accent-700",
    meta: "5 soal · tanpa batas waktu",
  },
  {
    id: "random_practice",
    title: "Latihan Acak",
    description: "Berlatih dengan soal yang diacak dari pelajaran pilihanmu.",
    Icon: IconPath,
    tone: "bg-brand-100 text-brand-700",
    meta: "10 soal · urutan acak",
  },
  {
    id: "academy_exam",
    title: "Ujian Akademi",
    description: "20 soal untuk menguji fokus dan kesiapanmu.",
    Icon: IconTemple,
    tone: "bg-sky-100 text-sky-700",
    meta: "20 soal · 120 detik/soal",
  },
  {
    id: "duel_arena",
    title: "Arena Duel",
    description: "Berpacu dengan waktu dan kumpulkan poin setinggi mungkin.",
    Icon: IconDuel,
    tone: "bg-rose-100 text-rose-700",
    meta: "10 soal · 30 detik/soal",
  },
];

function formatQuestionContext(contextRef: string): string {
  const label = contextRef
    .replace(/^expedition-/, "")
    .replace(/-/g, " ");
  return label.replace(/(^|\s)[a-z]/g, (letter) => letter.toUpperCase());
}

type Phase = "choose" | "playing" | "result";

interface Answer {
  questionId: string;
  response: string;
  elapsedMs: number;
}

/**
 * Rentang jenjang yang dapat dipilih pemain.
 *
 * Seluruh jenjang 4–9 ditawarkan, termasuk yang di atas jenjang pemain.
 * Membukanya tidak melemahkan apa pun: yang dilindungi bukan soalnya,
 * melainkan KUNCI JAWABANNYA — dan kunci tidak pernah dikirim ke browser,
 * karena setiap jawaban dinilai di server.
 */
/**
 * Mencatat sesi tamu ke perangkat.
 *
 * Sesi tamu dikenali dari `sessionId` yang null: tanpa sesi tersimpan, server
 * tidak punya tempat menyimpan apa pun untuk anak ini, sehingga seluruh
 * progresnya harus hidup di perangkat.
 *
 * Tanpa pencatatan ini, XP tamu HILANG begitu misi selesai — anak mengerjakan
 * misi dengan sungguh-sungguh lalu tidak melihat satu pun kemajuannya. Itu
 * mematikan justru motivasi mandiri yang ingin ditumbuhkan.
 *
 * Sesi akun tidak dicatat di sini: XP-nya sudah dihitung server.
 */
function recordGuestSessionIfGuest(
  scored: ScorePayload,
  sessionId: string | null
): void {
  if (sessionId !== null) return;

  recordGuestSession({
    totalPoints: scored.totalPoints,
    accuracy: scored.accuracy,
    correctCount: scored.correctCount,
    answeredCount: scored.answers.length,
  });
}

export function GameClient({
  initialGrade,
  initialGradeSelected,
  subjectsByGrade,
  initialSubjectId,
  expeditionStop,
}: {
  initialGrade: number;
  initialGradeSelected: boolean;
  /** Mata pelajaran yang benar-benar tersedia pada setiap jenjang. */
  subjectsByGrade: Readonly<Record<number, readonly SubjectOption[]>>;
  /** Mapel yang diminta lewat alamat halaman, bila memang dapat dimainkan. */
  initialSubjectId?: string;
  expeditionStop?: ExpeditionStop;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("choose");
  const [grade, setGrade] = useState(initialGrade);
  const [gradeSelected, setGradeSelected] = useState(initialGradeSelected);
  const subjects = subjectsByGrade[grade] ?? [];
  /**
   * Mata pelajaran yang dipilih pemain.
   *
   * `undefined` berarti "semua mata pelajaran untuk jenjang ini" — bukan
   * "tidak ada". Server memperlakukan keduanya secara berbeda, sehingga
   * membedakannya di sini penting.
   */
  const [subjectId, setSubjectId] = useState<string | undefined>(
    initialSubjectId
  );
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState<ScorePayload | null>(null);
  const [habitReflectionId, setHabitReflectionId] = useState<HabitReflectionId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEphemeral, setIsEphemeral] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [combo, setCombo] = useState(0);
  const [reveal, setReveal] = useState<{
    isCorrect: boolean;
    feedback: string;
    awardedPoints: number;
    explanation: string | null;
    correctAnswer: string | null;
  } | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  // Hasil tiap soal yang sudah dijawab, untuk titik kemajuan di HUD.
  /** Hasil per soal. `null` = sudah dijawab tetapi hasilnya belum diungkap
   *  (mode ujian), sehingga HUD tidak membocorkan benar/salah. */
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const [livesLeft, setLivesLeft] = useState<number | null>(null);
  const [isOutOfLives, setIsOutOfLives] = useState(false);
  /** Poin berjalan, akumulasi dari server — bukan hitungan klien. */
  const [runningPoints, setRunningPoints] = useState(0);
  /**
   * Statistik tamu di perangkat ini.
   *
   * Dibaca lewat `useSyncExternalStore`, mengikuti pola ThemeToggle. Server
   * mengembalikan nilai kosong dan klien membacanya dari localStorage, jadi
   * HTML pertama dan render klien tetap cocok. Setelah itu setiap perubahan
   * (mis. sesi baru selesai) langsung memperbarui tampilan.
   */
  const guestStats = useSyncExternalStore(
    subscribeToGuestStats,
    getGuestStatsSnapshot,
    getGuestStatsServerSnapshot
  );

  const startedAtRef = useRef<number>(0);
  const startRequestRef = useRef<{ context: string; id: string } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const begin = useCallback(
    (mode: GameModeId) => {
      if (!gradeSelected) {
        setError("Pilih kelas terlebih dahulu agar materi dan soal sesuai jenjangmu.");
        return;
      }
      setError(null);
      setHabitReflectionId(null);
      const context = `${mode}:${subjectId ?? ""}:${grade}:${expeditionStop?.id ?? ""}`;
      if (startRequestRef.current?.context !== context) {
        startRequestRef.current = { context, id: crypto.randomUUID() };
      }
      const requestId = startRequestRef.current.id;
      startTransition(async () => {
        try {
          const payload = await startSessionAction(
            mode,
            subjectId,
            grade,
            expeditionStop?.id,
            requestId
          );
          startRequestRef.current = null;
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
          setResults([]);
          setLivesLeft(payload.lives);
          setIsOutOfLives(false);
          setRunningPoints(0);
          startedAtRef.current = Date.now();
          setPhase("playing");
        } catch (caught) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Gagal memulai misi. Silakan coba lagi."
          );
        }
      });
    },
    // `subjectId` WAJIB ada di sini. Tanpa itu, callback memegang nilai mapel
    // dari render pertama, sehingga memilih mapel lalu langsung menekan mode
    // akan memulai sesi dengan mapel yang lama.
    [expeditionStop, grade, gradeSelected, subjectId]
  );

  const chooseGrade = useCallback(async (nextGrade: number) => {
    setGrade(nextGrade);
    setGradeSelected(true);
    setSubjectId(undefined);
    window.dispatchEvent(new CustomEvent("mission-grade-change", { detail: nextGrade }));
    const url = new URL(window.location.href);
    url.searchParams.set("kelas", String(nextGrade));
    url.searchParams.delete("mapel");
    url.searchParams.delete("tujuan");
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
    try {
      const result = await setActiveGradeAction(nextGrade);
      if (!result.ok) {
        document.cookie = `misi-nusantara-grade=${nextGrade}; Path=/; Max-Age=31536000; SameSite=Lax`;
      }
    } catch {
      document.cookie = `misi-nusantara-grade=${nextGrade}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }, [router]);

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
          const nextCombo = combo + 1;
          const verdict = await checkAnswerAction(
            question.id,
            selected,
            nextCombo,
            session.sessionId
          );
          setReveal(verdict);
          setCombo(verdict.isCorrect ? nextCombo : 0);
          setRunningPoints((prev) => prev + verdict.awardedPoints);
          setResults((prev) => [...prev, verdict.isCorrect]);

          // Nyawa hanya berkurang pada mode yang memang memakainya.
          if (session.lives !== null && !verdict.isCorrect) {
            setLivesLeft((prev) => {
              const left = Math.max(0, (prev ?? session.lives!) - 1);
              if (left === 0) setIsOutOfLives(true);
              return left;
            });
          }
        } catch {
          // Bila pemeriksaan gagal, jangan hentikan permainan — lanjut saja
          // tanpa menampilkan hasil, dan biarkan penilaian akhir yang menentukan.
          setReveal({
            isCorrect: false,
            feedback: "",
            awardedPoints: 0,
            explanation: null,
            correctAnswer: null,
          });
          setCombo(0);
        } finally {
          setIsChecking(false);
        }
      });
      return;
    }

    setSelected("");
    startedAtRef.current = Date.now();

    // Mode tanpa umpan balik langsung (Ujian Akademi, Arena Duel).
    //
    // Kemajuan dicatat sebagai `null`, bukan benar/salah: HUD tetap menunjukkan
    // bahwa soal sudah dijawab, tanpa memberi tahu hasilnya. Menampilkan hijau
    // atau merah di sini akan membocorkan hal yang justru sengaja ditahan mode
    // ini — dan membuat "umpan balik setelah selesai" kehilangan artinya.
    setResults((prev) => [...prev, null]);

    if (current + 1 < session.questions.length) {
      setCurrent(current + 1);
      return;
    }

    startTransition(async () => {
      try {
        const scored = await submitSessionAction(
          session.mode,
          session.sessionId,
          next,
          subjectId,
          grade,
          expeditionStop?.id
        );
        if (scored.sessionCompleted) {
          publishMissionCompleted(session.sessionId, expeditionStop?.id);
        }
        setResult(scored);
        recordGuestSessionIfGuest(scored, session.sessionId);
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

    // Nyawa habis mengakhiri misi lebih awal. Sesi tetap dinilai dengan soal
    // yang sudah dijawab — bukan dibatalkan — supaya usaha anak tidak hilang.
    const ending = isOutOfLives || current + 1 >= session.questions.length;

    if (!ending) {
      setCurrent(current + 1);
      return;
    }

    startTransition(async () => {
      try {
        const scored = await submitSessionAction(
          session.mode,
          session.sessionId,
          answers,
          subjectId,
          grade,
          expeditionStop?.id
        );
        if (scored.sessionCompleted) {
          publishMissionCompleted(session.sessionId, expeditionStop?.id);
        }
        setResult(scored);
        recordGuestSessionIfGuest(scored, session.sessionId);
        setPhase("result");
      } catch {
        setError("Gagal menilai jawaban. Silakan coba lagi.");
      }
    });
  }

  /**
   * Waktu soal habis.
   *
   * Soal dilewati APA ADANYA: tidak dijawab, tanpa poin, dan TIDAK mengurangi
   * nyawa. Menghukum dua kali — kehabisan waktu lalu dianggap salah — tidak
   * adil untuk anak yang sedang belajar.
   */
  function handleExpire() {
    if (!session || reveal !== null) return;

    // Catat sebagai belum dijawab (null), lalu maju.
    setResults((prev) => [...prev, null]);
    setReveal({
      isCorrect: false,
      feedback: "Waktu habis. Soal ini dilewati — tidak mengurangi nyawamu.",
      awardedPoints: 0,
      explanation: null,
      correctAnswer: null,
    });
    setCombo(0);
  }

  // ---------- PILIH MODE ----------
  if (phase === "choose") {
    const expeditionMission = expeditionStop
      ? createExpeditionMission(expeditionStop, grade)
      : null;
    const learningGuide = gradeSelected ? getSubjectLearningGuide(subjectId, grade) : null;
    return (
      <div>
        <div className="max-w-2xl">
          <p className="eyebrow text-brand-700">PETA MISIMU</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-brand-950 md:text-5xl">
            {expeditionStop
              ? `Jelajahi ${expeditionStop.name}`
              : "Siap berpetualang?"}
          </h1>
          <p className="mt-4 text-sm leading-7 text-sand-600">
            {expeditionStop
              ? "Baca fokus wilayahnya, pilih jenjang, lalu jawab lima soal khusus tentang pos ini untuk melanjutkan perjalanan."
              : "Pilih kelasmu, tentukan pelajaran, lalu mulai misi pertamamu."}
          </p>
        </div>

        {expeditionStop ? (
          <section className="mt-6 rounded-2xl border border-accent-300/30 bg-brand-900 p-5 text-white">
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-accent-300">
              Bab {expeditionStop.chapterName} · Pos {expeditionStop.order} dari{" "}
              {EXPEDITION_STOPS.length}
            </p>
            <h2 className="mt-1 text-xl font-extrabold">
              {expeditionStop.name}, {expeditionStop.province}
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/80">
              {expeditionStop.focus}
            </p>
            {expeditionMission ? (
              <>
                <p className="mt-4 text-xs font-black uppercase tracking-[0.14em] text-accent-300">
                  Tujuan perjalanan
                </p>
                <p className="mt-1 text-sm leading-6 text-white">
                  {expeditionMission.outcomes[0]}
                </p>
                <ol
                  aria-label="Tahap misi"
                  className="mt-4 grid gap-2 sm:grid-cols-3"
                >
                  {expeditionMission.stages.map((stage, index) => (
                    <li
                      key={stage.id}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                    >
                      <span className="block text-[10px] font-black uppercase tracking-wider text-accent-300">
                        Tahap {index + 1}
                      </span>
                      <span className="mt-0.5 block text-xs font-bold text-white">
                        {stage.title}
                      </span>
                      <span className="mt-1 block text-[11px] leading-5 text-white/70">
                        {stage.purpose}
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <p className="mt-2 text-xs leading-5 text-white/60">
              Bank soal khusus ekspedisi: IPAS untuk kelas 4–6 dan IPS untuk
              kelas 7–9.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex text-xs font-bold text-accent-300 underline decoration-accent-300/50 underline-offset-4"
            >
              Kembali ke peta ekspedisi
            </Link>
          </section>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {gradeSelected ? (
            <div className="inline-flex flex-wrap items-center gap-3 rounded-full border border-emerald-100/15 bg-[#102f25]/70 px-4 py-2 text-sm">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100/65">Jenjang aktif</span>
              <span className="font-extrabold text-white">Kelas {grade}</span>
              <Link href={`/?kelas=${grade}#ubah-kelas`} className="font-bold text-accent-200 underline decoration-accent-200/40 underline-offset-4 hover:text-white">Ganti kelas di Beranda</Link>
            </div>
          ) : (
            <label className="text-2xs font-extrabold uppercase tracking-wider text-sand-600">
              Pilih kelas
              <select
                aria-label="Pilih kelas"
                value=""
                disabled={isPending}
                onChange={(event) => {
                  const nextGrade = Number(event.target.value);
                  if (Number.isInteger(nextGrade)) void chooseGrade(nextGrade);
                }}
                className="ml-3 min-h-11 cursor-pointer rounded-full border border-brand-900/15 bg-white/85 px-4 text-sm font-extrabold normal-case tracking-normal text-brand-950 shadow-sm outline-none transition hover:border-brand-600/40 focus-visible:ring-2 focus-visible:ring-brand-600 disabled:cursor-wait disabled:opacity-60 dark:border-emerald-100/15 dark:bg-[#102f25] dark:text-[#f4f0e2]"
              >
                <option value="" disabled>Pilih kelas</option>
                {Array.from(
                  { length: JENJANG_MAKSIMUM - JENJANG_MINIMUM + 1 },
                  (_, i) => JENJANG_MINIMUM + i
                ).map((option) => (
                  <option key={option} value={option}>Kelas {option}</option>
                ))}
              </select>
            </label>
          )}
          {!gradeSelected ? <p className="mt-3 rounded-xl border border-accent-300/25 bg-accent-300/[0.08] px-4 py-3 text-sm font-semibold leading-6 text-brand-800 dark:text-emerald-50">Pilih kelasmu dulu. Setelah itu, pilihan mapel dan soal akan mengikuti jenjang tersebut.</p> : null}
        </div>

        {/* ============================================================
            PEMILIH MATA PELAJARAN.
            Hanya mata pelajaran yang BENAR-BENAR punya soal pada jenjang ini
            yang ditampilkan. Menampilkan yang belum berisi soal membuat
            pemain masuk ke permainan yang soalnya dari mata pelajaran lain —
            dan itu tampak seperti aplikasi rusak, padahal bahannya saja yang
            belum siap.

            Daftarnya disusun di server, karena penyusunannya membaca bank
            soal beserta kuncinya.
            ============================================================ */}
        {gradeSelected && !expeditionStop && subjects.length > 1 ? (
          <div className="mt-7">
            <p className="text-2xs font-extrabold uppercase tracking-wider text-sand-600">
              Pilih fokus belajarmu
            </p>
            <p className="mt-1 text-xs leading-5 text-sand-500 dark:text-emerald-100/65">
              Pilih satu pelajaran atau jelajahi soal campuran dari semua pelajaran.
            </p>
            <div
              role="radiogroup"
              aria-label="Pilih mata pelajaran"
              className="mt-3 flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="radio"
                aria-checked={subjectId === undefined}
                disabled={isPending}
                onClick={() => setSubjectId(undefined)}
                className={`choice-capsule inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                  subjectId === undefined
                    ? "border-brand-900 bg-brand-900 text-white shadow-[0_3px_10px_rgb(12_38_33/0.16)]"
                    : "border-brand-900/12 bg-white/80 text-brand-900 hover:border-brand-600/40 hover:bg-white dark:border-emerald-100/15 dark:bg-[#102f25] dark:text-[#f4f0e2] dark:hover:border-accent-300/40 dark:hover:bg-[#184332]"
                }`}
              >
                <IconSpark size={17} />
                Semua pelajaran
              </button>
              {subjects.map((option) => {
                const dipilih = option.id === subjectId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={dipilih}
                    disabled={isPending}
                    onClick={() => setSubjectId(option.id)}
                    className={`choice-capsule min-h-11 rounded-full border px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                      dipilih
                        ? "border-brand-900 bg-brand-900 text-white shadow-[0_3px_10px_rgb(12_38_33/0.16)]"
                        : "border-brand-900/12 bg-white/80 text-brand-900 hover:border-brand-600/40 hover:bg-white dark:border-emerald-100/15 dark:bg-[#102f25] dark:text-[#f4f0e2] dark:hover:border-accent-300/40 dark:hover:bg-[#184332]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <SubjectMark subjectId={option.id} compact />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm font-extrabold leading-tight">{option.name}</span>
                        <span className={`text-[10px] font-semibold leading-tight ${dipilih ? "text-white/75" : "text-sand-500 dark:text-emerald-100/60"}`}>
                          {getSubjectTagline(option.id)}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {learningGuide ? (
              <section
                aria-live="polite"
                aria-labelledby="subject-learning-focus"
                className="mt-4 rounded-2xl border border-brand-900/10 bg-white/65 p-4 shadow-sm dark:border-emerald-100/10 dark:bg-[#0c251e]/65"
              >
                <div className="flex items-start gap-3">
                  {subjectId ? (
                    <SubjectMark subjectId={subjectId} />
                  ) : (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-300/35 bg-accent-100/70 text-brand-800 dark:bg-accent-300/10 dark:text-accent-200">
                      <IconSpark size={22} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-brand-600 dark:text-accent-300">
                      Fokus belajar · {learningGuide.pathway === "sd" ? "SD/MI" : "SMP/MTs"}
                    </p>
                    <h2
                      id="subject-learning-focus"
                      className="mt-1 text-base font-extrabold text-brand-950 dark:text-[#f4f0e2]"
                    >
                      {learningGuide.title}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-sand-600 dark:text-emerald-100/75">
                      {learningGuide.description}
                    </p>
                  </div>
                </div>
                <ol className="mt-3 grid gap-2 sm:grid-cols-3" aria-label="Langkah belajar">
                  {learningGuide.steps.map((step, index) => (
                    <li
                      key={step}
                      className="rounded-xl border border-brand-900/8 bg-brand-50/75 px-2.5 py-2 text-center dark:border-emerald-100/10 dark:bg-[#14372b]"
                    >
                      <span className="block text-[9px] font-black uppercase tracking-wider text-brand-500 dark:text-accent-300">
                        Langkah {index + 1}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-bold leading-4 text-brand-900 dark:text-emerald-50">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-[11px] leading-5 text-sand-600 dark:text-emerald-100/70">
                  Setelah menjawab, baca pembahasan untuk memahami alasan di balik jawaban.
                </p>
              </section>
            ) : null}
          </div>
        ) : null}

        {gradeSelected ? <section className="relative mt-8 overflow-hidden rounded-[1.75rem] border border-[#d8fa72]/35 bg-gradient-to-br from-[#123642] via-[#17495a] to-[#216373] p-6 text-white shadow-[0_18px_46px_rgba(16,43,54,0.2)] md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border-[22px] border-white/[0.06]" />
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#d8fa72] text-[#102b36] shadow-lg shadow-black/10">
                <IconFlash size={27} />
              </span>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#d8fa72]">
                  Misi paling gampang buat mulai
                </p>
                <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
                  Misi Kilat
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
                  {expeditionStop
                    ? "Jawab lima soal tanpa timer. Selesaikan seluruh soal untuk mencatat pos ini dan membuka perjalanan berikutnya."
                    : "Jawab 5 soal tanpa timer, kumpulkan poin, dan lihat hasilmu."}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={() => begin("quick_mission")}
              className="btn-tactile-gold inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#d8fa72] px-5 py-3 text-sm font-black text-[#102b36] transition hover:bg-[#e9ff9c] disabled:cursor-wait disabled:opacity-70"
            >
              {isPending ? "Menyiapkan misi…" : "Ayo mulai!"}
              {isPending ? null : <IconArrowRight size={17} />}
            </button>
          </div>
        </section> : null}

        {gradeSelected && !expeditionStop ? (
          <div className="mt-9">
            <p className="eyebrow text-brand-700">PILIHAN TANTANGAN LAIN</p>
            <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-brand-950 md:text-3xl">
              Mau coba yang berbeda?
            </h2>
          </div>
        ) : null}

        {isEphemeral ? (
          <p className="mt-6 rounded-2xl border border-warn-200 bg-warn-50 px-4 py-3 text-xs font-semibold leading-6 text-warn-800">
            {expeditionStop
              ? "Pos ini tersimpan hanya di perangkat ini karena kamu bermain tanpa akun."
              : "Progres akun belum tersimpan. Kamu tetap bisa bermain dan melihat hasilmu sekarang."}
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

        {gradeSelected && !expeditionStop ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {MODES.filter((mode) => mode.id !== "quick_mission").map((mode) => (
            <button
              key={mode.id}
              type="button"
              disabled={isPending}
              onClick={() => begin(mode.id)}
              className="surface-card surface-interactive group p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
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
        ) : null}
      </div>
    );
  }

  // ---------- BERMAIN ----------
  if (phase === "playing" && session) {
    const question = session.questions[current];
    const isLast = current + 1 === session.questions.length;

    return (
      <div className="mx-auto max-w-2xl">
        {/* HUD: nyawa, kemajuan, poin, combo — dibaca sekali pandang. */}
        <GameHud
          total={session.questions.length}
          current={current}
          results={results}
          combo={combo}
          multiplierLabel={formatMultiplier(comboMultiplier(combo))}
          comboLabel={`Rantai ${combo}`}
          livesLeft={livesLeft}
          livesTotal={session.lives ?? 0}
          points={session.immediateFeedback ? runningPoints : null}
          timer={
            session.timeLimitSeconds === null ? null : (
              <QuestionTimer
                key={question.id}
                seconds={session.timeLimitSeconds}
                paused={reveal !== null}
                onExpire={handleExpire}
              />
            )
          }
        />

        {/* Kartu soal. Kunci transisi pada nomor soal agar tiap soal masuk
            dengan animasi — pergantian jadi terasa, bukan berkedip. */}
        <div
          key={question.id}
          className="surface-card mt-5 animate-fade-up overflow-hidden p-7 md:p-8"
        >
          {/* Pita atas: penanda jenis soal, memberi warna tanpa mengganggu. */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="eyebrow text-brand-700">
              Soal {current + 1} / {session.questions.length}
            </span>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-2xs font-extrabold text-brand-700">
              Kelas {question.grade}
            </span>
          </div>

          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-extrabold leading-9 text-brand-950 outline-none md:text-2xl md:leading-10"
          >
            {question.prompt}
          </h2>

          {question.sourceUrl || question.contextRef ? (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {question.sourceUrl ? (
                <a
                  href={question.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buka sumber rujukan soal ${current + 1} di tab baru`}
                  className="inline-flex min-h-10 items-center rounded-xl border border-brand-400/35 bg-brand-900 px-3.5 py-2 text-sm font-extrabold text-white underline decoration-white/45 underline-offset-4 transition hover:border-brand-300/60 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30"
                >
                  Lihat sumber rujukan ↗
                </a>
              ) : null}

              {question.contextRef ? (
                <p className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-brand-400/25 bg-brand-900/60 px-3.5 py-2 text-xs font-bold text-white">
                  <IconBatik size={14} />
                  Pos ekspedisi: {formatQuestionContext(question.contextRef)}
                </p>
              ) : null}
            </div>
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
              className="mt-6 space-y-2.5"
            >
              {question.options.map((option, index) => {
                const isChosen = selected === option.id;
                // Setelah dinilai, tandai pilihan anak: benar atau salah.
                // Sengaja TIDAK menunjukkan opsi mana yang benar — itu akan
                // membocorkan kunci dan membuka enumerasi bank soal.
                const isRevealed = reveal !== null;
                const isRight = isRevealed && isChosen && reveal.isCorrect;
                const isWrong = isRevealed && isChosen && !reveal.isCorrect;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isChosen}
                    disabled={isRevealed}
                    onClick={() => setSelected(option.id)}
                    className={`group flex w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-4 text-left text-sm font-bold transition-all duration-200 ease-[var(--ease-soft)] ${
                      isRight
                        ? "animate-pop border-success-500 bg-success-50 text-success-900"
                        : isWrong
                          ? "animate-shake border-danger-400 bg-danger-50 text-danger-900"
                          : isChosen
                            ? "border-brand-600 bg-brand-50 text-brand-900 shadow-[0_2px_12px_rgb(12_38_33/0.1)]"
                            : isRevealed
                              ? "border-brand-900/8 bg-sand-50 text-sand-500"
                              : "border-brand-900/10 bg-sand-50 text-sand-800 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-white hover:shadow-[0_4px_16px_rgb(12_38_33/0.08)]"
                    }`}
                  >
                    {/* Huruf pilihan: bahasa universal kuis. Membuat opsi
                        terasa sebagai jawaban, bukan tombol radio formulir. */}
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                        isRight
                          ? "bg-success-500 text-white"
                          : isWrong
                            ? "bg-danger-500 text-white"
                            : isChosen
                              ? "bg-brand-600 text-white"
                              : "bg-white text-brand-700 shadow-[0_1px_3px_rgb(12_38_33/0.1)] group-hover:bg-brand-600 group-hover:text-white"
                      }`}
                    >
                      {isRight ? (
                        <IconCheck size={16} />
                      ) : isWrong ? (
                        <IconClose size={16} />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <span className="min-w-0 flex-1 leading-6">{option.text}</span>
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
              className={`feedback-panel mt-7 animate-pop rounded-2xl border p-5 ${
                reveal.isCorrect
                  ? "feedback-panel-correct"
                  : "feedback-panel-incorrect"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    reveal.isCorrect
                      ? "bg-success-400 text-[#103b2d]"
                      : "bg-warn-500 text-white"
                  }`}
                >
                  {reveal.isCorrect ? (
                    <IconCheck size={19} />
                  ) : (
                    <IconSpark size={19} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-base font-extrabold ${
                      reveal.isCorrect
                        ? "feedback-title-correct"
                        : "feedback-title-incorrect"
                    }`}
                  >
                    {reveal.isCorrect ? "Tepat sekali!" : "Belum tepat"}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-sand-700">
                    {reveal.feedback}
                  </p>

                  {reveal.explanation ? (
                    <div className="feedback-explanation mt-4 rounded-xl border p-3.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700 dark:text-slate-200">
                        Pembahasan
                      </p>
                      <p className="mt-1.5 text-xs leading-6 text-sand-700 dark:text-slate-200">
                        {reveal.explanation}
                      </p>
                      {reveal.correctAnswer ? (
                        <p className="mt-2 text-xs font-bold leading-5 text-brand-900 dark:text-white">
                          Jawaban benar: {reveal.correctAnswer}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Poin yang baru didapat, muncul mengambang ke atas. */}
                  {reveal.isCorrect ? (
                    <p className="mt-2 animate-rise text-sm font-extrabold tabular-nums text-success-700">
                      +{reveal.awardedPoints} poin
                    </p>
                  ) : null}

                  {/* Combo TIDAK diulang di sini — HUD di atas sudah
                      menampilkannya, dan mengulang hal yang sama membuat layar
                      terasa berisik. Yang hanya bisa disampaikan di sini
                      adalah maknanya: rantai baru saja putus. */}
                  {!reveal.isCorrect && combo > 0 ? (
                    <p className="mt-3 text-2xs font-bold text-warn-700">
                      Rantai {combo} putus. Mulai lagi dari awal — kamu bisa.
                    </p>
                  ) : null}

                  {/* Nyawa habis. Nadanya sengaja tidak menyalahkan: yang
                      gagal adalah percobaan ini, bukan anaknya. */}
                  {isOutOfLives ? (
                    <p className="mt-3 rounded-xl bg-white/70 px-3 py-2 text-2xs font-bold leading-5 text-warn-800">
                      Nyawamu habis. Tidak apa-apa — ini kesempatan belajar.
                      Lihat hasilmu, lalu coba lagi.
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
                  : isOutOfLives || isLast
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
    const nextExpeditionStop = expeditionStop
      ? getFollowingExpeditionStop(expeditionStop)
      : undefined;

    // Kasus tepi: seluruh soal kehabisan waktu sehingga tidak ada yang
    // terjawab. Tanpa penanganan khusus, layar akan menampilkan "0 dari 0
    // soal benar" — benar secara teknis, tapi membingungkan.
    const nothingAnswered = result.answers.length === 0;

    const tier = isStrong
      ? { label: "LUAR BIASA", tone: "text-success-300" }
      : isPassing
        ? { label: "BAGUS", tone: "text-accent-300" }
        : { label: "COBA LAGI", tone: "text-accent-300" };

    return (
      <div className="mx-auto max-w-2xl">
        <div className="mission-celebration relative overflow-hidden rounded-[var(--radius-panel)] border border-accent-300/20 bg-gradient-to-br from-brand-950 via-[#124737] to-brand-950 px-7 py-10 text-center text-white shadow-[0_24px_60px_-12px_rgb(12_38_33/0.42)] md:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[36px] border-white/4"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-24 h-64 w-64 rounded-full border-[30px] border-white/3"
          />

          <div className="relative z-10">
            <div className="mx-auto mb-3 flex h-12 w-12 animate-burst items-center justify-center rounded-2xl border border-accent-300/35 bg-accent-300/10 text-accent-200 shadow-[0_0_24px_rgb(217_173_85/0.18)]">
              <TrophyCrestIcon />
            </div>
            <p className="eyebrow text-accent-300">
              {result.sessionCompleted ? "Misi Selesai" : "Sesi Berakhir"}
            </p>

            {/* Cincin skor. Angka besar saja terasa datar; cincin yang terisi
                memberi rasa "seberapa penuh" dalam sekali pandang, dan
                pengisiannya sendiri adalah perayaannya. */}
            <div className="relative mx-auto mt-5 h-40 w-40">
              <svg
                viewBox="0 0 120 120"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="rgb(255 255 255 / 0.1)"
                  strokeWidth="9"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={
                    isStrong
                      ? "var(--color-success-400)"
                      : isPassing
                        ? "var(--color-accent-400)"
                        : "var(--color-warn-400)"
                  }
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 52}`}
                  strokeDashoffset={`${2 * Math.PI * 52 * (1 - result.accuracy)}`}
                  style={{
                    transition: "stroke-dashoffset 1s var(--ease-soft)",
                  }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-extrabold leading-none tabular-nums">
                  {percent}
                  <span className="text-2xl text-brand-300">%</span>
                </span>
                <span
                  className={`mt-2 text-2xs font-extrabold tracking-[0.14em] ${tier.tone}`}
                >
                  {tier.label}
                </span>
              </div>
            </div>

            <p className="mt-5 text-sm text-brand-100/85">
              {nothingAnswered
                ? "Tidak ada soal yang terjawab karena waktu habis."
                : `${result.correctCount} dari ${result.answers.length} soal benar`}
            </p>

            <p className="mx-auto mt-4 max-w-md text-sm font-semibold leading-7 text-accent-200">
              {nothingAnswered
                ? "Waktu memang ketat. Coba lagi dan jawab yang kamu yakini lebih dulu."
                : isStrong
                  ? "Luar biasa! Ketepatanmu di sesi ini sangat baik."
                  : isPassing
                    ? "Bagus! Hasil sesi ini menunjukkan banyak hal yang sudah kamu pahami."
                    : "Tetap semangat — pembahasan ini bisa menjadi bekal untuk misi berikutnya."}
            </p>

            <dl className="mt-8 grid grid-cols-3 gap-3">
              <ResultStat label="Poin" value={String(result.totalPoints)} />
              <ResultStat
                label="XP diperoleh"
                value={`+${result.xpAwarded.toLocaleString("id-ID")}`}
                highlight
              />
              {/* Untuk akun, total XP datang dari server. Untuk tamu, totalnya
                  dihitung dari progres perangkat — bukan lagi "Maks", yang
                  tidak memberi tahu anak apa pun tentang kemajuannya. */}
              <ResultStat
                label="Total XP"
                value={String(
                  (result.totalXp ?? guestStats.xp).toLocaleString("id-ID")
                )}
              />
            </dl>

            {result.totalXp === null ? (
              <p className="mt-4 text-xs font-semibold leading-6 text-accent-100/80">
                Progresmu tersimpan di perangkat ini · Level {guestStats.level} ·
                {" "}{guestStats.missionsCompleted} misi selesai
                {guestStats.streakDays > 1
                  ? ` · ${guestStats.streakDays} hari beruntun`
                  : ""}
              </p>
            ) : null}

            {/* Rantai terpanjang dirayakan hanya bila bermakna (≥3).
                Memamerkan rantai 1 atau 2 membuat perayaan kehilangan arti. */}
            {result.longestCombo >= 3 ? (
              <p className="mt-5 inline-flex animate-burst items-center gap-2 rounded-full border border-accent-300/30 bg-accent-400/12 px-4 py-2 text-xs font-extrabold text-accent-200">
                <IconFlash size={14} />
                Rantai terpanjang {result.longestCombo} jawaban benar beruntun
              </p>
            ) : null}
          </div>
        </div>

        {/* Ajakan mengulang ditempatkan tepat setelah perayaan: di sinilah
            anak paling ingin mencoba lagi. Sebelumnya hanya ada jalan keluar. */}
        {expeditionStop ? (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href={
                !result.sessionCompleted
                  ? `/play?ekspedisi=${expeditionStop.id}`
                  : nextExpeditionStop
                  ? `/play?ekspedisi=${nextExpeditionStop.id}`
                  : "/"
              }
              className="flex-1 rounded-xl bg-brand-900 px-5 py-4 text-center text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800"
            >
              {!result.sessionCompleted
                ? "ULANGI POS INI"
                : nextExpeditionStop
                ? `LANJUT KE POS ${nextExpeditionStop.order}`
                : "KEMBALI KE PETA"}
            </Link>
            <Link
              href="/play"
              className="flex-1 rounded-xl border-2 border-brand-900/12 bg-white px-5 py-4 text-center text-sm font-extrabold text-brand-900 transition hover:border-brand-400 hover:bg-brand-50"
            >
              LATIHAN BEBAS
            </Link>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={isPending}
              onClick={() => begin(result.mode)}
              className="flex-1 rounded-xl bg-brand-900 px-5 py-4 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800 disabled:bg-sand-300"
            >
              {isPending ? "Menyiapkan…" : "COBA LAGI"}
            </button>
            <button
              type="button"
              onClick={() => setPhase("choose")}
              className="flex-1 rounded-xl border-2 border-brand-900/12 bg-white px-5 py-4 text-sm font-extrabold text-brand-900 transition hover:border-brand-400 hover:bg-brand-50"
            >
              PILIH MISI LAIN
            </button>
          </div>
        )}

        {expeditionStop && result.sessionCompleted ? (
          <section className="mt-5 rounded-2xl border border-brand-900/10 bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-brand-700">
              Jeda refleksi
            </p>
            <p className="mt-2 text-sm leading-6 text-sand-700">
              {createExpeditionMission(expeditionStop, grade).stages.find(
                (stage) => stage.id === "reflect"
              )?.purpose}
            </p>
            <p className="mt-2 text-xs text-sand-500">
              Refleksi ini untuk dipikirkan sendiri dan tidak dinilai atau disimpan.
            </p>
            <details className="mt-4 rounded-xl border border-brand-900/10 bg-brand-50/60 p-3">
              <summary className="cursor-pointer text-sm font-extrabold text-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
                Ide kebiasaan kecil (opsional)
              </summary>
              <p className="mt-2 text-xs leading-5 text-sand-600">
                Pilih ide untuk direnungkan, atau lewati saja. Pilihan ini hanya ada selama halaman ini terbuka.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {HABIT_REFLECTIONS.map((habit) => (
                  <button
                    key={habit.id}
                    type="button"
                    aria-pressed={habitReflectionId === habit.id}
                    onClick={() => setHabitReflectionId(habit.id)}
                    className={`rounded-full border px-3 py-2 text-left text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                      habitReflectionId === habit.id
                        ? "border-brand-700 bg-brand-900 text-white"
                        : "border-brand-900/15 bg-white text-brand-900 hover:border-brand-700/40"
                    }`}
                  >
                    {habit.label}
                  </button>
                ))}
              </div>
              {habitReflectionId ? (
                <p role="status" className="mt-3 text-sm leading-6 text-brand-900">
                  {getHabitReflection(habitReflectionId)?.prompt} Kamu boleh mencoba, mengubah pilihan, atau melewatinya.
                </p>
              ) : null}
              <p className="mt-2 text-[11px] text-sand-500">
                Tidak ada nilai, streak, reward, maupun catatan yang dikirim ke server.
              </p>
            </details>
          </section>
        ) : null}

        <h2 className="mt-8 text-lg font-extrabold text-brand-950">
          Umpan balik per soal
        </h2>

        <ol className="mt-4 space-y-3">
          {result.answers.map((answer, index) => (
            <li
              key={answer.questionId}
              className={`answer-feedback-card rounded-2xl border p-4 ${
                answer.isCorrect
                  ? "answer-feedback-correct"
                  : "answer-feedback-incorrect"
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
                  {answer.explanation ? (
                    <div className="feedback-explanation mt-3 rounded-xl border p-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700 dark:text-slate-200">
                        Pembahasan
                      </p>
                      <p className="mt-1.5 text-xs leading-6 text-sand-700 dark:text-slate-200">
                        {answer.explanation}
                      </p>
                      {answer.correctAnswer ? (
                        <p className="mt-2 text-xs font-bold leading-5 text-brand-900 dark:text-white">
                          Jawaban benar: {answer.correctAnswer}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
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

function ResultStat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white/8 px-3 py-4 backdrop-blur-sm">
      <dt className="text-2xs font-bold uppercase tracking-[0.14em] text-brand-300">
        {label}
      </dt>
      <dd
        className={`mt-1 text-xl font-extrabold tabular-nums ${
          highlight ? "animate-burst text-accent-200" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
