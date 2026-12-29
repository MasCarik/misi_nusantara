"use client";

import { useActionState } from "react";
import { joinClassAction, type JoinClassState } from "@/app/dashboard/actions";

const INITIAL_STATE: JoinClassState = { error: null, message: null };

/**
 * Formulir bergabung ke kelas dengan kode dari guru.
 *
 * Kode dinormalkan ke huruf besar saat diketik karena itulah bentuk yang
 * disimpan di basis data (`classes_code_valid` mewajibkan huruf besar).
 * Menampilkannya langsung dalam huruf besar menghilangkan satu sumber
 * kesalahan yang tidak perlu: anak mengetik "budi-7a" dan tetap berhasil.
 */
export function JoinClassForm() {
  const [state, formAction, pending] = useActionState(
    joinClassAction,
    INITIAL_STATE
  );

  return (
    <div className="surface-card mt-4 p-6">
      <p className="font-extrabold text-brand-950">
        Belum terhubung ke sekolah mana pun
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-sand-600">
        Akunmu sudah aktif dan kamu tetap bisa berlatih. Kalau gurumu memberi
        kode kelas, masukkan di bawah ini untuk bergabung.
      </p>

      {state.error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-warn-200 bg-warn-50 px-4 py-3 text-sm font-semibold text-warn-800"
        >
          {state.error}
        </p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-semibold text-success-800"
        >
          {state.message}
        </p>
      ) : null}

      <form action={formAction} className="mt-5">
        <label
          htmlFor="class_code"
          className="mb-2 block text-2xs font-extrabold uppercase tracking-wider text-sand-600"
        >
          Kode Kelas
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="class_code"
            name="class_code"
            type="text"
            required
            minLength={4}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Contoh: BUDI-7A"
            aria-describedby="class_code_hint"
            onChange={(event) => {
              // Ubah ke huruf besar sambil mempertahankan posisi kursor.
              const input = event.currentTarget;
              const upper = input.value.toUpperCase();
              if (input.value !== upper) {
                const start = input.selectionStart;
                input.value = upper;
                if (start !== null) {
                  input.setSelectionRange(start, start);
                }
              }
            }}
            className="w-full rounded-xl border border-brand-900/12 bg-sand-50 px-4 py-3.5 text-sm font-extrabold uppercase tracking-wider text-brand-950 outline-none transition placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-sand-600 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 sm:max-w-xs"
          />
          <button
            type="submit"
            disabled={pending}
            className="shrink-0 rounded-xl bg-brand-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_4px_14px_rgb(12_38_33/0.22)] transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-sand-300 disabled:text-sand-500 disabled:shadow-none"
          >
            {pending ? "Menghubungkan…" : "Gabung Kelas"}
          </button>
        </div>
        <p id="class_code_hint" className="mt-2 text-[11px] font-medium text-sand-500">
          Kode terdiri dari huruf, angka, dan tanda hubung. Minta kepada gurumu
          bila belum punya.
        </p>
      </form>
    </div>
  );
}
