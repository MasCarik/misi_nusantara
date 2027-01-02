import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/billing/pricing";
import type { PackageCode } from "@/types/database";

export const metadata: Metadata = { title: "Pesanan Paket Saya" };

const planNames: Record<PackageCode, string> = {
  family_plus: "Keluarga Plus",
  school_perintis: "Sekolah Perintis",
};

export default async function MyPackageOrdersPage() {
  await requireAuth("/paket/pesanan");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_my_package_orders");

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-4xl px-5 py-10 md:py-14">
        <Link
          href="/paket"
          className="text-sm font-bold text-emerald-800 underline underline-offset-4 dark:text-accent-200"
        >
          ← Paket &amp; harga
        </Link>
        <p className="eyebrow mt-8 text-emerald-700 dark:text-accent-200">
          RIWAYAT PESANAN
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold text-brand-950 dark:text-white">
          Pesanan paket saya
        </h1>
        {error ? (
          <p role="alert" className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-300/20 dark:bg-rose-950/30 dark:text-rose-100">
            Riwayat belum tersedia. Pastikan migrasi paket sudah diterapkan.
          </p>
        ) : !data?.length ? (
          <div className="surface-card mt-6 rounded-3xl border border-emerald-950/10 p-7 dark:border-white/10">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Belum ada pesanan untuk akun ini.
            </p>
            <Link
              href="/paket"
              className="btn-tactile-gold mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#d8fa72] px-5 py-2.5 text-sm font-extrabold text-[#102b36] hover:bg-[#e9ff9c]"
            >
              Lihat paket
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-3">
            {data.map((order) => (
              <Link
                key={order.id}
                href={`/paket/pesanan/${order.id}`}
                className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/10 p-5 transition hover:border-emerald-500/35 dark:border-white/10 dark:hover:border-emerald-300/25"
              >
                <div>
                  <p className="font-extrabold text-brand-950 dark:text-white">
                    {planNames[order.plan_code]}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {new Date(order.created_at).toLocaleDateString("id-ID", {
                      dateStyle: "long",
                      timeZone: "Asia/Jakarta",
                    })}
                    {order.plan_code === "school_perintis"
                      ? ` · ${order.seat_count} kursi`
                      : ` · ${order.billing_period === "monthly" ? "bulanan" : "tahunan"}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-brand-950 dark:text-white">
                    {formatRupiah(order.amount_idr)}
                  </p>
                  <p className="mt-1 text-xs font-bold text-amber-800 dark:text-amber-200">
                    {order.status === "active"
                      ? "Aktif"
                      : order.status === "rejected"
                        ? "Ditolak"
                        : order.status === "expired"
                          ? "Kedaluwarsa"
                          : "Menunggu verifikasi"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
