import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { OrganizationRole } from "@/types/database";

const DEFAULT_POST_LOGIN_PATH = "/";

export function safeRedirectPath(
  rawPath: string | null | undefined,
  fallback = DEFAULT_POST_LOGIN_PATH
): string {
  if (!rawPath || !rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return fallback;
  }

  // Block backslash-based open redirects (e.g. /\evil.com)
  if (rawPath.includes("\\")) {
    return fallback;
  }

  return rawPath;
}

export async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export async function requireAuth(nextPath?: string) {
  const user = await getAuthUser();

  if (!user) {
    const target = nextPath
      ? `/login?next=${encodeURIComponent(safeRedirectPath(nextPath))}`
      : "/login";
    redirect(target);
  }

  return user;
}

export async function getActiveMemberships(userId?: string) {
  const supabase = await createClient();
  const targetUserId = userId ?? (await getAuthUser())?.id;

  if (!targetUserId) {
    return [];
  }

  const { data, error } = await supabase
    .from("organization_memberships")
    .select("id, organization_id, user_id, role, status, joined_at")
    .eq("user_id", targetUserId)
    .eq("status", "active");

  if (error || !data) {
    return [];
  }

  return data;
}

export async function requireOrgRole(
  organizationId: string,
  allowedRoles: readonly OrganizationRole[]
) {
  const user = await requireAuth();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("organization_memberships")
    .select("id, organization_id, user_id, role, status, joined_at")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (error || !data || !allowedRoles.includes(data.role)) {
    throw new Error("Akses ditolak: Anda tidak memiliki izin untuk resource ini.");
  }

  return { user, membership: data };
}
