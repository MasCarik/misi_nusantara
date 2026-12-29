"use client";

import { useActionState } from "react";
import {
  deleteAccountAction,
  grantConsentAction,
  revokeConsentAction,
  type PrivacyActionState,
} from "@/app/profile/privacy-actions";
import type { ConsentStatus } from "@/lib/privacy/child-data";

const INITIAL_STATE: PrivacyActionState = { error: null, message: null };

const FIELD_CLASS =
  "w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-medium text-brand-950 outline-none transition placeholder:text-sand-500 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]";

export interface PrivacyPanelProps {
  /**
   * Status persetujuan yang tercatat, atau null bila belum pernah diminta.
   *
   * `not_required` disertakan meski database tidak pernah menyimpannya (lihat
   * migrasi 20261229130000: pengguna dewasa tidak punya baris sama sekali).
   * Ia ada di tipe `ConsentStatus`, jadi menolaknya di sini akan membuat tipe
   * panel dan tipe aturan privasi tidak cocok — dan ketidakcocokan itu akan
   * muncul sebagai error tipe di tempat lain, bukan sebagai keputusan.
   */
  readonly consentStatus: ConsentStatus | null;
  readonly guardianEmail: string | null;
  /** True bila pengguna ini memang memerlukan persetujuan wali. */
  readonly requiresConsent: boolean;
  /** True bila data pribadinya boleh diproses saat ini. */
  readonly processingAllowed: boolean;
}

/**
 * PANEL PRIVASI DI HALAMAN PROFIL.
 *
 * Menyatukan hak-hak subjek data dalam satu tempat yang dapat ditemukan anak
 * atau orang tuanya. Hak yang tidak dapat ditemukan sama saja dengan tidak ada
 * — dan itu justru cacat yang paling sering terjadi pada kepatuhan privasi:
 * kemampuannya ada, tetapi tidak ada yang tahu caranya.
 *
 * Bahasa yang dipakai sengaja sederhana dan tidak memakai istilah hukum.
 * Yang membaca halaman ini bisa jadi anak berusia 10 tahun atau orang tuanya,
 * bukan penasihat hukum.
 */
