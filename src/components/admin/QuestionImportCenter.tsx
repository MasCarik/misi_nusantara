"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  importQuestionBatchAction,
  previewQuestionImportAction,
} from "@/app/admin/bank-soal/actions";
import type { QuestionImportRow } from "@/lib/admin/question-import.server";

interface PreviewState {
  fileName: string;
  rows: QuestionImportRow[];
  errors: { row: number; message: string }[];
  requestId: string;
}

export function QuestionImportCenter({
  objectives,
}: {
  objectives: {
    objective_code: string;
    objective_description: string;
    subject_id: string;
    subject_name: string;
    grade_level: number;
  }[];
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.currentTarget.files?.[0] ?? null);
    setPreview(null);
    setMessage("");
  }

  async function onPreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setMessage("Pilih berkas yang akan diperiksa.");
      return;
    }
    setBusy(true);
    setMessage("");
    setPreview(null);
    try {
      const result = await previewQuestionImportAction(new FormData(event.currentTarget));
      if (!result.ok) {
        setMessage(result.message);
      } else {
        setPreview({
          ...result,
          requestId: window.crypto.randomUUID(),
        });
        setMessage(
          result.errors.length
            ? "Ada baris yang perlu diperbaiki sebelum impor."
            : "Pemeriksaan selesai. Soal akan masuk sebagai draf."
        );
      }
    } catch {
      setMessage("Berkas gagal diperiksa. Coba unggah ulang.");
    } finally {
      setBusy(false);
    }
  }

  async function onImport() {
    if (!preview || preview.errors.length > 0 || preview.rows.length === 0) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await importQuestionBatchAction(
        preview.requestId,
        preview.fileName,
        preview.rows
      );
      if (!result.ok) {
        setMessage(result.message);
      } else {
        setMessage(`${result.imported} soal berhasil diimpor sebagai draf.`);
        setPreview(null);
        setFile(null);
        setFileInputKey((current) => current + 1);
        router.refresh();
      }
    } catch {
      setMessage("Impor belum terkonfirmasi. Tekan impor sekali lagi untuk mencoba ulang dengan aman.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="import-center-title"
      className="surface-card rounded-3xl border border-emerald-950/10 p-5 dark:border-white/10 md:p-7"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-accent-200">
            IMPORT CENTER
          </p>
          <h2
            id="import-center-title"
            className="font-display mt-2 text-2xl font-extrabold text-brand-950 dark:text-white"
          >
            Tambah soal dari spreadsheet
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Unggah XLSX, CSV, atau TSV. Berkas diperiksa di server, lalu masuk
            sebagai draf agar Admin dapat mengecek kualitasnya sebelum diterbitkan.
          </p>
        </div>
        <a
          href="/question-bank-template.csv"
          download
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-emerald-900/20 px-4 py-2 text-sm font-extrabold text-emerald-900 hover:bg-emerald-50 dark:border-white/15 dark:text-emerald-100 dark:hover:bg-white/5"
        >
          Unduh templat CSV
        </a>
      </div>

      <form onSubmit={onPreview} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-bold text-slate-700 dark:text-slate-200">
          Berkas bank soal
          <input
            key={fileInputKey}
            name="file"
            type="file"
            accept=".xlsx,.csv,.tsv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,text/tab-separated-values"
            onChange={onFileChange}
            className="mt-2 block min-h-12 w-full rounded-xl border border-emerald-950/15 bg-white/70 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-900 file:px-3 file:py-2 file:font-bold file:text-white dark:border-white/10 dark:bg-white/5"
          />
        </label>
        <button
          type="submit"
          disabled={!file || busy}
          className="min-h-12 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "Memeriksa…" : "Validasi & pratinjau"}
        </button>
      </form>

      <div className="mt-4 rounded-2xl border border-emerald-950/10 bg-emerald-50/70 p-4 text-xs leading-5 text-slate-700 dark:border-white/10 dark:bg-white/[0.035] dark:text-slate-300">
        Kolom wajib: <strong>objective_code, subject_id, grade_level, difficulty,
        question_type, prompt, options_json, correct_option_id,
        accepted_answers_json, explanation, hint</strong>. ID, sumber, dan
        context_ref bersifat opsional. Pilihan jawaban dan jawaban isian ditulis
        sebagai JSON.
      </div>

      <details className="mt-3 rounded-2xl border border-emerald-950/10 dark:border-white/10">
        <summary className="cursor-pointer px-4 py-3 text-sm font-extrabold text-brand-950 dark:text-white">
          Lihat {objectives.length} kode tujuan pembelajaran yang tersedia
        </summary>
        <div className="grid max-h-96 gap-2 overflow-y-auto border-t border-emerald-950/10 p-3 dark:border-white/10 md:grid-cols-2">
          {objectives.map((objective) => (
            <article key={objective.objective_code} className="rounded-xl bg-white/70 p-3 text-xs dark:bg-white/5">
              <p className="font-black text-emerald-900 dark:text-emerald-100">{objective.objective_code}</p>
              <p className="mt-1 font-semibold text-slate-700 dark:text-slate-200">
                Kelas {objective.grade_level} · {objective.subject_name}
              </p>
              <p className="mt-1 leading-5 text-slate-600 dark:text-slate-400">{objective.objective_description}</p>
            </article>
          ))}
        </div>
      </details>

      {message ? (
        <p
          aria-live="polite"
          className="mt-4 rounded-xl border border-emerald-900/15 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-950 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100"
        >
          {message}
        </p>
      ) : null}

      {preview ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-emerald-950/10 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 px-4 py-3 dark:border-white/10">
            <div>
              <p className="font-bold text-brand-950 dark:text-white">{preview.fileName}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {preview.rows.length} baris valid · {preview.errors.length} perlu perbaikan
              </p>
            </div>
            <button
              type="button"
              disabled={busy || preview.rows.length === 0 || preview.errors.length > 0}
              onClick={onImport}
              className="min-h-10 rounded-xl bg-lime-300 px-4 py-2 text-sm font-black text-emerald-950 hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Mengimpor…" : "Impor sebagai draf"}
            </button>
          </div>

          {preview.rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-emerald-50/70 text-xs uppercase tracking-wide text-slate-600 dark:bg-white/5 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Kelas · Mapel</th>
                    <th className="px-4 py-3">Tujuan</th>
                    <th className="px-4 py-3">Soal</th>
                    <th className="px-4 py-3">Kesulitan</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.slice(0, 8).map((row, index) => (
                    <tr key={row.id ?? `${row.objective_code}-${index}`} className="border-t border-emerald-950/10 dark:border-white/10">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold">
                        Kelas {row.grade_level} · {row.subject_id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">{row.objective_code}</td>
                      <td className="min-w-80 px-4 py-3">{row.prompt}</td>
                      <td className="whitespace-nowrap px-4 py-3">{row.difficulty}/5</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {preview.rows.length > 8 ? (
                <p className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                  Menampilkan 8 soal pertama. Seluruh {preview.rows.length} soal tetap akan diimpor.
                </p>
              ) : null}
            </div>
          ) : null}

          {preview.errors.length > 0 ? (
            <ul className="grid gap-2 border-t border-rose-200 bg-rose-50 p-4 text-sm text-rose-950 dark:border-rose-300/15 dark:bg-rose-950/20 dark:text-rose-100">
              {preview.errors.slice(0, 12).map((issue) => (
                <li key={`${issue.row}-${issue.message}`}>
                  <strong>Baris {issue.row}:</strong> {issue.message}
                </li>
              ))}
              {preview.errors.length > 12 ? (
                <li>dan {preview.errors.length - 12} masalah lainnya.</li>
              ) : null}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
