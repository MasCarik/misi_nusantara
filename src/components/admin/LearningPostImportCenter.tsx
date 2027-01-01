"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  importLearningPostBatchAction,
  previewLearningPostImportAction,
} from "@/app/belajar/actions";
import type { LearningPostImportRow } from "@/lib/learning-path/import.server";

interface PreviewState {
  fileName: string;
  rows: LearningPostImportRow[];
  errors: { row: number; message: string }[];
  requestId: string;
}

export function LearningPostImportCenter({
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
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [inputKey, setInputKey] = useState(0);

  async function previewFile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setPreview(null);
    try {
      const result = await previewLearningPostImportAction(new FormData(event.currentTarget));
      if (!result.ok) setMessage(result.message);
      else {
        setPreview({ ...result, requestId: window.crypto.randomUUID() });
        setMessage(result.errors.length ? "Perbaiki baris yang ditandai sebelum impor." : "Pemeriksaan berhasil. Materi masuk sebagai draf.");
      }
    } catch {
      setMessage("Berkas belum dapat diperiksa. Coba unggah ulang.");
    } finally {
      setBusy(false);
    }
  }

  async function importDrafts() {
    if (!preview || preview.errors.length || !preview.rows.length) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await importLearningPostBatchAction(preview.requestId, preview.fileName, preview.rows);
      if (!result.ok) setMessage(result.message);
      else {
        setMessage(`${result.imported} pos berhasil disimpan sebagai draf.`);
        setPreview(null);
        setInputKey((current) => current + 1);
        router.refresh();
      }
    } catch {
      setMessage("Impor belum terkonfirmasi. Coba kembali dengan ID permintaan yang sama.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="learning-import-title" className="surface-card rounded-3xl border border-emerald-950/10 p-5 dark:border-white/10 md:p-7">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-accent-200">IMPORT CENTER · MATERI</p>
          <h2 id="learning-import-title" className="font-display mt-2 text-2xl font-extrabold text-brand-950 dark:text-white">Unggah bahan jadi pos belajar</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">Impor XLSX, CSV, atau TSV. Satu baris menjadi satu Pos materi untuk kelas dan mapel tertentu. Sistem memeriksa tujuan belajar dan urutan sebelum materi masuk sebagai draf.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <a href="/panduan-impor-materi.csv" download className="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-900/20 px-4 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-50 dark:border-white/15 dark:text-emerald-100 dark:hover:bg-white/5">Unduh contoh CSV</a>
          <a href="/panduan-aktivitas-interaktif.md" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-900/20 px-4 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-50 dark:border-white/15 dark:text-emerald-100 dark:hover:bg-white/5">Contoh susun & kelompokkan</a>
        </div>
      </div>

      <form key={inputKey} onSubmit={previewFile} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-bold text-slate-700 dark:text-slate-200">Berkas materi
          <input name="file" type="file" required accept=".xlsx,.csv,.tsv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,text/tab-separated-values" className="mt-2 block min-h-12 w-full rounded-xl border border-emerald-950/15 bg-white/70 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-900 file:px-3 file:py-2 file:font-bold file:text-white dark:border-white/10 dark:bg-white/5" />
        </label>
        <button type="submit" disabled={busy} className="min-h-12 rounded-xl bg-brand-900 px-5 text-sm font-extrabold text-white hover:bg-brand-800 disabled:opacity-50 dark:bg-accent-300 dark:text-brand-950">{busy ? "Memeriksa…" : "Validasi & pratinjau"}</button>
      </form>

      <details className="mt-4 rounded-2xl border border-emerald-950/10 dark:border-white/10">
        <summary className="cursor-pointer px-4 py-3 text-sm font-extrabold text-brand-950 dark:text-white">Lihat {objectives.length} tujuan belajar yang dapat dipilih</summary>
        <div className="grid max-h-80 gap-2 overflow-y-auto border-t border-emerald-950/10 p-3 dark:border-white/10 md:grid-cols-2">
          {objectives.map((item) => <article key={`${item.grade_level}-${item.objective_code}`} className="rounded-xl bg-white/70 p-3 text-xs dark:bg-white/5"><p className="font-black text-emerald-900 dark:text-emerald-100">{item.objective_code}</p><p className="mt-1 font-bold text-slate-700 dark:text-slate-200">Kelas {item.grade_level} · {item.subject_name} · {item.subject_id}</p><p className="mt-1 leading-5 text-slate-600 dark:text-slate-400">{item.objective_description}</p></article>)}
        </div>
      </details>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.3fr]">
        <div className="rounded-2xl border border-emerald-950/10 bg-emerald-50/60 p-4 text-xs leading-5 text-slate-700 dark:border-white/10 dark:bg-white/[0.035] dark:text-slate-300">
          <strong className="text-brand-950 dark:text-white">Format materi</strong>
          <p className="mt-1"><strong>Kolom wajib:</strong> id, objective_code, subject_id, grade_level, post_order, title, summary, duration_minutes, source_reference, stages_json.</p>
          <p className="mt-2">Contoh CSV memakai Pos 2 pada rute Matematika kelas 4. Ubah ID dan urutan jika kamu menyalin materi untuk rute lain.</p>
          <p className="mt-2">Isi <code>stages_json</code> dengan 4–6 tahap berurutan; wajib ada Pahami dan Terapkan. Tahap Terapkan harus punya kunci, penjelasan, dan petunjuk.</p>
        </div>
        <div className="rounded-2xl border border-emerald-950/10 bg-white/50 p-4 text-xs leading-5 text-slate-700 dark:border-white/10 dark:bg-white/[0.025] dark:text-slate-300">
          <strong className="text-brand-950 dark:text-white">Rancang tantangan sesuai usia</strong>
          <p className="mt-1"><strong>SD kelas 4–6:</strong> gunakan benda/situasi konkret, kalimat langsung, petunjuk kecil, dan satu keputusan pada satu waktu. Urutan 2–4 langkah atau kelompok yang mudah dibedakan cocok untuk mulai berlatih.</p>
          <p className="mt-2"><strong>SMP kelas 7–9:</strong> minta siswa menghubungkan konsep, membandingkan bukti, menguji alasan, atau memeriksa klaim. Kurangi petunjuk bertahap dan beri ruang untuk menjelaskan strategi.</p>
          <p className="mt-2">Aktivitas tersedia: <strong>choice</strong>, <strong>sequence</strong>, dan <strong>categorize</strong>. Tambahkan <code>cards</code> untuk mengingat konsep atau <code>lab</code> untuk simulasi nilai tempat, siklus air, neraca persamaan, pemeriksaan sumber, volume 3D, luas dan keliling, Pythagoras, fungsi kuadrat, atau rangkaian listrik. Lab adalah ruang eksplorasi, bukan nilai atau evidence mastery.</p>
        </div>
      </div>

      {message ? <p role="status" className="mt-4 rounded-xl border border-emerald-900/15 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-950 dark:border-emerald-300/15 dark:bg-emerald-400/10 dark:text-emerald-100">{message}</p> : null}
      {preview ? (
        <div className="mt-5 rounded-2xl border border-emerald-950/10 p-4 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold text-brand-950 dark:text-white">Pratinjau · {preview.fileName}</h3><span className="text-xs font-bold text-slate-500 dark:text-slate-400">{preview.rows.length} pos siap · {preview.errors.length} masalah</span></div>
          {preview.errors.length ? <ul className="mt-3 space-y-2">{preview.errors.map((error, index) => <li key={`${error.row}-${index}`} className="rounded-xl border border-rose-300/30 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900 dark:border-rose-200/10 dark:bg-rose-950/30 dark:text-rose-100">{error.row ? `Baris ${error.row}: ` : ""}{error.message}</li>)}</ul> : (
            <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead><tr className="border-b border-emerald-950/10 text-slate-500 dark:border-white/10 dark:text-slate-400"><th className="py-2 pr-3">Rute</th><th className="py-2 pr-3">Pos</th><th className="py-2 pr-3">Materi</th><th className="py-2">Tahap</th></tr></thead><tbody>{preview.rows.map((row) => <tr key={row.id} className="border-b border-emerald-950/5 dark:border-white/5"><td className="py-2 pr-3">Kelas {row.grade_level} · {row.subject_id}</td><td className="py-2 pr-3">Pos {row.post_order}</td><td className="py-2 pr-3 font-bold text-brand-950 dark:text-white">{row.title}</td><td className="py-2">{row.stages.length}</td></tr>)}</tbody></table></div>
          )}
          <button type="button" onClick={importDrafts} disabled={busy || preview.errors.length > 0 || preview.rows.length === 0} className="mt-4 min-h-11 rounded-xl bg-accent-300 px-5 text-sm font-black text-brand-950 shadow-[0_3px_0_#789c27] hover:bg-accent-200 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Mengimpor…" : "Simpan sebagai draf"}</button>
        </div>
      ) : null}
    </section>
  );
}
