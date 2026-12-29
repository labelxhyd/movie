/** Returns a path on our own site, or the fallback. Blocks //other-site.com and similar. */
export function safeNext(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (/[\\\u0000-\u001f]/.test(value)) return fallback;
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const path = url.pathname + url.search;
    return path.startsWith("//") ? fallback : path;
  } catch {
    return fallback;
  }
}
