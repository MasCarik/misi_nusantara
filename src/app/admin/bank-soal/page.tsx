import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { QuestionImportCenter } from "@/components/admin/QuestionImportCenter";
import {
  setQuestionBankStaffAction,
  setQuestionPublicationAction,
} from "@/app/admin/bank-soal/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Bank Soal · Pusat Pengelolaan" };

type BankRole = "superadmin" | "admin" | "operator";

const roleLabel: Record<BankRole, string> = {
  superadmin: "Superadmin",
  admin: "Admin bank soal",
  operator: "Operator impor",
};

const notices: Record<string, string> = {
  published: "Soal diterbitkan dan tersedia untuk sesi belajar baru.",
  draft: "Soal dikembalikan menjadi draf.",
  publish: "Status soal belum dapat diubah. Pastikan soal memiliki kunci dan pembahasan.",
  question: "ID soal tidak valid.",
};

export default async function QuestionBankAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAuth("/admin/bank-soal");
  const params = await searchParams;
  const requestedPage = typeof params.bankPage === "string" ? Number(params.bankPage) : 1;
  const bankPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 2001
    ? requestedPage
    : 1;
  const pageSize = 50;
  const supabase = await createClient();
  const { data: rawRole, error: roleError } = await supabase.rpc("get_question_bank_role");
  if (roleError || !rawRole || !["superadmin", "admin", "operator"].includes(rawRole)) {
    redirect("/");
  }
  const role = rawRole as BankRole;
  const { data: stats } = await supabase.rpc("get_question_bank_stats");
  const totals = stats?.[0];
  const importedCount = totals?.imported_count ?? 0;
  const pageCount = Math.max(1, Math.min(2001, Math.ceil(importedCount / pageSize)));
  const displayedPage = Math.min(bankPage, pageCount);
  const [
    { data: questions, error: questionsError },
    { data: objectives },
    { data: staff, error: staffError },
  ] = await Promise.all([
    supabase.rpc("get_question_bank_questions", {
      p_page_size: pageSize,
      p_page_offset: (displayedPage - 1) * pageSize,
    }),
    supabase.rpc("get_question_bank_import_reference"),
    role === "superadmin"
      ? supabase.rpc("get_question_bank_staff")
      : Promise.resolve({ data: null, error: null }),
  ]);
  const bankRows = questions ?? [];
  const noticeKey = typeof params.updated === "string" ? params.updated : "";
  const staffKey = typeof params.staff === "string" ? params.staff : "";
  const errorKey = typeof params.error === "string" ? params.error : "";

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-7xl px-5 py-9 md:py-12">
        <div className="flex flex-col gap-5 border-b border-emerald-950/10 pb-7 dark:border-white/10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-emerald-700 dark:text-accent-200">
              RUANG KERJA EDITORIAL
            </p>
            <h1 className="font-display mt-2 text-3xl font-extrabold text-brand-950 dark:text-white md:text-4xl">
              Pusat bank soal
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Tambahkan bank soal melalui spreadsheet, cek draf, dan terbitkan
              butir yang sudah lengkap dengan kunci, petunjuk, serta pembahasan.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto">
            <Link href="/admin/materi" className="inline-flex min-h-11 items-center rounded-xl border border-emerald-900/15 px-4 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-50 dark:border-white/15 dark:text-emerald-100 dark:hover:bg-white/5">Kelola materi belajar</Link>
            <span className="inline-flex min-h-11 items-center rounded-full border border-emerald-900/15 bg-emerald-50 px-4 text-sm font-extrabold text-emerald-950 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100">
              {roleLabel[role]}
            </span>
          </div>
        </div>

        {noticeKey && notices[noticeKey] ? (
          <p className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-950 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-100">
            {notices[noticeKey]}
          </p>
        ) : null}
        {staffKey ? (
          <p
            role={["invalid", "unregistered", "save"].includes(staffKey) ? "alert" : "status"}
            className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-950 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-100"
          >
            {staffKey === "saved"
              ? "Peran petugas berhasil disimpan."
              : staffKey === "revoked"
                ? "Akses petugas berhasil dicabut."
                : staffKey === "unregistered"
                  ? "Email belum memiliki akun Misi Nusantara terverifikasi."
                  : "Perubahan petugas belum tersimpan. Periksa data dan coba lagi."}
          </p>
        ) : null}
        {errorKey ? (
          <p role="alert" className="mt-5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-950 dark:border-rose-300/20 dark:bg-rose-950/30 dark:text-rose-100">
            {notices[errorKey] ?? "Permintaan belum dapat diproses."}
          </p>
        ) : null}

        <section aria-label="Ringkasan bank soal" className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Soal di katalog database", value: totals?.total_count ?? bankRows.length, tone: "text-brand-950 dark:text-white" },
            { label: "Sudah diterbitkan", value: totals?.published_count ?? bankRows.filter((question) => question.is_published).length, tone: "text-emerald-800 dark:text-emerald-200" },
            { label: "Menunggu pemeriksaan", value: totals?.draft_count ?? bankRows.filter((question) => !question.is_published).length, tone: "text-amber-800 dark:text-amber-200" },
          ].map((item) => (
            <article key={item.label} className="surface-card rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className={`mt-1 font-display text-3xl font-black ${item.tone}`}>{item.value}</p>
            </article>
          ))}
        </section>

        <div className="mt-7">
          <QuestionImportCenter objectives={objectives ?? []} />
        </div>

        <section className="surface-card mt-7 rounded-3xl border border-emerald-950/10 p-5 dark:border-white/10 md:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-accent-200">
                ANTREAN EDITORIAL
              </p>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-brand-950 dark:text-white">
              Soal impor terbaru
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Menampilkan {bankRows.length} dari {importedCount} soal hasil impor.
            </p>
          </div>

          {questionsError ? (
            <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-4 text-sm font-bold text-rose-900 dark:bg-rose-950/30 dark:text-rose-100">
              Daftar belum dapat dimuat. Terapkan migration pusat bank soal terlebih dahulu.
            </p>
          ) : bankRows.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-emerald-950/15 p-7 text-center dark:border-white/15">
              <h3 className="font-bold text-brand-950 dark:text-white">Belum ada hasil impor</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Soal yang baru diimpor akan muncul di sini sebagai draf.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {bankRows.map((question) => (
                <article
                  key={question.id}
                  className="rounded-2xl border border-emerald-950/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.025]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-900 dark:bg-sky-300/10 dark:text-sky-100">
                          Kelas {question.grade_level}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                          {question.subject_name}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                          Tingkat {question.difficulty}/5
                        </span>
                        <span className={question.is_published
                          ? "rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900 dark:bg-emerald-300/10 dark:text-emerald-100"
                          : "rounded-full bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-300/10 dark:text-amber-100"}>
                          {question.is_published ? "Terbit" : "Draf"}
                        </span>
                      </div>
                      <h3 className="mt-3 font-bold leading-6 text-brand-950 dark:text-white">{question.prompt}</h3>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        TP {question.objective_code} · {question.id}
                      </p>
                      {question.explanation ? (
                        <details className="mt-3 rounded-xl bg-emerald-50/70 px-3 py-2.5 dark:bg-white/5">
                          <summary className="cursor-pointer text-sm font-bold text-emerald-900 dark:text-emerald-100">
                            Lihat kunci dan pembahasan
                          </summary>
                          <QuestionChoices
                            options={question.options}
                            correctAnswer={question.correct_answer}
                          />
                          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{question.explanation}</p>
                          <p className="mt-2 text-xs font-bold text-emerald-900 dark:text-emerald-100">
                            Petunjuk: {question.hint}
                          </p>
                          {question.source_reference ? (
                            <p className="mt-2 break-words text-xs text-slate-500 dark:text-slate-400">
                              Sumber: {question.source_reference}
                            </p>
                          ) : null}
                        </details>
                      ) : (
                        <p className="mt-2 text-xs font-bold text-amber-800 dark:text-amber-200">
                          Belum memiliki pembahasan tersimpan; soal ini tidak dapat diterbitkan dari panel.
                        </p>
                      )}
                    </div>
                    {role !== "operator" ? (
                      <form action={setQuestionPublicationAction} className="shrink-0">
                        <input type="hidden" name="question_id" value={question.id} />
                        <input type="hidden" name="publish" value={String(!question.is_published)} />
                        <button
                          type="submit"
                          className={question.is_published
                            ? "min-h-11 rounded-xl border border-amber-300 px-4 py-2.5 text-sm font-extrabold text-amber-900 hover:bg-amber-50 dark:border-amber-300/20 dark:text-amber-100 dark:hover:bg-amber-300/10"
                            : "min-h-11 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-800"}
                        >
                          {question.is_published ? "Tarik ke draf" : "Terbitkan"}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
          {!questionsError && importedCount > pageSize ? (
            <nav aria-label="Halaman soal impor" className="mt-5 flex items-center justify-between gap-3 border-t border-emerald-950/10 pt-4 dark:border-white/10">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Halaman {displayedPage} dari {pageCount}
              </p>
              <div className="flex gap-2">
                {displayedPage > 1 ? (
                  <Link
                    href={`/admin/bank-soal?bankPage=${displayedPage - 1}`}
                    className="inline-flex min-h-10 items-center rounded-xl border border-emerald-950/15 px-4 text-sm font-bold text-brand-950 dark:border-white/15 dark:text-white"
                  >
                    Sebelumnya
                  </Link>
                ) : null}
                {displayedPage < pageCount ? (
                  <Link
                    href={`/admin/bank-soal?bankPage=${displayedPage + 1}`}
                    className="inline-flex min-h-10 items-center rounded-xl border border-emerald-950/15 px-4 text-sm font-bold text-brand-950 dark:border-white/15 dark:text-white"
                  >
                    Berikutnya
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </section>

        {role === "superadmin" ? (
          <section className="surface-card mt-7 rounded-3xl border border-emerald-950/10 p-5 dark:border-white/10 md:p-7">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-accent-200">
              KENDALI AKSES
            </p>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-brand-950 dark:text-white">
              Admin dan operator
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Akun harus sudah terdaftar dan emailnya terverifikasi. Admin dapat
              meninjau serta menerbitkan soal; Operator dapat mengimpor draf.
              Hanya Superadmin yang dapat mengubah daftar petugas.
            </p>
            <form action={setQuestionBankStaffAction} className="mt-5 grid gap-3 rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10 md:grid-cols-[1fr_220px_auto] md:items-end">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Email akun
                <input name="email" type="email" required maxLength={320} placeholder="nama@sekolah.id" className="mt-2 min-h-11 w-full rounded-xl border border-emerald-950/15 bg-white px-3 text-sm dark:border-white/10 dark:bg-slate-900" />
              </label>
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Peran
                <select name="role" defaultValue="operator" className="mt-2 min-h-11 w-full rounded-xl border border-emerald-950/15 bg-white px-3 text-sm dark:border-white/10 dark:bg-slate-900">
                  <option value="operator">Operator impor</option>
                  <option value="admin">Admin bank soal</option>
                </select>
              </label>
              <input type="hidden" name="active" value="true" />
              <button type="submit" className="min-h-11 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-800">
                Simpan akses
              </button>
            </form>

            {staffError ? (
              <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm font-bold text-rose-900 dark:bg-rose-950/30 dark:text-rose-100">
                Daftar petugas belum dapat dimuat.
              </p>
            ) : staff?.length ? (
              <div className="mt-5 grid gap-2">
                {staff.map((member) => (
                  <div key={member.user_id} className="flex flex-col gap-3 rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-brand-950 dark:text-white">{member.display_name || member.email}</p>
                      <p className="truncate text-sm text-slate-600 dark:text-slate-300">{member.email} · {member.role === "admin" ? "Admin" : "Operator"} · {member.is_active ? "Aktif" : "Dicabut"}</p>
                    </div>
                    <form action={setQuestionBankStaffAction} className="flex shrink-0 items-center gap-2">
                      <input type="hidden" name="email" value={member.email} />
                      <select name="role" defaultValue={member.role} aria-label={`Peran untuk ${member.email}`} className="min-h-10 rounded-lg border border-emerald-950/15 bg-white px-2 text-xs font-bold dark:border-white/10 dark:bg-slate-900">
                        <option value="operator">Operator</option>
                        <option value="admin">Admin</option>
                      </select>
                      <input type="hidden" name="active" value={String(!member.is_active)} />
                      <button type="submit" className="min-h-10 rounded-lg border border-emerald-950/15 px-3 text-xs font-extrabold text-brand-950 dark:border-white/15 dark:text-white">
                        {member.is_active ? "Cabut akses" : "Aktifkan"}
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-emerald-950/15 p-4 text-sm text-slate-600 dark:border-white/15 dark:text-slate-300">
                Belum ada Admin atau Operator tambahan.
              </p>
            )}
          </section>
        ) : null}
      </div>
    </main>
  );
}

function QuestionChoices({
  options,
  correctAnswer,
}: {
  options: unknown;
  correctAnswer: string | null;
}) {
  const choices = Array.isArray(options)
    ? options.filter(
        (option): option is { id: string; text: string } =>
          typeof option === "object" &&
          option !== null &&
          "id" in option &&
          "text" in option &&
          typeof option.id === "string" &&
          typeof option.text === "string"
      )
    : [];
  return choices.length ? (
    <ul className="mt-3 grid gap-1.5 text-sm text-slate-700 dark:text-slate-300">
      {choices.map((choice) => (
        <li key={choice.id} className={choice.text === correctAnswer ? "font-extrabold text-emerald-900 dark:text-emerald-100" : ""}>
          {choice.id.toUpperCase()}. {choice.text}
          {choice.text === correctAnswer ? " · Kunci" : ""}
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-3 text-sm font-extrabold text-emerald-900 dark:text-emerald-100">
      Jawaban benar: {correctAnswer ?? "belum tersimpan"}
    </p>
  );
}
