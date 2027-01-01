import type { Metadata } from "next";
import Link from "next/link";
import { IconPath } from "@/components/brand/Icons";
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
              <Link key={level} href={`/belajar?kelas=${level}`} aria-current={selectedGrade === level ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-extrabold transition ${selectedGrade === level ? "border-brand-900 bg-brand-900 text-white shadow-md dark:border-accent-300 dark:bg-accent-300 dark:text-brand-950" : "border-emerald-950/10 bg-white/70 text-brand-950 hover:border-emerald-600/30 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"}`}>Kelas {level}</Link>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {subjects.map((subject) => {
              const count = catalog?.find((entry) => entry.grade_level === grade && entry.subject_id === subject.id)?.post_count ?? 0;
              const completed = catalog?.find((entry) => entry.grade_level === grade && entry.subject_id === subject.id)?.completed_count ?? 0;
              const active = selectedSubject?.id === subject.id;
              return (
                <Link key={subject.id} href={`/belajar?kelas=${grade}&mapel=${subject.id}`} aria-current={active ? "true" : undefined} className={`group flex min-h-[5.4rem] items-center justify-between gap-3 rounded-2xl border p-4 transition ${active ? "border-accent-300/50 bg-accent-300/[0.12] shadow-sm" : "border-emerald-950/10 bg-white/70 hover:-translate-y-0.5 hover:border-emerald-600/25 dark:border-white/10 dark:bg-white/[0.035]"}`}>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold text-brand-950 dark:text-white">{subject.name}</span>
                    <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{count ? `${completed} dari ${count} pos selesai` : "Jalur materi sedang disiapkan"}</span>
                  </span>
                  <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl ${active ? "bg-accent-300 text-brand-950" : "bg-brand-900/5 text-accent-700 dark:bg-white/5 dark:text-accent-200"}`}>{active ? <IconPath size={17} /> : <span className="text-lg">→</span>}</span>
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
