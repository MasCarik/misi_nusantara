import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { IconCheck } from "@/components/brand/Icons";
import { createClient } from "@/lib/supabase/server";
import { PACKAGE_PRICING, formatRupiah } from "@/lib/billing/pricing";

const SALES_WHATSAPP = "6285291440402";

export const metadata: Metadata = {
  title: "Paket dan Harga",
  description:
    "Coba Misi Nusantara gratis atau pilih paket keluarga dan sekolah dengan tarif yang berlaku.",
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
    price: formatRupiah(PACKAGE_PRICING.familyPlus.monthlyIdr),
    period: `/ bulan · atau ${formatRupiah(PACKAGE_PRICING.familyPlus.yearlyIdr)} / tahun`,
    summary: "Satu akun orang tua/wali untuk progres keluarga bersama.",
    items: [
      "Dibeli dan dikelola oleh akun orang tua/wali dewasa",
      "Progres akun tersimpan dan dapat diteruskan setelah masuk",
      "Lencana Keluarga Plus tampil di Dasbor setelah pembayaran diverifikasi",
      "Satu progres bersama untuk perangkat keluarga",
    ],
    state: "Tersedia · aktivasi setelah verifikasi",
    featured: true,
  },
  {
    code: "school_perintis",
    name: "Sekolah Perintis",
    price: formatRupiah(PACKAGE_PRICING.schoolPerintis.yearlyPerStudentIdr),
    period: `/ siswa / tahun · minimum ${PACKAGE_PRICING.schoolPerintis.minimumSeats} siswa`,
    summary: "Lisensi tahunan untuk organisasi sekolah yang sudah terhubung.",
    items: [
      `Mulai ${formatRupiah(PACKAGE_PRICING.schoolPerintis.yearlyPerStudentIdr * PACKAGE_PRICING.schoolPerintis.minimumSeats)} per tahun`,
      "Kapasitas siswa sesuai jumlah kursi yang dibeli",
      "Siswa bergabung melalui kode kelas sekolah",
      "Lencana lisensi aktif tampil di Dasbor sekolah",
    ],
    state: "Tersedia · aktivasi setelah verifikasi",
    featured: false,
  },
];

export default async function PackagesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: isBillingAdmin } = user
    ? await supabase.rpc("is_package_billing_admin")
    : { data: false };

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
            Misi dasar tetap gratis. Tarif keluarga dan sekolah di bawah ini
            berlaku untuk pesanan baru. Transfer BRI diverifikasi sebelum
            akses paket aktif.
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
          Harga yang tercantum adalah tarif berlaku untuk pesanan baru. Total
          tagihan ditetapkan saat pesanan dibuat dan ditampilkan pada halaman
          instruksi pembayaran. Keluarga Plus memakai satu akun orang tua/wali
          dengan progres bersama, bukan profil anak terpisah. Paket Sekolah
          Perintis memerlukan organisasi sekolah yang sudah terhubung. Pesanan
          berbayar dibuat oleh orang dewasa dan aktif setelah transfer BRI
          diverifikasi. Jelajah Gratis tetap tanpa biaya.
        </p>
        <nav aria-label="Tautan paket" className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-bold">
          <Link href="/paket/pesanan" className="text-emerald-800 underline underline-offset-4 dark:text-accent-200">
            Riwayat pesanan saya
          </Link>
          {isBillingAdmin ? (
            <Link href="/admin/paket" className="text-emerald-800 underline underline-offset-4 dark:text-accent-200">
              Verifikasi pembayaran
            </Link>
          ) : null}
          <a className="text-emerald-800 underline underline-offset-4 dark:text-accent-200" href={`https://wa.me/${SALES_WHATSAPP}`} target="_blank" rel="noopener noreferrer">
            Tanya melalui WhatsApp
          </a>
        </nav>
      </div>
    </main>
  );
}
