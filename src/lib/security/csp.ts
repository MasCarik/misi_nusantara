function configuredApiOrigin(supabaseUrl?: string): string | null {
  if (!supabaseUrl) return null;
  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** CSP allowlist for this app's own origin and the configured Supabase API only. */
export function createContentSecurityPolicy(
  supabaseUrl?: string,
  isDev = false
): string {
  const apiOrigin = configuredApiOrigin(supabaseUrl);
  const connectSources = ["'self'", ...(apiOrigin ? [apiOrigin] : [])].join(" ");
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: https:${apiOrigin ? ` ${apiOrigin}` : ""}`,
    "font-src 'self' data:",
    `connect-src ${connectSources}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ];
  return directives.join("; ");
}
