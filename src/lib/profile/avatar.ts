const AVATAR_PUBLIC_PATH = "/storage/v1/object/public/avatars/";

/** Stored avatar URLs are stable object references, not public access grants. */
export function getOwnedAvatarObjectPath(
  storedUrl: string | null | undefined,
  supabaseUrl: string,
  ownerId: string
): string | null {
  if (!storedUrl || !ownerId) return null;
  try {
    const stored = new URL(storedUrl);
    const project = new URL(supabaseUrl);
    if (
      stored.protocol !== "https:" ||
      stored.origin !== project.origin ||
      stored.search ||
      stored.hash ||
      !stored.pathname.startsWith(AVATAR_PUBLIC_PATH)
    ) {
      return null;
    }
    const objectPath = decodeURIComponent(stored.pathname.slice(AVATAR_PUBLIC_PATH.length));
    return objectPath === `${ownerId}/avatar` ? objectPath : null;
  } catch {
    return null;
  }
}

export function isSafeExternalAvatarUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}
