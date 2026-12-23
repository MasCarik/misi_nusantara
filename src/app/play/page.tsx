import type { Metadata } from "next";
import Link from "next/link";
import { GameClient } from "@/components/game/GameClient";
import { getAuthUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Bermain | Misi Nusantara",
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
    }
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-emerald-900/10 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-xl">
              🧭
            </div>
            <div>
              <p className="text-base font-black tracking-tight text-emerald-950">
                MISI NUSANTARA
              </p>
              <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700">
                AKADEMI PETUALANG
              </p>
            </div>
          </Link>

          {user ? (
            <Link
              href="/dashboard"
              className="rounded-xl border border-emerald-900/15 px-4 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50"
            >
              Dasbor
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-emerald-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
            >
              Masuk Petualang
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-8 md:py-10">
        <GameClient initialGrade={grade} />
      </div>
    </main>
  );
}
