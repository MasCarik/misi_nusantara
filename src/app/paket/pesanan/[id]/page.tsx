import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatRupiah } from "@/lib/billing/pricing";
import type { PackageCode } from "@/types/database";

export const metadata: Metadata = { title: "Instruksi Pembayaran Paket" };

const SALES_WHATSAPP = "6285291440402";
const BRI_ACCOUNT = "668401000571502";
const PLAN_NAMES: Record<PackageCode, string> = {
  family_plus: "Keluarga Plus",
  school_perintis: "Sekolah Perintis",
};

export default async function PackageOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth("/paket");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_package_order", {
    order_id: id,
  });
  const order = data?.[0];
  if (error || !order) notFound();

  const amount = formatRupiah(order.amount_idr);
  const message = encodeURIComponent(
    `Halo Misi Nusantara, saya sudah membuat pesanan ${PLAN_NAMES[order.plan_code]}. ID pesanan: ${order.id}. Total: ${amount}. Mohon konfirmasi nama penerima transfer BRI sebelum saya membayar.`
  );

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-3xl px-5 py-10 md:py-14">
        <Link
          href="/paket"
          className="text-sm font-bold text-emerald-800 underline underline-offset-4 dark:text-accent-200"
        >
          ← Kembali ke paket
        </Link>

        <section className="surface-card mt-8 rounded-3xl border border-emerald-950/10 p-6 dark:border-white/10 md:p-8">
          <p className="eyebrow text-emerald-700 dark:text-accent-200">
            PESANAN TERCATAT
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold text-brand-950 dark:text-white">
            {PLAN_NAMES[order.plan_code]}
          </h1>
          <dl className="mt-6 grid gap-4 rounded-2xl bg-emerald-50/70 p-4 dark:bg-white/5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total
              </dt>
              <dd className="mt-1 text-xl font-black text-brand-950 dark:text-white">
                {amount}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status
              </dt>
              <dd
                className={`mt-1 font-extrabold ${
                  order.status === "active"
                    ? "text-emerald-800 dark:text-emerald-200"
                    : order.status === "rejected" || order.status === "expired"
                      ? "text-rose-800 dark:text-rose-200"
                      : "text-amber-800 dark:text-amber-200"
                }`}
              >
                {order.status === "active"
                  ? "Aktif"
                  : order.status === "rejected"
                    ? "Ditolak"
                    : order.status === "expired"
                      ? "Kedaluwarsa"
                      : "Menunggu verifikasi"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ID pesanan
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-slate-700 dark:text-slate-200">
                {order.id}
              </dd>
            </div>
          </dl>

          {order.status === "active" ? (
            <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm font-semibold text-emerald-950 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-100">
              Paket sudah aktif sampai{" "}
              {order.expires_at
                ? new Date(order.expires_at).toLocaleDateString("id-ID", {
                    dateStyle: "long",
                    timeZone: "Asia/Jakarta",
                  })
                : "akhir masa berlangganan"}
              .
            </div>
          ) : order.status === "rejected" || order.status === "expired" ? (
            <p className="mt-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-4 text-sm font-semibold text-rose-950 dark:border-rose-300/20 dark:bg-rose-400/10 dark:text-rose-100">
              Pesanan ini tidak aktif. Hubungi WhatsApp penjualan bila perlu
              klarifikasi sebelum membuat pesanan baru.
            </p>
          ) : (
            <>
              <div className="mt-6 rounded-2xl border border-amber-300/60 bg-amber-50 p-5 dark:border-amber-200/15 dark:bg-amber-400/10">
                <h2 className="font-extrabold text-amber-950 dark:text-amber-100">
                  Transfer melalui BRI
                </h2>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-amber-900/70 dark:text-amber-100/70">
                  Nomor rekening
                </p>
                <p className="mt-1 font-mono text-2xl font-black tracking-wider text-amber-950 dark:text-white">
                  {BRI_ACCOUNT}
                </p>
                <p className="mt-3 text-sm leading-6 text-amber-950 dark:text-amber-50">
                  Sebelum transfer, chat WhatsApp untuk memastikan nama
                  penerima. Cocokkan nama yang muncul di aplikasi bank dengan
                  konfirmasi penjual. Bayar tepat sejumlah {amount}.
                </p>
              </div>
              <a
                href={`https://wa.me/${SALES_WHATSAPP}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-tactile-gold mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#d8fa72] px-5 py-3 text-sm font-extrabold text-[#102b36] hover:bg-[#e9ff9c]"
              >
                Konfirmasi nama penerima dan pesanan via WhatsApp
              </a>
              <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Simpan bukti transfer. Paket baru aktif setelah admin
                mencocokkan pembayaran dengan pesanan ini. Jangan transfer jika
                nama penerima tidak cocok dengan konfirmasi WhatsApp.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
