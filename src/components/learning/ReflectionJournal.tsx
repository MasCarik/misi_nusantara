"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  REFLECTION_MAX_LENGTH,
  deleteReflection,
  getReflectionServerSnapshot,
  getReflectionSnapshot,
  saveReflection,
  subscribeToReflections,
} from "@/lib/learning/reflection";

/**
 * Tempat anak menuliskan refleksinya pada tahap `refleksikan`.
 *
 * ============================================================
 * MENGAPA DI PERANGKAT
 * ============================================================
 *
 * Tulisan disimpan di perangkat anak dan TIDAK PERNAH dikirim ke server.
 * Alasannya ada di `reflection.ts`: teks bebas dari anak adalah data pribadi
 * anak, dan menyimpannya di server menyeret fitur ini ke gerbang persetujuan
 * wali yang belum selesai.
 *
 * Konsekuensinya terlihat oleh anak, jadi harus dikatakan terus terang di
 * antarmuka — bukan disembunyikan di dokumentasi: catatan ini tidak ikut bila
 * ia berganti perangkat.
 *
 * ============================================================
 * MENGAPA TERSIMPAN SAAT MENGETIK, TANPA TOMBOL SIMPAN
 * ============================================================
 *
 * Anak dapat menutup halaman kapan saja — peramban di sekolah sering ditutup
 * mendadak. Tombol "Simpan" berarti tulisan yang belum disimpan hilang tanpa
 * peringatan. Karena itu penyimpanan dilakukan sambil mengetik.
 *
 * Ini juga alasan tidak ada tombol simpan sama sekali: satu-satunya tombol di
 * sini adalah HAPUS, dan tombol yang menghapus tulisan anak tidak boleh
 * berdekatan dengan tombol yang menyimpannya.
 */
export function ReflectionJournal({ postId }: { postId: string }) {
  // Mengikuti pola `guest-stats.ts`. Membaca localStorage di dalam `useEffect`
  // lalu memanggil setState dilarang aturan lint `react-hooks/set-state-in-effect`
  // karena memicu render berantai.
  const notes = useSyncExternalStore(
    subscribeToReflections,
    getReflectionSnapshot,
    getReflectionServerSnapshot
  );

  const saved = notes[postId] ?? "";
  const [draft, setDraft] = useState(saved);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ============================================================
  // MENYESUAIKAN DRAFT SAAT CATATAN BERUBAH DARI LUAR
  // ============================================================
  //
  // Bila anak menghapus seluruh catatannya dari halaman lain, draft di sini
  // harus ikut kosong — kalau tidak, tulisan yang sudah dihapus masih terlihat
  // di layar dan akan tersimpan kembali.
  //
  // Penyesuaian dilakukan SAAT RENDER, bukan di dalam `useEffect`. Aturan lint
  // `react-hooks/set-state-in-effect` melarang setState di dalam effect karena
  // memicu render berantai, dan pola ini memang cara yang didukung React untuk
  // menyesuaikan state ketika masukan dari luar berubah.
  //
  // Syarat `draft.trim() === prevSaved` penting: bila anak sedang mengetik dan
  // penyimpanan tertunda belum selesai, draft TIDAK boleh ditimpa — kalimat
  // yang sedang ia tulis akan hilang di tengah jalan.
  const [prevSaved, setPrevSaved] = useState(saved);
  if (saved !== prevSaved) {
    setPrevSaved(saved);
    if (draft.trim() === prevSaved) setDraft(saved);
  }

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function handleChange(value: string) {
    // Batas panjang ditegakkan di sini juga, bukan hanya di lapisan
    // penyimpanan, supaya anak melihat batasnya saat mengetik.
    const next = value.slice(0, REFLECTION_MAX_LENGTH);
    setDraft(next);
    setJustSaved(false);
    setConfirmingDelete(false);

    // Ditunda sebentar agar tidak menulis ke localStorage pada tiap ketikan.
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveReflection(postId, next);
      setJustSaved(next.trim() !== "");
    }, 600);
  }

  function handleDelete() {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    deleteReflection(postId);
    setDraft("");
    setConfirmingDelete(false);
    setJustSaved(false);
  }

  const remaining = REFLECTION_MAX_LENGTH - draft.length;

  return (
    <div className="mt-5 rounded-2xl border border-emerald-950/10 bg-emerald-50/40 p-5 dark:border-white/10 dark:bg-white/[0.03]">
      <label
        htmlFor={`refleksi-${postId}`}
        className="text-xs font-black uppercase tracking-[0.16em] text-emerald-700 dark:text-accent-200"
      >
        Catatan refleksimu
      </label>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        Tulis dengan bahasamu sendiri. Tidak ada jawaban benar atau salah di
        sini, dan tidak ada yang menilai tulisanmu.
      </p>

      <textarea
        id={`refleksi-${postId}`}
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        rows={4}
        maxLength={REFLECTION_MAX_LENGTH}
        placeholder="Apa yang kamu pahami dari pos ini? Bagian mana yang masih membingungkan?"
        className="mt-3 w-full resize-y rounded-xl border border-emerald-950/15 bg-white px-4 py-3 text-sm leading-7 text-slate-800 outline-none focus-visible:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-white/15 dark:bg-[#0e2b23] dark:text-slate-100"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          {/* Keadaan penyimpanan diumumkan, bukan hanya diwarnai: anak yang
              memakai pembaca layar juga berhak tahu tulisannya tersimpan. */}
          <span aria-live="polite">
            {justSaved
              ? "Tersimpan di perangkat ini."
              : draft.trim() === ""
                ? "Tulisan tersimpan otomatis saat kamu mengetik."
                : "Menyimpan…"}
          </span>{" "}
          Catatan ini tersimpan di perangkatmu saja dan tidak dikirim ke mana
          pun, jadi tidak ikut bila kamu berganti perangkat.
        </p>

        {draft.trim() !== "" ? (
          <div className="flex shrink-0 items-center gap-2">
            {confirmingDelete ? (
              <>
                {/* Menghapus tulisan anak tidak boleh terjadi karena satu
                    ketukan yang keliru. */}
                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-9 rounded-lg bg-rose-600 px-3 text-xs font-extrabold text-white hover:bg-rose-700"
                >
                  Ya, hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="min-h-9 rounded-lg border border-emerald-950/15 px-3 text-xs font-extrabold text-brand-900 hover:bg-emerald-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5"
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="min-h-9 rounded-lg border border-emerald-950/15 px-3 text-xs font-extrabold text-slate-600 hover:bg-emerald-50 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5"
              >
                Hapus catatan
              </button>
            )}
          </div>
        ) : null}
      </div>

      {remaining <= 100 ? (
        <p className="mt-2 text-[11px] font-bold text-amber-700 dark:text-amber-200">
          Tersisa {remaining} karakter.
        </p>
      ) : null}
    </div>
  );
}
