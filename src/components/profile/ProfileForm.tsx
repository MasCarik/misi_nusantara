"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  saveUploadedAvatarAction,
  updateProfileAction,
  type ProfileActionState,
} from "@/app/profile/actions";
import { LEARNING_GOALS, type LearningGoal } from "@/lib/profile/preferences";
import type { SubjectId } from "@/lib/curriculum/framework";
import { createClient as createBrowserClient } from "@/lib/supabase/client";

const INITIAL_STATE: ProfileActionState = { error: null, message: null };
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function ProfileForm({
  profileId,
  displayName,
  email,
  avatarUrl,
  avatarDisplayUrl,
  preferredGrade,
  favoriteSubject,
  learningGoal,
  subjectOptions,
  birthYear,
}: {
  profileId: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  avatarDisplayUrl: string | null;
  preferredGrade: number | null;
  favoriteSubject: SubjectId | null;
  learningGoal: LearningGoal;
  subjectOptions: readonly { id: SubjectId; name: string }[];
  birthYear: number | null;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );
  const [avatarValue, setAvatarValue] = useState(avatarUrl ?? "");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const previewObjectUrl = useRef<string | null>(null);
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase("id-ID"))
    .join("");
  let safeAvatarUrl: string | null = null;
  if (avatarDisplayUrl) {
    try {
      const parsedUrl = new URL(avatarDisplayUrl);
      if (
        (parsedUrl.protocol === "https:" ||
          (parsedUrl.protocol === "http:" &&
            ["localhost", "127.0.0.1"].includes(parsedUrl.hostname))) &&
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
  const visibleAvatar = avatarPreview ?? safeAvatarUrl;

  useEffect(
    () => () => {
      if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current);
    },
    []
  );

  function chooseAvatar(file: File | null) {
    setAvatarError(null);
    setAvatarMessage(null);
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
    setAvatarPreview(null);
    if (!file) {
      setSelectedAvatar(null);
      setAvatarPreview(null);
      return;
    }
    if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
      setSelectedAvatar(null);
      setAvatarError("Pilih foto JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setSelectedAvatar(null);
      setAvatarError("Ukuran foto maksimal 5 MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    previewObjectUrl.current = objectUrl;
    setSelectedAvatar(file);
    setAvatarPreview(objectUrl);
  }

  async function uploadAvatar() {
    if (!selectedAvatar || uploadingAvatar || pending) return;
    setUploadingAvatar(true);
    setAvatarError(null);
    setAvatarMessage(null);

    try {
      const supabase = createBrowserClient();
      const objectPath = `${profileId}/avatar`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(objectPath, selectedAvatar, {
          cacheControl: "0",
          contentType: selectedAvatar.type,
          upsert: true,
        });

      if (uploadError) {
        setAvatarError(
          uploadError.message.toLowerCase().includes("bucket")
            ? "Penyimpanan foto belum disiapkan. Coba lagi nanti."
            : "Foto belum berhasil diunggah. Periksa koneksi lalu coba lagi."
        );
        return;
      }

      const saved = await saveUploadedAvatarAction(objectPath);
      if (saved.error || !saved.avatarUrl) {
        setAvatarError(saved.error ?? "Foto belum berhasil dipasang ke profil.");
        return;
      }

      setAvatarValue(saved.storedAvatarUrl ?? "");
      setAvatarPreview(saved.avatarUrl);
      setSelectedAvatar(null);
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
        previewObjectUrl.current = null;
      }
      setAvatarMessage("Foto profil berhasil diperbarui.");
    } catch {
      setAvatarError("Foto belum berhasil diunggah. Periksa koneksi lalu coba lagi.");
    } finally {
      setUploadingAvatar(false);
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
            {visibleAvatar ? (
              <Image
                src={visibleAvatar}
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
              htmlFor="birth_year"
              className="mb-2 block text-xs font-extrabold text-brand-900"
            >
              Tahun lahir{" "}
              <span className="font-medium text-sand-500">(boleh dikosongkan)</span>
            </label>
            <input
              id="birth_year"
              name="birth_year"
              type="number"
              inputMode="numeric"
              min={1900}
              max={new Date().getFullYear()}
              defaultValue={birthYear ?? ""}
              placeholder="Contoh: 2012"
              aria-describedby="birth_year_help"
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition placeholder:text-sand-500 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            />
            {/* Hak koreksi: anak yang salah mengetik tahunnya saat mendaftar
                dapat memperbaikinya di sini, tanpa perlu menghubungi siapa pun. */}
            <p id="birth_year_help" className="mt-1.5 text-[11px] leading-5 text-sand-500">
              Hanya tahunnya. Dipakai untuk menentukan apakah kamu perlu izin
              orang tua. Kosongkan bila tidak yakin.
            </p>
          </div>

          <div>
            <label
              htmlFor="avatar_file"
              className="mb-2 block text-xs font-extrabold text-brand-900"
            >
              Unggah foto profil
            </label>
            <input
              id="avatar_file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => chooseAvatar(event.currentTarget.files?.[0] ?? null)}
              className="block w-full cursor-pointer rounded-xl border border-brand-900/15 bg-sand-50 px-3 py-2.5 text-xs font-semibold text-brand-950 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-900 file:px-3 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-brand-800 dark:focus:bg-[#102f25]"
            />
            <p className="mt-1.5 text-[11px] leading-5 text-sand-500">
              JPG, PNG, atau WebP · maksimal 5 MB. Foto langsung tampil setelah berhasil diunggah.
            </p>
            {selectedAvatar ? (
              <button
                type="button"
                onClick={uploadAvatar}
                disabled={uploadingAvatar || pending}
                className="btn-tactile-emerald mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-900 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60"
              >
                {uploadingAvatar ? "Mengunggah foto…" : "Gunakan foto ini"}
              </button>
            ) : null}
            {avatarError ? (
              <p role="alert" className="mt-2 text-xs font-semibold text-warn-700">{avatarError}</p>
            ) : null}
            {avatarMessage ? (
              <p role="status" className="mt-2 text-xs font-semibold text-success-700">{avatarMessage}</p>
            ) : null}
            <label
              htmlFor="avatar_url"
              className="mb-2 mt-5 block text-xs font-bold text-brand-900"
            >
              Atau gunakan tautan foto HTTPS
            </label>
            <input
              id="avatar_url"
              name="avatar_url"
              type="url"
              maxLength={500}
              value={avatarValue}
              onChange={(event) => {
                setAvatarValue(event.currentTarget.value);
                setAvatarPreview(null);
              }}
              placeholder="https://contoh.com/foto.jpg"
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-medium text-brand-950 outline-none transition placeholder:text-sand-500 focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            />
          </div>
        </div>
      </section>

      <section className="surface-card p-6 md:p-8" aria-labelledby="preferensi-belajar">
        <p className="eyebrow text-brand-700">Peta belajarmu</p>
        <h2 id="preferensi-belajar" className="mt-1 text-xl font-extrabold text-brand-950">
          Preferensi petualangan
        </h2>
        <p className="mt-2 text-sm leading-6 text-sand-600">
          Kelas aktif menentukan materi dan latihan yang ditampilkan. Ganti kelas melalui kapsul kelas di navigasi atau pilihan jenjang di bagian ini.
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
              defaultValue={preferredGrade ?? ""}
              className="w-full rounded-xl border border-brand-900/15 bg-sand-50 px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition focus:border-brand-600 focus:bg-white focus:ring-4 focus:ring-brand-600/10 dark:focus:bg-[#102f25]"
            >
              <option value="" disabled>Pilih kelas</option>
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
