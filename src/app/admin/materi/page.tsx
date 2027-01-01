import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LearningPostImportCenter } from "@/components/admin/LearningPostImportCenter";
import { AppHeader } from "@/components/layout/AppHeader";
import { setLearningPostPublicationAction } from "@/app/belajar/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pusat Materi · Misi Nusantara" };
type BankRole = "superadmin" | "admin" | "operator";

export default async function LearningAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAuth("/admin/materi");
  const params = await searchParams;
  const supabase = await createClient();
  const { data: rawRole, error: roleError } = await supabase.rpc("get_question_bank_role");
  if (roleError || !rawRole || !["superadmin", "admin", "operator"].includes(rawRole)) redirect("/");
  const role = rawRole as BankRole;
  const [{ data: objectives, error: referenceError }, { data: posts, error: postsError }] = await Promise.all([
    supabase.rpc("get_learning_post_import_reference"),
    supabase.rpc("get_learning_posts_admin", { p_page_size: 100, p_page_offset: 0 }),
  ]);
  const notice = typeof params.status === "string" ? params.status : "";
  const roleName = role === "superadmin" ? "Superadmin" : role === "admin" ? "Admin editorial" : "Operator impor";
  const publishedCount = posts?.filter((post) => post.is_published).length ?? 0;

  return (
    <main className="min-h-screen pb-16">
      <AppHeader />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-emerald-950/10 pb-6 dark:border-white/10">
          <div>
            <p className="eyebrow text-emerald-700 dark:text-accent-200">RUANG EDITORIAL · AKADEMI PETUALANG</p>
            <h1 className="font-display mt-2 text-3xl font-black text-brand-950 dark:text-white md:text-4xl">Pusat materi belajar</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">Setiap baris materi menjadi satu pos dalam jalur Kelas × Mata Pelajaran. Operator dapat mengimpor draf; Admin dan Superadmin menerbitkan pos secara berurutan.</p>
          </div>
          <div className="flex items-center gap-2"><Link href="/admin/bank-soal" className="inline-flex min-h-10 items-center rounded-xl border border-emerald-950/10 px-3 text-xs font-extrabold text-brand-900 dark:border-white/10 dark:text-white">Bank soal</Link><span className="rounded-full border border-accent-400/20 bg-accent-300/10 px-3 py-2 text-xs font-black text-brand-900 dark:text-accent-100">{roleName}</span></div>
        </div>

        {notice ? <p role={notice === "failed" || notice === "invalid" ? "alert" : "status"} className="mt-5 rounded-xl border border-emerald-300/40 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-950 dark:border-emerald-200/15 dark:bg-emerald-400/10 dark:text-emerald-100">{notice === "published" ? "Pos berhasil diterbitkan dan tampil di jalur belajar." : notice === "draft" ? "Pos dikembalikan menjadi draf." : "Status belum berubah. Pastikan pos sebelumnya sudah terbit dan urutan jalur tetap utuh."}</p> : null}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[{ label: "Tujuan kurikulum tersedia", value: objectives?.length ?? 0 }, { label: "Pos terdaftar", value: posts?.length ?? 0 }, { label: "Pos terbit", value: publishedCount }].map((item) => <article key={item.label} className="surface-card rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10"><p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</p><p className="font-display mt-1 text-3xl font-black text-brand-950 dark:text-white">{item.value}</p></article>)}
        </div>
        {referenceError || postsError ? <p role="alert" className="mt-5 rounded-xl border border-rose-300/30 bg-rose-50 p-4 text-sm font-bold text-rose-900 dark:bg-rose-950/30 dark:text-rose-100">Data materi belum dapat dimuat. Pastikan migrasi LMS sudah diterapkan.</p> : <div className="mt-6"><LearningPostImportCenter objectives={objectives ?? []} /></div>}

        <section className="mt-7" aria-labelledby="post-list-title">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200">KATALOG EDITORIAL</p><h2 id="post-list-title" className="font-display mt-1 text-2xl font-extrabold text-brand-950 dark:text-white">Draf dan materi terbit</h2></div><p className="text-xs text-slate-500 dark:text-slate-400">Tampilkan hingga 100 pos terbaru menurut jalur</p></div>
          {!posts?.length ? <div className="surface-card mt-4 rounded-2xl border border-dashed border-emerald-950/15 p-7 text-center text-sm text-slate-600 dark:border-white/15 dark:text-slate-300">Belum ada pos. Unggah spreadsheet untuk menyusun Pos 1, Pos 2, dan seterusnya.</div> : <div className="mt-4 grid gap-3">{posts.map((post) => <article key={post.post_id} className="surface-card rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10 md:p-5"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-wider"><span className="text-accent-700 dark:text-accent-200">KELAS {post.grade_level} · {post.subject_name}</span><span className="text-slate-400">·</span><span className="text-slate-500 dark:text-slate-400">POS {String(post.post_order).padStart(2, "0")}</span><span className={`rounded-full px-2 py-1 tracking-normal ${post.is_published ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-300/15 dark:text-emerald-100" : "bg-amber-100 text-amber-900 dark:bg-amber-300/10 dark:text-amber-100"}`}>{post.is_published ? "Terbit" : "Draf"}</span></div><h3 className="font-display mt-2 text-lg font-extrabold text-brand-950 dark:text-white">{post.title}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{post.summary}</p><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Tujuan {post.objective_code} · {Array.isArray(post.stages) ? post.stages.length : 0} tahap · {post.duration_minutes} menit</p></div><div className="flex shrink-0 flex-wrap gap-2">{post.is_published ? <Link href={`/belajar/pos/${post.post_id}`} className="inline-flex min-h-10 items-center rounded-xl border border-emerald-950/10 px-3 text-xs font-extrabold text-brand-900 dark:border-white/10 dark:text-white">Lihat pos</Link> : null}{role !== "operator" ? <form action={setLearningPostPublicationAction}><input type="hidden" name="post_id" value={post.post_id} /><input type="hidden" name="publish" value={String(!post.is_published)} /><button type="submit" className={`min-h-10 rounded-xl px-4 text-xs font-extrabold ${post.is_published ? "border border-emerald-950/15 text-brand-900 dark:border-white/15 dark:text-white" : "bg-accent-300 text-brand-950 shadow-[0_3px_0_#789c27] hover:bg-accent-200"}`}>{post.is_published ? "Tarik jadi draf" : "Terbitkan pos"}</button></form> : null}</div></div></article>)}</div>}
        </section>
      </div>
    </main>
  );
}
