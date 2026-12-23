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
    <div className="w-full max-w-md rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-sm md:p-8">
      <div className="mb-6 flex rounded-xl bg-slate-100 p-1 text-sm font-bold">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-lg py-2 transition ${
            mode === "signin"
              ? "bg-white text-emerald-950 shadow-sm"
              : "text-slate-500 hover:text-emerald-900"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-lg py-2 transition ${
            mode === "signup"
              ? "bg-white text-emerald-950 shadow-sm"
              : "text-slate-500 hover:text-emerald-900"
          }`}
        >
          Daftar Akun
        </button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {errorMessage}
        </div>
      ) : null}

      {activeState.message ? (
        <div
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {activeState.message}
        </div>
      ) : null}

      <form
        action={mode === "signin" ? signInFormAction : signUpFormAction}
        className="space-y-4"
      >
        <input type="hidden" name="next" value={nextPath} />

        {mode === "signup" ? (
          <div>
            <label
              htmlFor="display_name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-600 focus:bg-white"
            />
          </div>
        ) : null}

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nama@sekolah.sch.id"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
          >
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 w-full rounded-xl bg-emerald-900 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? "Memproses..."
            : mode === "signin"
              ? "Masuk ke Akademi"
              : "Buat Akun Petualang"}
        </button>
      </form>
    </div>
  );
}
