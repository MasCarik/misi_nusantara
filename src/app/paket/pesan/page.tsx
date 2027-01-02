import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { createPackageOrderAction } from "@/app/paket/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { PACKAGE_PRICING, formatRupiah } from "@/lib/billing/pricing";

export const metadata: Metadata = { title: "Pesan Paket" };

const errors: Record<string, string> = {
  age: "Pembelian harus dilakukan oleh orang tua/wali atau admin sekolah dewasa. Periksa tahun lahir di profil akun.",
  "school-role": "Paket sekolah hanya dapat dipesan pemilik atau admin sekolah yang sudah terhubung.",
  seats: `Jumlah kursi harus ${PACKAGE_PRICING.schoolPerintis.minimumSeats} sampai ${PACKAGE_PRICING.schoolPerintis.maximumSeats}, dan tidak boleh di bawah jumlah siswa aktif saat ini.`,
  plan: "Paket yang dipilih tidak tersedia.",
  period: "Periode paket tidak valid.",
  unavailable: "Pesanan belum dapat dibuat. Pastikan migrasi paket sudah aktif atau hubungi kami melalui WhatsApp.",
};

export default async function PackageOrderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAuth("/paket/pesan");
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const selectedPlan = typeof params.plan === "string" ? params.plan : "";
  const supabase = await createClient();
  const { data: membershipData } = await supabase
    .from("organization_memberships")
    .select("organization_id, role, organizations(id, name)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .in("role", ["owner", "admin"]);

  const organizations = (membershipData ?? []) as Array<{
    organization_id: string;
    organizations: { id: string; name: string } | null;
  }>;

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <Link
          href="/paket"
          className="text-sm font-bold text-emerald-800 underline underline-offset-4 dark:text-accent-200"
        >
          ← Kembali ke paket
        </Link>
        <p className="eyebrow mt-8 text-emerald-700 dark:text-accent-200">
          PESANAN PAKET
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold text-brand-950 dark:text-white md:text-4xl">
          Pilih paket dan periode
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Pesanan dibuat atas akun dewasa. Setelah pesanan tercatat, halaman
          aman akan menunjukkan nomor tujuan transfer BRI dan kode pesanan.
          Akses baru aktif setelah pembayaran dicocokkan oleh admin.
        </p>

        {errors[errorCode] ? (
          <p
            role="alert"
            className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-300/20 dark:bg-rose-950/30 dark:text-rose-100"
          >
            {errors[errorCode]}
          </p>
        ) : null}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <section className="surface-card rounded-3xl border border-emerald-950/10 p-6 dark:border-white/10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-accent-200">
              Keluarga Plus
            </p>
            <p className="font-display mt-3 text-2xl font-black text-brand-950 dark:text-white">
              {formatRupiah(PACKAGE_PRICING.familyPlus.monthlyIdr)} / bulan
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              atau {formatRupiah(PACKAGE_PRICING.familyPlus.yearlyIdr)} / tahun
            </p>
            <form action={createPackageOrderAction} className="mt-6 space-y-3">
              <input type="hidden" name="package_code" value="family_plus" />
              <button
                type="submit"
                name="package_period"
                value="monthly"
                className="btn-tactile-gold min-h-12 w-full rounded-xl bg-[#d8fa72] px-4 py-3 text-sm font-extrabold text-[#102b36] hover:bg-[#e9ff9c]"
              >
                Pesan bulanan
              </button>
              <button
                type="submit"
                name="package_period"
                value="yearly"
                className="min-h-12 w-full rounded-xl border border-emerald-900/20 px-4 py-3 text-sm font-bold text-brand-950 hover:bg-emerald-50 dark:border-white/15 dark:text-white dark:hover:bg-white/5"
              >
                Pesan tahunan · hemat
              </button>
            </form>
          </section>

          <section className="surface-card rounded-3xl border border-emerald-950/10 p-6 dark:border-white/10">
            <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-accent-200">
              Sekolah Perintis
            </p>
            <p className="font-display mt-3 text-2xl font-black text-brand-950 dark:text-white">
              {formatRupiah(PACKAGE_PRICING.schoolPerintis.yearlyPerStudentIdr)} / siswa / tahun
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Minimal {PACKAGE_PRICING.schoolPerintis.minimumSeats} kursi · {formatRupiah(PACKAGE_PRICING.schoolPerintis.yearlyPerStudentIdr * PACKAGE_PRICING.schoolPerintis.minimumSeats)} / tahun
            </p>
            {organizations.length > 0 ? (
              <form action={createPackageOrderAction} className="mt-6 space-y-3">
                <input
                  type="hidden"
                  name="package_code"
                  value="school_perintis"
                />
                <input type="hidden" name="package_period" value="yearly" />
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Sekolah
                  <select
                    name="organization_id"
                    required
                    defaultValue={selectedPlan === "school_perintis" ? "" : undefined}
                    className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="" disabled>
                      Pilih sekolah
                    </option>
                    {organizations.map((membership) => {
                      const organization = membership.organizations;
                      if (!organization) return null;
                      return (
                        <option
                          key={organization.id}
                          value={organization.id}
                        >
                          {organization.name}
                        </option>
                      );
                    })}
                  </select>
                </label>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Jumlah siswa
                  <input
                    type="number"
                    name="seat_count"
                    min={PACKAGE_PRICING.schoolPerintis.minimumSeats}
                    max={PACKAGE_PRICING.schoolPerintis.maximumSeats}
                    defaultValue={PACKAGE_PRICING.schoolPerintis.minimumSeats}
                    required
                    className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                  />
                </label>
                <button
                  type="submit"
                  className="btn-tactile-gold min-h-12 w-full rounded-xl bg-[#d8fa72] px-4 py-3 text-sm font-extrabold text-[#102b36] hover:bg-[#e9ff9c]"
                >
                  Pesan lisensi sekolah
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-950 dark:border-amber-200/15 dark:bg-amber-400/10 dark:text-amber-100">
                Akun ini belum menjadi pemilik atau admin sekolah. Hubungi kami
                di WhatsApp untuk membahas aktivasi sekolah.
              </div>
            )}
          </section>
        </div>

        <p className="mt-6 text-xs leading-5 text-slate-500 dark:text-slate-400">
          Dengan membuat pesanan, kamu meminta kami menghubungimu untuk
          pembayaran. Jangan membayar pesanan yang tidak kamu kenali. Akses
          paket tetap pending sampai transfer diverifikasi. Tagihan final
          mengikuti jumlah kursi yang dipilih dan ditetapkan server saat
          pesanan dibuat.
        </p>
      </div>
    </main>
  );
}
