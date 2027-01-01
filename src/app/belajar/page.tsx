import type { Metadata } from "next";
import Link from "next/link";
import { IconPath } from "@/components/brand/Icons";
import { SubjectMark } from "@/components/brand/SubjectMark";
import { AppHeader } from "@/components/layout/AppHeader";
import { LearningPathMap, type LearningPathPost } from "@/components/learning/LearningPathMap";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { getSubjectsForGrade, isSubjectValidForGrade, JENJANG_MINIMUM } from "@/lib/curriculum/framework";
import { ACTIVE_GRADE_COOKIE, resolveActiveGrade } from "@/lib/curriculum/active-grade";
import { readProfilePreferences } from "@/lib/profile/preferences";

export const metadata: Metadata = { title: "Jalur Belajar · Misi Nusantara" };

export default async function LearningHomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAuth("/belajar");
  const params = await searchParams;
  const preference = readProfilePreferences(user.user_metadata);
  const cookieStore = await cookies();
  const selectedGrade = resolveActiveGrade(params.kelas, cookieStore.get(ACTIVE_GRADE_COOKIE)?.value, preference.preferredGrade);
  const grade = selectedGrade ?? JENJANG_MINIMUM;
  const subjects = selectedGrade === null ? [] : getSubjectsForGrade(grade);
  const requestedSubject = typeof params.mapel === "string" ? params.mapel : preference.favoriteSubject;
  const selectedSubject = selectedGrade === null ? undefined : subjects.find((subject) => subject.id === requestedSubject) ?? subjects[0];
  const supabase = await createClient();
  const { data: catalog, error: catalogError } = await supabase.rpc("get_learning_catalog");
  const { data: path, error: pathError } = selectedSubject
    ? await supabase.rpc("get_learning_path", { target_grade_level: grade, target_subject_id: selectedSubject.id })
    : { data: [], error: null };
  const publishedPath: LearningPathPost[] = path ?? [];
  const selectedCatalog = catalog?.find((entry) => entry.grade_level === grade && entry.subject_id === selectedSubject?.id);
  const gradeCatalog = catalog?.filter((entry) => entry.grade_level === grade) ?? [];
  const totalPosts = gradeCatalog.reduce((total, entry) => total + entry.post_count, 0);
  const completedPosts = gradeCatalog.reduce((total, entry) => total + entry.completed_count, 0);
  const overallProgress = totalPosts > 0 ? Math.min(100, Math.round((completedPosts / totalPosts) * 100)) : 0;

  return (
    <main className="min-h-screen pb-16">
      <AppHeader grade={selectedGrade} />
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 md:py-10">
        <section className="relative overflow-hidden rounded-[2rem] border border-emerald-200/15 bg-[radial-gradient(ellipse_at_top_right,rgba(65,164,152,.2),transparent_42%),linear-gradient(135deg,#102d2b,#103a49_60%,#123b47)] px-5 py-7 text-white shadow-[0_24px_60px_rgba(3,20,19,.2)] md:px-9 md:py-9">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 size-72 rounded-full border-[28px] border-white/[0.035]" />
          <p className="relative text-xs font-black uppercase tracking-[0.2em] text-lime-200">AKADEMI PETUALANG · JALUR BELAJAR</p>
          <h1 className="font-display relative mt-3 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">Setiap materi adalah satu pos perjalanan.</h1>
          <p className="relative mt-3 max-w-3xl text-sm leading-7 text-cyan-50/80 md:text-base">
            Temukan petunjuk, pahami gagasannya, jelajahi contoh, lalu gunakan pengetahuan itu pada situasi baru. Progres membuka pos berikutnya, sementara setiap pos tetap bisa diulang.
          </p>
          <div className="relative mt-5 flex flex-wrap gap-2 text-xs font-extrabold">
            {["Temukan", "Pahami", "Jelajahi", "Nalar", "Terapkan", "Refleksikan"].map((stage, index) => (
              <span key={stage} className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-2"><span className="mr-1.5 text-lime-200">{index + 1}</span>{stage}</span>
            ))}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="grade-picker-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-emerald-700 dark:text-accent-200">PILIH PETUALANGAN</p>
              <h2 id="grade-picker-title" className="font-display mt-1 text-2xl font-extrabold text-brand-950 dark:text-white">Kelas dan mata pelajaran</h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Kelas 4–9 · sesuai jenjang</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Pilih kelas">
            {Array.from({ length: 6 }, (_, index) => index + 4).map((level) => (
              <Link key={level} href={`/belajar?kelas=${level}`} aria-current={selectedGrade === level ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-extrabold transition ${selectedGrade === level ? "border-brand-900 bg-brand-900 text-white shadow-md dark:border-accent-300 dark:bg-accent-300 dark:text-brand-950" : "border-emerald-950/10 bg-white/70 text-brand-950 hover:border-emerald-600/30 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"}`}>
                <span aria-hidden="true" className={`text-xs ${selectedGrade === level ? "text-accent-300 dark:text-brand-950" : "text-accent-700 dark:text-accent-200"}`}>{selectedGrade === level ? "✦" : "○"}</span>
                Kelas {level}
              </Link>
            ))}
          </div>
          {selectedGrade !== null && !catalogError ? (
            <div className="relative mt-4 overflow-hidden rounded-3xl border border-cyan-900/10 bg-[linear-gradient(110deg,rgba(13,62,67,.96),rgba(16,52,66,.96)_56%,rgba(26,65,75,.96))] p-4 text-white shadow-lg dark:border-cyan-100/10 dark:shadow-[0_18px_45px_rgba(0,0,0,.16)] md:flex md:items-center md:justify-between md:gap-6 md:px-5">
              <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-16 size-44 rounded-full border-[20px] border-cyan-100/[0.045]" />
              <div className="relative min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[0.68rem] font-black uppercase tracking-[0.18em] text-lime-200">Jurnal ekspedisi · Kelas {grade}</p>
                  <span className="rounded-full border border-white/15 bg-white/[0.07] px-2 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-wider text-cyan-50/80">{completedPosts === 0 ? "Petualangan baru" : completedPosts >= totalPosts && totalPosts > 0 ? "Rute kelas tuntas" : "Jejak tersimpan"}</span>
                </div>
                <p className="mt-1 text-base font-extrabold md:text-lg">{completedPosts === 0 ? "Tentukan pos pertamamu" : "Perjalananmu terus bertambah"}</p>
                <p className="mt-1 max-w-xl text-xs leading-5 text-cyan-50/75 md:text-sm">{completedPosts === 0 ? "Pilih mapel untuk memulai. Setiap materi yang dituntaskan menyalakan jejak baru di jalur belajarmu." : "Lanjutkan jalur mapelmu dan buka checkpoint berikutnya."}</p>
              </div>
              <div className="relative mt-4 min-w-0 rounded-2xl border border-white/10 bg-black/10 p-3 md:mt-0 md:w-[min(100%,23rem)] md:shrink-0">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[0.62rem] font-black uppercase tracking-[0.16em] text-cyan-100/65">Checkpoint selesai</p>
                    <p className="mt-0.5 text-lg font-black tabular-nums text-white">{completedPosts}<span className="mx-1 text-cyan-100/45">/</span>{totalPosts}</p>
                  </div>
                  <span className="rounded-full border border-lime-200/20 bg-lime-200/10 px-2.5 py-1 text-xs font-black tabular-nums text-lime-200">{overallProgress}%</span>
                </div>
                <div role="progressbar" aria-label={`Progres jalur belajar kelas ${grade}`} aria-valuemin={0} aria-valuemax={totalPosts} aria-valuenow={completedPosts} className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-lime-300 to-cyan-300 transition-[width] duration-500" style={{ width: `${overallProgress}%` }} />
                </div>
                <div aria-hidden="true" className="mt-2.5 flex items-center gap-1.5">
                  {Array.from({ length: totalPosts > 0 ? Math.min(totalPosts, 12) : 0 }, (_, index) => {
                    const milestone = Math.ceil(((index + 1) / Math.min(Math.max(totalPosts, 1), 12)) * totalPosts);
                    const reached = completedPosts >= milestone;
                    return <span key={index} className={`h-1 flex-1 rounded-full ${reached ? "bg-lime-200" : "bg-white/15"}`} />;
                  })}
                  <span className="ml-1 text-[0.6rem] font-bold text-cyan-50/60">{subjects.length} jalur mapel</span>
                </div>
              </div>
            </div>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {subjects.map((subject) => {
              const subjectCatalog = gradeCatalog.find((entry) => entry.subject_id === subject.id);
              const count = subjectCatalog?.post_count ?? 0;
              const completed = subjectCatalog?.completed_count ?? 0;
              const active = selectedSubject?.id === subject.id;
              const status = count === 0 ? "Materi disiapkan" : completed >= count ? "Rute tuntas" : completed > 0 ? "Ekspedisi berjalan" : "Siap berangkat";
              return (
                <Link key={subject.id} href={`/belajar?kelas=${grade}&mapel=${subject.id}`} aria-current={active ? "true" : undefined} className={`group relative overflow-hidden rounded-3xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg ${active ? "border-lime-300/60 bg-[linear-gradient(135deg,rgba(190,242,100,.16),rgba(20,72,68,.44))] shadow-[0_10px_30px_rgba(163,230,53,.08)]" : "border-emerald-950/10 bg-white/70 hover:border-cyan-300/35 dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.025))]"}`}>
                  <span aria-hidden="true" className={`pointer-events-none absolute -right-7 -top-8 size-24 rounded-full border-[12px] ${active ? "border-lime-100/[0.07]" : "border-white/[0.035]"}`} />
                  <span className="relative flex items-center gap-3">
                    <SubjectMark subjectId={subject.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold leading-5 text-brand-950 dark:text-white">{subject.name}</span>
                      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-300">{count ? `${completed} dari ${count} pos selesai` : "Jalur materi sedang disiapkan"}</span>
                    </span>
                    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl border transition ${active ? "border-lime-200/25 bg-lime-200 text-brand-950 shadow-[0_4px_12px_rgba(190,242,100,.18)]" : "border-white/5 bg-brand-900/5 text-accent-700 group-hover:border-cyan-200/20 group-hover:bg-cyan-100/10 dark:bg-white/[0.06] dark:text-accent-200"}`}>{completed >= count && count > 0 ? <span className="text-sm">✓</span> : active ? <IconPath size={17} /> : <span className="text-lg">→</span>}</span>
                  </span>
                  {count > 0 ? (
                    <span role="progressbar" aria-label={`Progres ${subject.name}: ${completed} dari ${count} pos`} aria-valuemin={0} aria-valuemax={count} aria-valuenow={Math.min(completed, count)} className="relative mt-4 flex gap-1.5">
                      {Array.from({ length: count }, (_, index) => <span key={index} aria-hidden="true" className={`h-1.5 flex-1 rounded-full transition-colors ${index < completed ? "bg-lime-300 shadow-[0_0_8px_rgba(190,242,100,.22)]" : active ? "bg-white/25" : "bg-brand-900/10 dark:bg-white/10"}`} />)}
                    </span>
                  ) : null}
                  <span className="relative mt-3 flex items-center justify-between gap-2 text-[0.62rem] font-black uppercase tracking-[0.13em]">
                    <span className={completed >= count && count > 0 ? "text-lime-700 dark:text-lime-200" : "text-slate-500 dark:text-cyan-100/60"}>{status}</span>
                    <span className={active ? "text-lime-700 dark:text-lime-200" : "text-cyan-800/70 group-hover:text-cyan-700 dark:text-cyan-100/65 dark:group-hover:text-cyan-100"}>{active ? "Rute dipilih" : "Masuki rute →"}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {selectedGrade === null ? (
          <section className="surface-card mt-6 rounded-3xl border border-accent-300/20 p-6 text-center md:p-8">
            <p className="eyebrow text-accent-700 dark:text-accent-200">PILIH KELAS UNTUK MEMULAI</p>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-brand-950 dark:text-white">Jalur belajarmu menunggu</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">Pilih kelas pada kapsul di atas. Kami akan menampilkan mapel dan pos yang sesuai dengan jenjangmu.</p>
          </section>
        ) : catalogError || pathError ? (
          <p role="alert" className="mt-6 rounded-2xl border border-rose-300/50 bg-rose-50 p-4 text-sm font-semibold text-rose-900 dark:border-rose-200/15 dark:bg-rose-950/30 dark:text-rose-100">
            Jalur belajar belum dapat dimuat. Muat ulang halaman; jika tetap muncul, sistem materi sedang diperbarui.
          </p>
        ) : selectedSubject ? (
          <LearningPathMap grade={grade} posts={publishedPath} />
        ) : null}
        {selectedSubject && selectedCatalog ? (
          <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">Pos berikutnya: {selectedCatalog.next_post_title ?? "Semua pos pada jalur ini sudah dituntaskan."}</p>
        ) : null}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/10 bg-white/45 px-4 py-4 text-sm dark:border-white/10 dark:bg-white/[0.025]">
          <p className="text-slate-600 dark:text-slate-300">Selesai memahami materi? Coba latihan untuk menerapkan idenya.</p>
          {selectedSubject && isSubjectValidForGrade(selectedSubject.id, grade) ? (
            <Link href={`/play?kelas=${grade}&mapel=${selectedSubject.id}`} className="inline-flex min-h-10 items-center rounded-xl border border-emerald-900/15 px-4 text-sm font-extrabold text-brand-950 transition hover:bg-emerald-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5">Buka latihan mapel →</Link>
          ) : null}
        </div>
      </div>
    </main>
  );
}
