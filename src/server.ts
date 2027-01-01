import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";
import { expireRequestedBookings } from "./lib/booking-cron";

type RuntimeOptions = {
  context?: {
    cloudflare?: { env?: TeeruWorkerEnv; context?: { env?: TeeruWorkerEnv } };
    env?: TeeruWorkerEnv;
    [key: string]: unknown;
  };
  cloudflare?: { env?: TeeruWorkerEnv; context?: { env?: TeeruWorkerEnv } };
  env?: TeeruWorkerEnv;
  runtime?: { env?: TeeruWorkerEnv; cloudflare?: { env?: TeeruWorkerEnv } };
  requestContext?: { env?: TeeruWorkerEnv; cloudflare?: { env?: TeeruWorkerEnv } };
  [key: string]: unknown;
};

function getRuntimeEnv(options: RuntimeOptions = {}): TeeruWorkerEnv {
  const globals = globalThis as typeof globalThis & {
    __CLOUDFLARE_ENV__?: TeeruWorkerEnv;
    __env__?: TeeruWorkerEnv;
    env?: TeeruWorkerEnv;
  };
  return (
    options.context?.cloudflare?.env ??
    options.context?.cloudflare?.context?.env ??
    options.context?.env ??
    options.cloudflare?.env ??
    options.cloudflare?.context?.env ??
    options.env ??
    options.runtime?.env ??
    options.runtime?.cloudflare?.env ??
    options.requestContext?.env ??
    options.requestContext?.cloudflare?.env ??
    globals.__CLOUDFLARE_ENV__ ??
    globals.__env__ ??
    globals.env ??
    {}
  );
}

export default createServerEntry({
  async fetch(request: Request, options: RuntimeOptions = {}) {
    const env = getRuntimeEnv(options);
    // Nitro/TanStack does not consistently forward the Cloudflare runtime
    // context to route handlers. Keep one request-scoped-compatible fallback
    // for server modules that resolve the D1 binding outside the handler.
    (globalThis as { __CLOUDFLARE_ENV__?: TeeruWorkerEnv }).__CLOUDFLARE_ENV__ = env;
    const pathname = new URL(request.url).pathname.replace(/\/$/, "");
    if (request.method === "GET" && pathname === "/health") {
      return new Response(JSON.stringify({ ok: true, build: (env as any).BUILD_ID, token: (env as any).RUN_TOKEN }), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }
    if (request.method === "GET" && pathname === "/ready") {
      try {
        await env.TEERU_DB?.prepare("SELECT 1").first();
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      } catch {
        return new Response(JSON.stringify({ ok: false }), {
          status: 503,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      }
    }
    if (pathname.startsWith("/api/teeru") || pathname.startsWith("/api/v1")) {
      const response = await handleTeeruApi(request, env);
      return response ?? new Response(JSON.stringify({ error: "Not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }
    return handler.fetch(request, {
      ...options,
      context: {
        ...options.context,
        cloudflare: { ...options.context?.cloudflare, env },
        env,
      },
    });
  },
});

export async function scheduled(
  _controller: ScheduledController,
  env: TeeruWorkerEnv,
  _ctx: ExecutionContext,
) {
  await expireRequestedBookings(env.TEERU_DB as any, 2);
}

