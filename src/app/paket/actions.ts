"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { PACKAGE_PRICING } from "@/lib/billing/pricing";
import type { PackageBillingPeriod, PackageCode } from "@/types/database";

export async function createPackageOrderAction(formData: FormData) {
  await requireAuth("/paket/pesan");
  const packageCode = String(formData.get("package_code") ?? "");
  const packagePeriod = String(formData.get("package_period") ?? "");
  const organizationId = String(formData.get("organization_id") ?? "");
  const requestedSeats = Number(formData.get("seat_count") ?? 1);

  if (
    packageCode !== "family_plus" &&
    packageCode !== "school_perintis"
  ) {
    redirect("/paket/pesan?error=plan");
  }
  if (packagePeriod !== "monthly" && packagePeriod !== "yearly") {
    redirect("/paket/pesan?error=period");
  }
  if (
    !Number.isInteger(requestedSeats) ||
    requestedSeats < 1 ||
    (packageCode === "school_perintis" &&
      (requestedSeats < PACKAGE_PRICING.schoolPerintis.minimumSeats ||
        requestedSeats > PACKAGE_PRICING.schoolPerintis.maximumSeats))
  ) {
    redirect("/paket/pesan?error=seats");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_package_order", {
    package_code: packageCode as PackageCode,
    package_period: packagePeriod as PackageBillingPeriod,
    target_organization:
      packageCode === "school_perintis" ? organizationId || null : null,
    requested_seats:
      packageCode === "school_perintis" ? requestedSeats : 1,
  });

  if (error || !data?.id) {
    const message = error?.message.includes("kursi")
      ? "seats"
      : error?.message.includes("dewasa")
      ? "age"
      : error?.message.includes("pemilik atau admin")
        ? "school-role"
        : "unavailable";
    redirect(`/paket/pesan?error=${message}`);
  }

  revalidatePath("/paket");
  redirect(`/paket/pesanan/${data.id}`);
}

export async function verifyPackagePaymentAction(formData: FormData) {
  await requireAuth("/admin/paket");
  const orderId = String(formData.get("order_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) {
    redirect("/admin/paket?error=order");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("verify_package_order", {
    order_id: orderId,
  });
  if (error) redirect("/admin/paket?error=verify");

  revalidatePath("/admin/paket");
  revalidatePath("/paket/pesanan");
  revalidatePath("/dashboard");
  redirect("/admin/paket?verified=1");
}

export async function rejectPackageOrderAction(formData: FormData) {
  await requireAuth("/admin/paket");
  const orderId = String(formData.get("order_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) {
    redirect("/admin/paket?error=order");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("reject_package_order", {
    order_id: orderId,
  });
  if (error || !data) redirect("/admin/paket?error=reject");

  revalidatePath("/admin/paket");
  redirect("/admin/paket?rejected=1");
}
