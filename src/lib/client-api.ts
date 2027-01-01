/**
 * Use the same-origin Vite/Workers proxy during local development so the
 * session cookie belongs to the site the browser is currently viewing.
 * Production keeps using the configured auth Worker origin.
 */
export function clientApiOrigin() {
  if (
    typeof window !== "undefined" &&
    /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
  ) {
    // The Vite/TanStack SSR server has no D1 binding. Send API calls directly
    // to the local Wrangler worker, which owns the TEERU_DB binding.
    return `${window.location.protocol}//${window.location.hostname}:8788`;
  }
  const explicitLocal = import.meta.env.VITE_LOCAL_API_URL as string | undefined;
  if (explicitLocal) return explicitLocal;
  // Always use the browser origin. Vite proxies /api locally, and the Worker
  // serves the same origin in production. This keeps login preflight and the
  // HttpOnly session cookie on one origin.
  return "";
}

