import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { cookies } from "next/headers";
import { GameClient } from "@/components/game/GameClient";
import { ActiveGradeBadge } from "@/components/game/ActiveGradeBadge";
import {
  ArchipelagoMapBackdrop,
  LevelShieldIcon,
} from "@/components/ui/GameOrnaments";
import { getAuthUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  isKnownSubjectId,
  JENJANG_MAKSIMUM,
  JENJANG_MINIMUM,
  normalizeGrade,
} from "@/lib/curriculum/framework";
import { getPlayableSubjects } from "@/lib/game/subject-options.server";
import { getExpeditionStop } from "@/lib/expedition/itinerary";
import { readProfilePreferences } from "@/lib/profile/preferences";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Bermain",
};

/** Jenjang contoh untuk tamu. Kelas 7 dipilih karena berada di tengah 4–9. */
const JENJANG_CONTOH = 7;

/**
 * Halaman bermain.
 *
 * Terbuka untuk tamu agar alur permainan dapat dicoba sebelum sistem
 * onboarding selesai. Jenjang kelas diambil dari keanggotaan kelas yang nyata
 * bila pengguna sudah masuk; tamu memakai kelas 7 sebagai contoh.
 *
 * ============================================================
 * MENGAPA JENJANG DAN MAPEL DIBACA DI SINI
 * ============================================================
 *
 * Keduanya datang lewat alamat halaman — misalnya `/play?kelas=8&mapel=ipa` —
 * karena itulah cara pemain berpindah dari dasbor ke latihan yang dituju.
 * Nilainya dinormalkan di sini SEBELUM dipakai, sehingga alamat yang aneh
 * tidak pernah sampai ke pemilihan soal.
 *
 * Daftar mata pelajaran disusun di server dan dikirim ke klien. Klien tidak
 * boleh menyusunnya sendiri, karena penyusunannya membaca bank soal beserta
 * kuncinya.
 */
export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getAuthUser();
  const params = await searchParams;
  const requestedExpeditionStop = params.ekspedisi;
  const expeditionStop =
    typeof requestedExpeditionStop === "string"
      ? getExpeditionStop(requestedExpeditionStop)
      : undefined;
  if (requestedExpeditionStop !== undefined && !expeditionStop) notFound();

  const cookieStore = await cookies();

  let grade = JENJANG_CONTOH;
  let gradeSource: "kelas" | "contoh" = "contoh";
  const profilePreferences = readProfilePreferences(user?.user_metadata);

  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("class_memberships")
      .select("class_id, classes(grade_level)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    const classRow = data as
      | { classes?: { grade_level?: number } | null }
      | null
      | undefined;
    const memberGrade = classRow?.classes?.grade_level;

    if (typeof memberGrade === "number") {
      grade = normalizeGrade(memberGrade, JENJANG_CONTOH);
      gradeSource = "kelas";
    }
  }

  if (profilePreferences.preferredGrade !== null) {
    grade = profilePreferences.preferredGrade;
  }

  // Jenjang dari alamat halaman menang atas jenjang kelas, karena pemain
  // memang memilihnya sendiri. Nilai yang tidak sah kembali ke jenjang kelas.
  const savedGrade = normalizeGrade(
    cookieStore.get("misi-nusantara-grade")?.value,
    grade
  );
  grade = normalizeGrade(params.kelas, savedGrade);

  const subjectsByGrade = Object.fromEntries(
    Array.from(
      { length: JENJANG_MAKSIMUM - JENJANG_MINIMUM + 1 },
      (_, index) => JENJANG_MINIMUM + index
    ).map((option) => [option, getPlayableSubjects(option)])
  );
  const subjects = subjectsByGrade[grade] ?? [];

  // Mapel dari alamat halaman hanya dipakai bila memang dapat dimainkan pada
  // jenjang ini. Bila tidak, pemain memilih sendiri di halaman bermain.
  const mapelDiminta =
    typeof params.mapel === "string" && isKnownSubjectId(params.mapel)
      ? params.mapel
      : undefined;
  const mapelAwal =
    mapelDiminta ?? profilePreferences.favoriteSubject ?? undefined;
  const initialSubjectId = subjects.some((s) => s.id === mapelAwal)
    ? mapelAwal
    : undefined;

  return (
    <main className="min-h-screen">
      {/* Varian fokus: navigasi disembunyikan agar bermain tanpa gangguan. */}
      <AppHeader variant="focus" />

      <div className="mx-auto max-w-4xl px-5 py-7 md:py-10">
        <section className="bg-atlas-glow relative mb-6 overflow-hidden rounded-3xl border border-[#d9ad55]/20 bg-gradient-to-br from-[#0d2c23] via-[#164334] to-[#25513d] p-6 text-white shadow-xl shadow-emerald-950/15">
          <ArchipelagoMapBackdrop />
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-amber-100/10 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-amber-100">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                <ActiveGradeBadge
                  initialGrade={grade}
                  contextLabel={expeditionStop ? "EKSPEDISI AKTIF" : undefined}
                />
              </div>
              <h1 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight md:text-3xl">
                {expeditionStop
                  ? `Pos ${expeditionStop.order} · ${expeditionStop.name}`
                  : "Rancang Perjalananmu"}
              </h1>
              <p className="mt-1 text-xs text-[#e7eee5] md:text-sm">
                {expeditionStop
                  ? `${expeditionStop.chapterName} · ${expeditionStop.province}. Selesaikan Misi Kilat untuk membuka pos berikutnya.`
                  : "Pilih jenjang, mata pelajaran, dan jalur tantangan yang ingin kamu tempuh. Semua kelas 4–9 tersedia."}
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/8 px-4 py-2.5">
              <span className="text-amber-300">
                <LevelShieldIcon />
              </span>
              <div className="text-xs">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-100/75">
                  Status
                </p>
                <p className="font-extrabold text-white">
                  {gradeSource === "kelas" ? "Siswa Terdaftar" : "Akses Terbuka"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <GameClient
          initialGrade={grade}
          subjectsByGrade={subjectsByGrade}
          initialSubjectId={initialSubjectId}
          expeditionStop={expeditionStop}
        />
      </div>
    </main>
  );
}
