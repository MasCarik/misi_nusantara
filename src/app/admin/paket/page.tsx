import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import {
  rejectPackageOrderAction,
  verifyPackagePaymentAction,
} from "@/app/paket/actions";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/billing/pricing";
import type { PackageCode, PendingPackageOrder } from "@/types/database";

export const metadata: Metadata = { title: "Aktivasi Paket" };

const planNames: Record<PackageCode, string> = {
  family_plus: "Keluarga Plus",
  school_perintis: "Sekolah Perintis",
};

export default async function PackageAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAuth("/admin/paket");
  const params = await searchParams;
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_package_billing_admin");
  if (!isAdmin) redirect("/");

  const { data, error } = await supabase.rpc("get_pending_package_orders");
  const orders = (data ?? []) as PendingPackageOrder[];

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
        <p className="eyebrow text-emerald-700 dark:text-accent-200">
          PANEL PENJUAL
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold text-brand-950 dark:text-white md:text-4xl">
          Verifikasi pembayaran paket
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          Cocokkan transfer BRI dengan pesanan dan bukti yang diterima lewat
          WhatsApp sebelum menekan tombol aktivasi. Tindakan ini langsung
          mengaktifkan masa paket.
        </p>
        {params.verified === "1" ? (
          <p className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-100">
            Pembayaran cocok. Paket berhasil diaktifkan.
          </p>
        ) : null}
        {params.rejected === "1" ? (
          <p className="mt-5 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
            Pesanan ditolak dan tidak ada akses yang diaktifkan.
          </p>
        ) : null}
        {params.error ? (
          <p role="alert" className="mt-5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-900 dark:border-rose-300/20 dark:bg-rose-950/30 dark:text-rose-100">
            Pesanan tidak bisa diaktifkan. Muat ulang daftar dan periksa statusnya.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-300/20 dark:bg-rose-950/30 dark:text-rose-100">
            Daftar pesanan belum dapat dimuat. Pastikan migrasi paket sudah diterapkan.
          </p>
        ) : orders.length === 0 ? (
          <div className="surface-card mt-8 rounded-3xl border border-emerald-950/10 p-8 text-center dark:border-white/10">
            <h2 className="font-display text-xl font-extrabold text-brand-950 dark:text-white">
              Tidak ada pesanan menunggu
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Pesanan baru akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="surface-card rounded-3xl border border-emerald-950/10 p-5 dark:border-white/10 md:p-6"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-accent-200">
                      {planNames[order.plan_code]} · {order.billing_period}
                    </p>
                    <h2 className="font-display mt-2 truncate text-xl font-extrabold text-brand-950 dark:text-white">
                      {order.buyer_name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {order.buyer_email}
                    </p>
                    {order.organization_name ? (
                      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Sekolah: {order.organization_name} · {order.seat_count} kursi
                      </p>
                    ) : null}
                    <p className="mt-2 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {order.id}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-3 md:items-end">
                    <p className="text-2xl font-black text-brand-950 dark:text-white">
                      {formatRupiah(order.amount_idr)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <form action={rejectPackageOrderAction}>
                        <input type="hidden" name="order_id" value={order.id} />
                        <button
                          type="submit"
                          className="min-h-11 rounded-xl border border-rose-300 px-4 py-2.5 text-sm font-extrabold text-rose-800 hover:bg-rose-50 dark:border-rose-300/20 dark:text-rose-200 dark:hover:bg-rose-400/10"
                        >
                          Tolak
                        </button>
                      </form>
                      <form action={verifyPackagePaymentAction}>
                        <input type="hidden" name="order_id" value={order.id} />
                        <button
                          type="submit"
                          className="min-h-11 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-800"
                        >
                          Transfer cocok · aktifkan
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
