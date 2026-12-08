import "./lib/error-capture";
import { handleTeeruApi, type TeeruWorkerEnv, getDb, currentUser, json } from "./lib/teeru-api.server";
import { expireRequestedBookings } from "./lib/booking-cron";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: TeeruWorkerEnv, ctx: ExecutionContext) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
export default {
  async scheduled(_controller: ScheduledController, env: TeeruWorkerEnv, _ctx: ExecutionContext) {
    const typed = env as TeeruWorkerEnv & { BOOKING_EXPIRY_HOURS?: string };
      await expireRequestedBookings(getDb(), Math.max(1, Number(typed.BOOKING_EXPIRY_HOURS ?? 2)));  },
  async fetch(request: Request, env: TeeruWorkerEnv, ctx: ExecutionContext) {
    try {
      console.log("WORKER ENTRY ENV:", env);
            (globalThis as any).__CLOUDFLARE_ENV__ = env;
      // setWorkerEnv(env);  <-- Delete this line completely
      if (!env || !env.TEERU_DB) {
        console.error("TEERU_DB binding missing", {
          hasEnv: Boolean(env),
          keys: env ? Object.keys(env) : [],
        });
      }
      const pathname = new URL(request.url).pathname;
      if (!pathname.startsWith("/api/") && (pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/owner" || pathname.startsWith("/owner/") || pathname === "/salons" || pathname.startsWith("/salons/"))) {
        const user = await currentUser(request, getDb());
        if (!user) {
          const next = encodeURIComponent(pathname + new URL(request.url).search);
          return Response.redirect(new URL("/login?next=" + next, request.url), 302);
        }
        const required = pathname === "/admin" || pathname.startsWith("/admin/") ? "admin" : pathname === "/owner" || pathname.startsWith("/owner/") ? "salon_owner" : null;
        if (required && user.role !== required) return new Response(`<!doctype html><title>403 Forbidden</title><main style="font-family:system-ui;max-width:42rem;margin:6rem auto;padding:2rem"><h1>403 Forbidden</h1><p>You are signed in, but you do not have permission to view this page.</p></main>`, { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
      }
      if (new URL(request.url).pathname.startsWith("/api/teeru/")) {
        const apiResponse = await handleTeeruApi(request, env);
        if (apiResponse) return apiResponse;
      }
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      if (new URL(request.url).pathname.startsWith("/api/teeru/")) {
        return json({
          error: "SIGNUP_CRASH",
          details: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
        }, 500);
      }
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
