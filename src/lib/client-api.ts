/**
 * Use the same-origin Vite/Workers proxy during local development so the
 * session cookie belongs to the site the browser is currently viewing.
 * Production keeps using the configured auth Worker origin.
 */
export function clientApiOrigin() {
  const explicitLocal = import.meta.env.VITE_LOCAL_API_URL as string | undefined;
  if (explicitLocal) return explicitLocal;
  if (typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return "http://127.0.0.1:8788";
  // Keep production auth same-origin. A separate workers.dev origin makes the
  // HttpOnly session cookie third-party and unreliable in privacy-focused browsers.
  return "";
}
