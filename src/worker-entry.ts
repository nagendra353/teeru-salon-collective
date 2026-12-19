import { handleTeeruApi, safeOrigin, type TeeruWorkerEnv } from "./lib/teeru-api.server";

interface WorkerEnv extends TeeruWorkerEnv {
  ASSETS: Fetcher;
  BUILD_ID?: string;
  RUN_TOKEN?: string;
}

function withCors(response: Response, request: Request) {
  const headers = new Headers(response.headers);
  const origin = request.headers.get("origin");
  if (origin && safeOrigin(request)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-credentials", "true");
    headers.set("vary", "Origin");
  }
  headers.set("access-control-allow-headers", "content-type");
  headers.set("access-control-allow-methods", "GET,POST,PUT,OPTIONS");
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    (globalThis as { __CLOUDFLARE_ENV__?: WorkerEnv }).__CLOUDFLARE_ENV__ = env;

    const url = new URL(request.url);
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return withCors(new Response(JSON.stringify({ ok: true, build: env.BUILD_ID, token: env.RUN_TOKEN }), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }), request);
    }

    if (request.method === "OPTIONS") return withCors(new Response(null, { status: 204 }), request);

    if (request.method === "GET" && url.pathname === "/ready") {
      try {
        await env.TEERU_DB.prepare("SELECT 1").first();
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

    if (url.pathname === "/api/teeru/salons" && request.method === "GET") {
      const db = env.TEERU_DB;
      if (!db) {
        return withCors(new Response(JSON.stringify({ error: "Database binding is unavailable." }), {
          status: 503,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        }), request);
      }
      const result = await db.prepare(
        "SELECT b.id, b.name, b.status, b.updated_at, p.address, p.city, p.contact_phone FROM businesses b LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status='approved' ORDER BY b.updated_at DESC",
      ).all();
      return withCors(new Response(JSON.stringify({ salons: result.results ?? [] }), {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      }), request);
    }

    if (url.pathname.startsWith("/api/teeru/")) {
      const normalizedRequest = new Request(url, request);
      return withCors((
        (await handleTeeruApi(normalizedRequest, env)) ??
        new Response(JSON.stringify({ error: "Not found." }), {
          status: 404,
          headers: { "content-type": "application/json; charset=utf-8" },
        })
      ), request);
    }

    return env.ASSETS.fetch(request);
  },
};
