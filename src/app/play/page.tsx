import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { GameClient } from "@/components/game/GameClient";
import { getAuthUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Bermain",
};

/**
 * Halaman bermain.
 *
 * Terbuka untuk tamu agar alur permainan dapat dicoba sebelum sistem
 * onboarding selesai. Jenjang kelas diambil dari keanggotaan kelas yang nyata
 * bila pengguna sudah masuk; tamu memakai kelas 7 sebagai contoh.
 */
export default async function PlayPage() {
  const user = await getAuthUser();
  let grade = 7;
  let gradeSource: "kelas" | "contoh" = "contoh";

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
      grade = memberGrade;
      gradeSource = "kelas";
    }
  }

  return (
    <main className="min-h-screen">
      {/* Varian fokus: navigasi disembunyikan agar bermain tanpa gangguan. */}
      <AppHeader variant="focus" />

      <div className="mx-auto max-w-4xl px-5 py-8 md:py-12">
        {gradeSource === "contoh" ? (
          <p className="mb-6 rounded-2xl border border-brand-900/8 bg-brand-50 px-4 py-3 text-xs font-semibold leading-6 text-brand-800">
            Kamu belum terhubung ke kelas, jadi materi ditampilkan untuk kelas{" "}
            {grade} sebagai contoh. Hubungi gurumu untuk mendapatkan kode kelas.
          </p>
        ) : null}

        <GameClient initialGrade={grade} />
      </div>
    </main>
  );
}
