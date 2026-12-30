import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { IconCheck } from "@/components/brand/Icons";

const SALES_WHATSAPP = "6285291440402";

export const metadata: Metadata = {
  title: "Paket dan Harga",
  description:
    "Coba Misi Nusantara gratis. Lihat harga perintis yang direncanakan untuk keluarga dan sekolah.",
};

const plans = [
  {
    code: "free",
    name: "Jelajah Gratis",
    price: "Rp0",
    period: "selamanya",
    summary: "Langsung mulai bermain tanpa membuat akun.",
    items: [
      "Akses semua jalur permainan yang tersedia",
      "Cocok untuk mencoba sendiri atau bersama keluarga",
      "Progres tamu tersimpan di perangkat yang digunakan",
    ],
    state: "Tersedia sekarang",
    featured: false,
  },
  {
    code: "family_plus",
    name: "Keluarga Plus",
    price: "Rp29.000",
    period: "/ bulan · atau Rp249.000 / tahun",
    summary: "Satu akun orang tua/wali untuk progres keluarga bersama.",
    items: [
      "Dibeli dan dikelola oleh akun orang tua/wali dewasa",
      "Progres akun tersimpan dan dapat diteruskan setelah masuk",
      "Lencana Keluarga Plus tampil di Dasbor setelah pembayaran diverifikasi",
      "Satu progres bersama untuk perangkat keluarga",
    ],
    state: "Pesanan manual via BRI",
    featured: true,
  },
  {
    code: "school_perintis",
    name: "Sekolah Perintis",
    price: "Rp39.000",
    period: "/ siswa / tahun · minimum 50 siswa",
    summary: "Lisensi tahunan untuk organisasi sekolah yang sudah terhubung.",
    items: [
      "Estimasi minimum Rp1.950.000 per tahun",
      "Kapasitas siswa sesuai jumlah kursi yang dibeli",
      "Siswa bergabung melalui kode kelas sekolah",
      "Lencana lisensi aktif tampil di Dasbor sekolah",
    ],
    state: "Pesanan manual via BRI",
    featured: false,
  },
];

export default function PackagesPage() {
  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
        <section className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-emerald-700 dark:text-accent-200">
            PILIH JALUR PETUALANGAN
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-brand-950 dark:text-white md:text-5xl">
            Harga yang ringan untuk mulai belajar.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
            Misi dasar tetap gratis. Paket keluarga dan sekolah bisa dipesan
            oleh orang dewasa; transfer BRI dicocokkan manual sebelum akses
            paket aktif.
          </p>
        </section>

        <section
          aria-label="Paket dan harga Misi Nusantara"
          className="mx-auto mt-10 grid max-w-6xl gap-5 lg:grid-cols-3"
        >
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-3xl border p-6 shadow-sm md:p-7 ${
                plan.featured
                  ? "border-emerald-400 bg-gradient-to-br from-emerald-950 via-brand-900 to-cyan-950 text-white shadow-xl shadow-emerald-950/15"
                  : "surface-card border-emerald-950/10 dark:border-white/10"
              }`}
            >
              <p
                className={`text-xs font-extrabold uppercase tracking-[0.16em] ${
                  plan.featured
                    ? "text-lime-200"
                    : "text-emerald-700 dark:text-accent-200"
                }`}
              >
                {plan.state}
              </p>
              <h2
                className={`font-display mt-3 text-2xl font-extrabold ${
                  plan.featured
                    ? "text-white"
                    : "text-brand-950 dark:text-white"
                }`}
              >
                {plan.name}
              </h2>
              <p
                className={`mt-2 min-h-12 text-sm leading-6 ${
                  plan.featured
                    ? "text-white/75"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {plan.summary}
              </p>
              <p
                className={`font-display mt-6 text-3xl font-black ${
                  plan.featured
                    ? "text-lime-200"
                    : "text-brand-950 dark:text-white"
                }`}
              >
                {plan.price}
              </p>
              <p
                className={`mt-1 min-h-6 text-xs font-semibold ${
                  plan.featured
                    ? "text-white/65"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {plan.period}
              </p>
              <ul
                className={`mt-6 flex-1 space-y-3 border-t pt-5 text-sm leading-6 ${
                  plan.featured
                    ? "border-white/15 text-white/85"
                    : "border-emerald-950/10 text-slate-700 dark:border-white/10 dark:text-slate-200"
                }`}
              >
                {plan.items.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 ${
                        plan.featured
                          ? "text-lime-200"
                          : "text-emerald-600 dark:text-accent-200"
                      }`}
                    >
                      <IconCheck size={16} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {plan.name === "Jelajah Gratis" ? (
                <Link
                  href="/play"
                  className="btn-tactile-gold mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#d8fa72] px-5 py-3 text-sm font-extrabold text-[#102b36] hover:bg-[#e9ff9c]"
                >
                  Main gratis sekarang
                </Link>
              ) : (
                <Link
                  href={`/paket/pesan?plan=${plan.code}`}
                  className={`mt-7 rounded-xl border px-4 py-3 text-center text-xs font-bold ${
                    plan.featured
                      ? "border-white/20 bg-white/8 text-white hover:bg-white/15"
                      : "border-emerald-950/10 bg-emerald-50/70 text-slate-700 hover:bg-emerald-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  Pesan paket
                </Link>
              )}
            </article>
          ))}
        </section>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-5 text-slate-500 dark:text-slate-400">
          Harga perintis merupakan rekomendasi awal dan bisa berubah setelah
          uji coba. Paket keluarga memakai satu akun orang tua/wali dan satu
          progres bersama, bukan profil anak yang terpisah. Paket sekolah
          memerlukan organisasi dan kelas yang sudah disiapkan. Pesanan
          hanya dibuat akun dewasa; akses aktif sesudah admin mencocokkan
          transfer. Tidak ada biaya tersembunyi untuk permainan gratis.
        </p>
        <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
          WhatsApp: <a className="font-semibold underline underline-offset-2" href={`https://wa.me/${SALES_WHATSAPP}`} target="_blank" rel="noopener noreferrer">+{SALES_WHATSAPP}</a>
        </p>
      </div>
    </main>
  );
}
