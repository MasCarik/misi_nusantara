"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/app/profile/actions";
import { LEARNING_GOALS, type LearningGoal } from "@/lib/profile/preferences";
import type { SubjectId } from "@/lib/curriculum/framework";

const INITIAL_STATE: ProfileActionState = { error: null, message: null };

export function ProfileForm({
  displayName,
  email,
  avatarUrl,
  preferredGrade,
  favoriteSubject,
  learningGoal,
  subjectOptions,
}: {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  preferredGrade: number;
  favoriteSubject: SubjectId | null;
  learningGoal: LearningGoal;
  subjectOptions: readonly { id: SubjectId; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("id-ID"))
    .join("");
  let safeAvatarUrl: string | null = null;
  if (avatarUrl) {
    try {
      const parsedUrl = new URL(avatarUrl);
      if (
        parsedUrl.protocol === "https:" &&
        parsedUrl.hostname &&
        !parsedUrl.username &&
        !parsedUrl.password
      ) {
        safeAvatarUrl = parsedUrl.toString();
      }
    } catch {
      safeAvatarUrl = null;
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error ? (
        <p
          role="alert"
          className="rounded-2xl border border-warn-200 bg-warn-50 px-4 py-3 text-sm font-semibold text-warn-800"
        >
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p
          role="status"
          className="rounded-2xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-semibold text-success-800"
        >
          {state.message}
        </p>
      ) : null}

      <section className="surface-card p-6 md:p-8" aria-labelledby="identitas">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[1.6rem] border border-accent-300/60 bg-gradient-to-br from-brand-700 to-brand-950 text-2xl font-extrabold text-accent-200 shadow-sm">
            {safeAvatarUrl ? (
              <Image
                src={safeAvatarUrl}
                alt={`Foto profil ${displayName}`}
                width={80}
                height={80}
                unoptimized
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              initials || "MN"
            )}
          </div>
          <div>
            <p className="eyebrow text-brand-700">Identitas petualang</p>
            <h2 id="identitas" className="mt-1 text-xl font-extrabold text-brand-950">
              Kenali akunmu
            </h2>
            <p className="mt-1 text-sm leading-6 text-sand-600">
              Nama ini tampil di dasbor dan perjalanan belajarmu.
            </p>
          </div>
        </div>

        <div className="mt-7 grid gap-5">
          <div>
            <label
              htmlFor="display_name"
              className="mb-2 block text-xs font-extrabold text-brand-900"
            >
              Nama tampilan
            </label>
            <input
              id="display_name"
              name="display_name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              defaultValue={displayName}
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition placeholder:text-sand-500 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            />
            <p className="mt-1.5 text-[11px] text-sand-500">
              2–100 karakter.
            </p>
          </div>

          <div>
            <label
              htmlFor="avatar_url"
              className="mb-2 block text-xs font-extrabold text-brand-900"
            >
              Tautan foto profil <span className="font-medium text-sand-500">(opsional)</span>
            </label>
            <input
              id="avatar_url"
              name="avatar_url"
              type="url"
              maxLength={500}
              defaultValue={avatarUrl ?? ""}
              placeholder="https://contoh.com/foto.jpg"
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-medium text-brand-950 outline-none transition placeholder:text-sand-500 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            />
            <p className="mt-1.5 text-[11px] leading-5 text-sand-500">
              Gunakan tautan gambar HTTPS. Kosongkan untuk memakai inisial nama.
            </p>
          </div>
        </div>
      </section>

      <section className="surface-card p-6 md:p-8" aria-labelledby="preferensi-belajar">
        <p className="eyebrow text-brand-700">Peta belajarmu</p>
        <h2 id="preferensi-belajar" className="mt-1 text-xl font-extrabold text-brand-950">
          Preferensi petualangan
        </h2>
        <p className="mt-2 text-sm leading-6 text-sand-600">
          Pilihan ini mengatur titik awal saat bermain. Kamu tetap bebas menggantinya di halaman misi.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="preferred_grade" className="mb-2 block text-xs font-extrabold text-brand-900">
              Jenjang pilihan
            </label>
            <select
              id="preferred_grade"
              name="preferred_grade"
              required
              defaultValue={preferredGrade}
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            >
              {[4, 5, 6, 7, 8, 9].map((grade) => (
                <option key={grade} value={grade}>Kelas {grade}</option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] leading-5 text-sand-500">
              Materi dan pilihan mapel mengikuti jenjang yang kamu pilih.
            </p>
          </div>

          <div>
            <label htmlFor="favorite_subject" className="mb-2 block text-xs font-extrabold text-brand-900">
              Mapel favorit <span className="font-medium text-sand-500">(opsional)</span>
            </label>
            <select
              id="favorite_subject"
              name="favorite_subject"
              defaultValue={favoriteSubject ?? ""}
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            >
              <option value="">Aku suka menjelajahi semuanya</option>
              {subjectOptions.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] leading-5 text-sand-500">
              Mapel ini akan dipilih otomatis jika tersedia di kelasmu.
            </p>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="learning_goal" className="mb-2 block text-xs font-extrabold text-brand-900">
              Tujuan petualanganmu
            </label>
            <select
              id="learning_goal"
              name="learning_goal"
              required
              defaultValue={learningGoal}
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            >
              {LEARNING_GOALS.map((goal) => (
                <option key={goal.id} value={goal.id}>{goal.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="surface-card p-6 md:p-8" aria-labelledby="keamanan-akun">
        <p className="eyebrow text-sand-500">Akun</p>
        <h2 id="keamanan-akun" className="mt-1 text-lg font-extrabold text-brand-950">
          Informasi masuk
        </h2>
        <div className="mt-4">
          <label htmlFor="account_email" className="mb-2 block text-xs font-extrabold text-brand-900">
            Email
          </label>
          <input
            id="account_email"
            type="email"
            value={email}
            readOnly
            className="w-full cursor-not-allowed rounded-xl border border-brand-900/10 bg-sand-100 px-4 py-3 text-sm font-medium text-sand-600 outline-none dark:bg-[#16372e]"
          />
          <p className="mt-1.5 text-[11px] leading-5 text-sand-500">
            Email akun hanya bisa diubah melalui proses verifikasi tersendiri.
          </p>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-brand-900/15 px-5 py-3 text-sm font-bold text-brand-900 transition hover:bg-brand-50 dark:border-emerald-100/15 dark:text-emerald-100 dark:hover:bg-emerald-900/30"
        >
          Kembali ke dasbor
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="btn-tactile-emerald inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-900 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Menyimpan…" : "Simpan profil"}
        </button>
      </div>
    </form>
  );
}