export function PrivacyPanel({
  consentStatus,
  guardianEmail,
  requiresConsent,
  processingAllowed,
}: PrivacyPanelProps) {
  const [grantState, grantFormAction, grantPending] = useActionState(
    grantConsentAction,
    INITIAL_STATE
  );
  const [revokeState, revokeFormAction, revokePending] = useActionState(
    revokeConsentAction,
    INITIAL_STATE
  );
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteAccountAction,
    INITIAL_STATE
  );

  const consentLabel =
    consentStatus === "granted"
      ? "Sudah dicatat"
      : consentStatus === "revoked"
        ? "Sudah ditarik"
        : consentStatus === "not_required"
          ? "Tidak diperlukan"
          : "Belum ada";

  return (
    <section className="surface-card p-6 md:p-8" aria-labelledby="privasi">
      <p className="eyebrow text-sand-500">Data &amp; privasi</p>
      <h2 id="privasi" className="mt-1 text-lg font-extrabold text-brand-950">
        Kendali atas datamu
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-sand-600">
        Kamu berhak tahu data apa yang kami simpan, memperbaikinya, dan
        menghapusnya. Semuanya bisa dilakukan sendiri dari halaman ini.
      </p>

      {/* ============================================================
          HAK AKSES
          ============================================================ */}
      <div className="mt-6 border-t border-brand-900/10 pt-5">
        <h3 className="text-sm font-extrabold text-brand-950">
          1. Unduh datamu
        </h3>
        <p className="mt-1 text-xs leading-5 text-sand-600">
          Dapatkan berkas berisi seluruh data yang kami simpan tentangmu —
          profil, progres, dan riwayat latihan.
        </p>
        {/* Tautan biasa, bukan tombol ber-action: ini unduhan berkas, dan
            peramban menanganinya lebih baik sebagai navigasi. */}
        <a
          href="/api/privacy/export"
          className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-900/15 px-5 py-2.5 text-xs font-extrabold text-brand-900 transition hover:bg-brand-50 dark:border-emerald-100/15 dark:text-emerald-100 dark:hover:bg-emerald-900/30"
        >
          Unduh data saya (JSON)
        </a>
      </div>

      {/* ============================================================
          HAK KOREKSI — diarahkan ke formulir di atas
          ============================================================ */}
      <div className="mt-6 border-t border-brand-900/10 pt-5">
        <h3 className="text-sm font-extrabold text-brand-950">
          2. Perbaiki datamu
        </h3>
        <p className="mt-1 text-xs leading-5 text-sand-600">
          Nama tampilan, tahun lahir, dan foto dapat kamu ubah di bagian
          &ldquo;Identitas petualang&rdquo; di atas. Perubahan tersimpan saat
          kamu menekan Simpan profil.
        </p>
      </div>

      {/* ============================================================
          PERSETUJUAN WALI
          ============================================================ */}
      <div className="mt-6 border-t border-brand-900/10 pt-5">
        <h3 className="text-sm font-extrabold text-brand-950">
          3. Persetujuan orang tua atau wali
        </h3>

        {requiresConsent ? (
          <>
            <p className="mt-1 text-xs leading-5 text-sand-600">
              Karena kamu belum berusia 18 tahun, data pribadimu memerlukan
              persetujuan orang tua atau wali. Status saat ini:{" "}
              <strong className="font-extrabold text-brand-900">
                {consentLabel}
              </strong>
              .
            </p>

            {!processingAllowed ? (
              <p className="mt-3 rounded-xl border border-warn-200 bg-warn-50 px-4 py-3 text-xs font-semibold leading-5 text-warn-800">
                Selama persetujuan belum ada, data pribadimu tidak diproses.
                Kamu tetap bisa bermain tanpa akun, dan progresnya tersimpan di
                perangkat ini.
              </p>
            ) : null}

            {/* Batas kemampuan dinyatakan terus terang di antarmuka, bukan
                disembunyikan. Sistem ini mencatat bahwa persetujuan
                DINYATAKAN; ia belum dapat memverifikasi bahwa wali
                sungguh-sungguh menyetujui, karena pengiriman email belum
                tersedia. Menampilkannya sebagai "terverifikasi" akan
                melebih-lebihkan jaminan yang dimiliki. */}
            <p className="mt-3 rounded-xl border border-brand-900/10 bg-sand-50 px-4 py-3 text-[11px] leading-5 text-sand-600">
              <strong className="font-extrabold">Catatan:</strong> saat ini kami
              mencatat pernyataan persetujuan, tetapi belum dapat mengirim
              email untuk memverifikasinya ke wali. Jangan gunakan formulir ini
              bila wali belum benar-benar menyetujui.
            </p>

            {grantState.error ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-warn-200 bg-warn-50 px-4 py-3 text-xs font-semibold text-warn-800"
              >
                {grantState.error}
              </p>
            ) : null}
            {grantState.message ? (
              <p
                role="status"
                className="mt-3 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-xs font-semibold text-success-800"
              >
                {grantState.message}
              </p>
            ) : null}

            <form action={grantFormAction} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="guardian_email"
                  className="mb-2 block text-xs font-extrabold text-brand-900"
                >
                  Email orang tua atau wali
                </label>
                <input
                  id="guardian_email"
                  name="guardian_email"
                  type="email"
                  required
                  maxLength={254}
                  defaultValue={guardianEmail ?? ""}
                  placeholder="wali@contoh.com"
                  className={FIELD_CLASS}
                />
              </div>
              <button
                type="submit"
                disabled={grantPending}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60"
              >
                {grantPending ? "Menyimpan…" : "Catat persetujuan wali"}
              </button>
            </form>

            {/* HAK MENARIK PERSETUJUAN — hanya bila ada yang bisa ditarik. */}
            {consentStatus === "granted" ? (
              <form action={revokeFormAction} className="mt-4">
                {revokeState.error ? (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl border border-warn-200 bg-warn-50 px-4 py-3 text-xs font-semibold text-warn-800"
                  >
                    {revokeState.error}
                  </p>
                ) : null}
                {revokeState.message ? (
                  <p
                    role="status"
                    className="mb-3 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-xs font-semibold text-success-800"
                  >
                    {revokeState.message}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={revokePending}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-warn-300 px-5 py-2.5 text-xs font-extrabold text-warn-800 transition hover:bg-warn-50 disabled:cursor-wait disabled:opacity-60"
                >
                  {revokePending ? "Memproses…" : "Tarik persetujuan"}
                </button>
              </form>
            ) : null}
          </>
        ) : (
          <p className="mt-1 text-xs leading-5 text-sand-600">
            Kamu berusia 18 tahun atau lebih, jadi persetujuan wali tidak
            diperlukan. Data pribadimu diproses atas dasar persetujuanmu
            sendiri sebagai pengguna.
          </p>
        )}
      </div>

      {/* ============================================================
          HAK PENGHAPUSAN
          ============================================================ */}
      <div className="mt-6 border-t border-danger-200/60 pt-5">
        <h3 className="text-sm font-extrabold text-danger-800">
          4. Hapus akun dan seluruh datamu
        </h3>
        <p className="mt-1 text-xs leading-5 text-sand-600">
          Seluruh data dihapus: profil, progres, riwayat latihan, dan lencana.
          <strong className="font-extrabold text-danger-800">
            {" "}
            Tindakan ini tidak dapat dibatalkan.
          </strong>
        </p>
        <p className="mt-2 text-xs leading-5 text-sand-600">
          Kelas yang kamu buat tidak ikut terhapus, supaya teman-temanmu tidak
          kehilangan kelasnya.
        </p>

        {deleteState.error ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-xs font-semibold text-danger-800"
          >
            {deleteState.error}
          </p>
        ) : null}

        <form action={deleteFormAction} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="confirmation"
              className="mb-2 block text-xs font-extrabold text-brand-900"
            >
              Ketik <span className="font-mono">HAPUS</span> untuk mengonfirmasi
            </label>
            <input
              id="confirmation"
              name="confirmation"
              type="text"
              required
              autoComplete="off"
              placeholder="HAPUS"
              className={FIELD_CLASS}
            />
          </div>
          <button
            type="submit"
            disabled={deletePending}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-danger-700 px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-danger-800 disabled:cursor-wait disabled:opacity-60"
          >
            {deletePending ? "Menghapus…" : "Hapus akun saya selamanya"}
          </button>
        </form>
      </div>
    </section>
  );
}
