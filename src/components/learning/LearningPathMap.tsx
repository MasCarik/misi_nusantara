import Link from "next/link";
import { CompassRose } from "@/components/brand/Icons";

export interface LearningPathPost {
  post_id: string;
  post_order: number;
  objective_code: string;
  title: string;
  summary: string;
  duration_minutes: number;
  stage_count: number;
  is_unlocked: boolean;
  is_completed: boolean;
  current_stage: number;
}

export function LearningPathMap({
  grade,
  posts,
}: {
  grade: number;
  posts: readonly LearningPathPost[];
}) {
  if (!posts.length) {
    return (
      <section className="surface-card mt-6 rounded-3xl border border-emerald-950/10 p-7 dark:border-white/10 md:p-9">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-accent-300/25 bg-accent-300/10 text-accent-200"><CompassRose size={28} /></div>
          <h2 className="font-display mt-4 text-2xl font-extrabold text-brand-950 dark:text-white">Jalur pos sedang disiapkan</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Materi untuk pilihan ini belum diterbitkan. Setelah editor menyusun pos sesuai tujuan belajar, jalurnya akan muncul di sini.
          </p>
        </div>
      </section>
    );
  }

  const completed = posts.filter((post) => post.is_completed).length;
  const percent = Math.round((completed / posts.length) * 100);
  return (
    <section aria-label={`Jalur materi kelas ${grade}`} className="surface-card mt-6 overflow-hidden rounded-3xl border border-emerald-950/10 dark:border-white/10">
      <div className="border-b border-emerald-950/10 bg-gradient-to-r from-brand-900/[0.06] via-transparent to-accent-300/[0.06] px-5 py-5 dark:border-white/10 md:px-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-accent-700 dark:text-accent-200">RUTE BELAJAR · KELAS {grade}</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-brand-950 dark:text-white">Pos materi berurutan</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Tuntaskan satu pos untuk membuka pos berikutnya. Pos yang sudah selesai tetap bisa dipelajari ulang.</p>
          </div>
          <div className="rounded-xl border border-emerald-950/10 bg-white/70 px-3 py-2 text-sm font-extrabold text-brand-950 dark:border-white/10 dark:bg-white/5 dark:text-white">
            {completed} / {posts.length} pos selesai
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-emerald-950/10 dark:bg-white/10" role="progressbar" aria-label="Progres jalur materi" aria-valuemin={0} aria-valuemax={posts.length} aria-valuenow={completed}>
          <div className="h-full rounded-full bg-gradient-to-r from-accent-500 to-lime-300 transition-[width]" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ol className="grid gap-0 px-4 py-2 md:px-7">
        {posts.map((post, index) => {
          const available = post.is_unlocked || post.is_completed;
          return (
            <li key={post.post_id} className="relative grid grid-cols-[3rem_minmax(0,1fr)] gap-3 py-3 md:grid-cols-[4rem_minmax(0,1fr)] md:gap-4">
              {index < posts.length - 1 ? <span aria-hidden="true" className="absolute bottom-0 left-[1.42rem] top-[3.55rem] w-px bg-gradient-to-b from-accent-400/70 to-emerald-950/10 dark:to-white/10 md:left-[1.92rem]" /> : null}
              <span className={`relative z-[1] grid size-12 place-items-center self-start rounded-2xl border text-sm font-black shadow-sm md:size-14 ${post.is_completed ? "border-accent-300 bg-accent-300 text-brand-950" : post.is_unlocked ? "border-accent-300/35 bg-brand-900 text-accent-200" : "border-slate-300/50 bg-slate-100 text-slate-500 dark:border-white/10 dark:bg-slate-800 dark:text-slate-400"}`}>
                {String(post.post_order).padStart(2, "0")}
              </span>
              <article className={`min-w-0 rounded-2xl border p-4 transition ${available ? "border-emerald-950/10 bg-white/70 dark:border-white/10 dark:bg-white/[0.035]" : "border-slate-300/40 bg-slate-100/50 opacity-75 dark:border-white/[0.06] dark:bg-white/[0.02]"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.15em] text-accent-700 dark:text-accent-200">POS {String(post.post_order).padStart(2, "0")} · {post.duration_minutes} MENIT</p>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${post.is_completed ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-300/15 dark:text-emerald-100" : post.is_unlocked ? "bg-accent-300/15 text-brand-900 dark:text-accent-100" : "bg-slate-200/80 text-slate-600 dark:bg-white/5 dark:text-slate-400"}`}>
                    {post.is_completed ? "Selesai · bisa diulang" : post.is_unlocked ? "Terbuka" : "Terkunci"}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-lg font-extrabold leading-snug text-brand-950 dark:text-white">{post.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{post.summary}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-950/10 pt-3 dark:border-white/10">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{post.stage_count} tahap belajar · tujuan {post.objective_code}</span>
                  {available ? (
                    <Link href={`/belajar/pos/${post.post_id}`} className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-900 px-4 text-sm font-extrabold text-white transition hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 dark:bg-accent-300 dark:text-brand-950 dark:hover:bg-accent-200">
                      {post.is_completed ? "Ulangi pos" : post.current_stage > 0 ? "Lanjut belajar" : "Mulai pos"} <span className="ml-2" aria-hidden="true">→</span>
                    </Link>
                  ) : <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Selesaikan pos sebelumnya</span>}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
