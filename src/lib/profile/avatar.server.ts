import "server-only";
import { getSupabasePublicEnv } from "@/lib/env";
import { getOwnedAvatarObjectPath, isSafeExternalAvatarUrl } from "./avatar";
import type { createClient } from "@/lib/supabase/server";

type UserSupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** Resolve an owner's stored object reference through Storage RLS. */
export async function resolveAvatarDisplayUrl(
  supabase: UserSupabaseClient,
  ownerId: string,
  storedUrl: string | null | undefined
): Promise<string | null> {
  if (!storedUrl) return null;
  const { url: supabaseUrl } = getSupabasePublicEnv();
  const objectPath = getOwnedAvatarObjectPath(storedUrl, supabaseUrl, ownerId);
  if (objectPath) {
    const { data, error } = await supabase.storage
      .from("avatars")
      .createSignedUrl(objectPath, 60 * 60);
    return error ? null : data.signedUrl;
  }
  return isSafeExternalAvatarUrl(storedUrl) ? storedUrl : null;
}
