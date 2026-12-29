import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { collectUserData } from "@/lib/privacy/data-export.server";

/**
 * HAK AKSES — MENGUNDUH SELURUH DATA PRIBADI.
 *
 * Anak (atau orang tuanya) dapat mengunduh seluruh data yang platform simpan
 * tentang dirinya, dalam bentuk JSON yang dapat dibaca siapa pun.
 *
 * MENGAPA JSON, BUKAN CSV ATAU PDF:
 * JSON mempertahankan struktur — bahwa sebuah jawaban termasuk dalam sesi
 * tertentu, misalnya. CSV akan meratakan hubungan itu menjadi baris-baris yang
 * kehilangan maknanya. PDF akan sulit dibaca mesin. Untuk keperluan
 * pembuktian, JSON adalah bentuk yang paling jujur.
 *
 * MENGAPA ROUTE, BUKAN SERVER ACTION:
 * Server action mengembalikan nilai ke React, bukan mengunduh berkas. Unduhan
 * memerlukan header HTTP `Content-Disposition`, yang hanya dapat dikirim route
 * handler.
 *
 * KEAMANAN: route ini tidak menerima parameter apa pun. Ia mengekspor data
 * milik sesi yang sedang aktif — tidak ada cara meminta data pengguna lain,
 * karena tidak ada input yang dapat disalahgunakan. RLS di database adalah
 * lapis kedua yang memastikan hal yang sama.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Tidak ada sesi: tidak ada yang dapat diekspor. 401, bukan 200 dengan data
  // kosong — data kosong akan tampak seperti "kamu tidak punya data", yang
  // menyesatkan.
  if (!user) {
    return NextResponse.json(
      { error: "Masuk terlebih dahulu untuk mengunduh datamu." },
      { status: 401 }
    );
  }

  const { data, errors } = await collectUserData(user.id);

  const payload = {
    ...data,
    // Kegagalan sebagian dilaporkan DI DALAM berkas, bukan disembunyikan.
    // Pengguna berhak tahu bila ekspornya tidak lengkap, dan diam-diam
    // menghilangkan bagian yang gagal akan membuat ekspor ini menyesatkan.
    incomplete: errors.length > 0,
    errors,
  };

  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="misi-nusantara-data-${stamp}.json"`,
      // Data pribadi tidak boleh disimpan di cache perantara.
      "Cache-Control": "no-store, private",
    },
  });
}
