"use client";

import { useActionState, useState } from "react";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/app/login/actions";

const initialState: AuthActionState = {
  error: null,
  message: null,
};

const URL_ERROR_MESSAGES: Record<string, string> = {
  missing_code: "Tautan autentikasi tidak lengkap.",
  auth_callback_failed: "Gagal memverifikasi sesi. Silakan masuk kembali.",
};

const FIELD_CLASS =
  "w-full rounded-xl border border-brand-900/12 bg-sand-50 px-4 py-3.5 text-sm font-medium text-brand-950 outline-none transition placeholder:text-sand-600 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10";

const LABEL_CLASS =
  "mb-2 block text-2xs font-extrabold uppercase tracking-wider text-sand-600";

export function LoginForm({
  nextPath,
  initialError,
}: {
  nextPath: string;
  initialError?: string;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInFormAction, signInPending] = useActionState(
    signInAction,
    initialState
  );
  const [signUpState, signUpFormAction, signUpPending] = useActionState(
    signUpAction,
    initialState
  );

  const isPending = mode === "signin" ? signInPending : signUpPending;
  const activeState = mode === "signin" ? signInState : signUpState;
  const urlErrorMessage = initialError
    ? URL_ERROR_MESSAGES[initialError] ?? "Terjadi kendala saat autentikasi."
    : null;
  const errorMessage = activeState.error ?? urlErrorMessage;

  return (
    <div className="surface-card p-7 md:p-8">
      {/* Tab pemilih mode. Memakai role tab agar pembaca layar memahami
          bahwa ini dua tampilan dari satu formulir. */}
      <div
        role="tablist"
        aria-label="Pilih masuk atau daftar"
        className="mb-6 flex rounded-xl bg-sand-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-lg py-2.5 text-sm font-extrabold transition ${
            mode === "signin"
              ? "bg-white text-brand-950 shadow-[0_1px_3px_rgb(12_38_33/0.1)]"
              : "text-sand-600 hover:text-brand-900"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-lg py-2.5 text-sm font-extrabold transition ${
            mode === "signup"
              ? "bg-white text-brand-950 shadow-[0_1px_3px_rgb(12_38_33/0.1)]"
              : "text-sand-600 hover:text-brand-900"
          }`}
        >
          Daftar Akun
        </button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm font-semibold text-danger-800"
        >
          {errorMessage}
        </div>
      ) : null}

      {activeState.message ? (
        <div
          role="status"
          className="mb-5 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-semibold text-success-800"
        >
          {activeState.message}
        </div>
      ) : null}

      <form
        action={mode === "signin" ? signInFormAction : signUpFormAction}
        className="space-y-5"
      >
        <input type="hidden" name="next" value={nextPath} />

        {mode === "signup" ? (
          <>
            <div>
              <label htmlFor="display_name" className={LABEL_CLASS}>
                Nama Petualang
              </label>
              <input
                id="display_name"
                name="display_name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                placeholder="Contoh: Budi Santoso"
                className={FIELD_CLASS}
              />
            </div>

            {/* Tahun lahir diminta karena ia menentukan apakah akun ini boleh
                dibuat tanpa persetujuan wali. Menjelaskan alasannya di sini
                lebih baik daripada meminta data tanpa memberi tahu gunanya. */}
            <div>
              <label htmlFor="birth_year" className={LABEL_CLASS}>
                Tahun Lahir
              </label>
              <input
                id="birth_year"
                name="birth_year"
                type="number"
                required
                inputMode="numeric"
                min={1900}
                max={new Date().getFullYear()}
                placeholder="Contoh: 2012"
                aria-describedby="birth_year_hint"
                className={FIELD_CLASS}
              />
              <p
                id="birth_year_hint"
                className="mt-2 text-xs font-medium leading-5 text-sand-600"
              >
                Hanya tahunnya saja, bukan tanggal lengkap. Dipakai untuk
                menentukan apakah kamu perlu izin orang tua.
              </p>
            </div>
          </>
        ) : null}

        <div>
          <label htmlFor="email" className={LABEL_CLASS}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@sekolah.sch.id"
            className={FIELD_CLASS}
          />
        </div>

        <div>
          <label htmlFor="password" className={LABEL_CLASS}>
            Kata Sandi
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : 1}
            autoComplete={
              mode === "signin" ? "current-password" : "new-password"
            }
            placeholder={
              mode === "signin" ? "Masukkan kata sandi" : "Minimal 8 karakter"
            }
            className={FIELD_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-brand-900 px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-sand-300 disabled:text-sand-500 disabled:shadow-none"
        >
          {isPending
            ? "Memproses…"
            : mode === "signin"
              ? "Masuk ke Akademi"
              : "Buat Akun Petualang"}
        </button>
      </form>
    </div>
  );
}
