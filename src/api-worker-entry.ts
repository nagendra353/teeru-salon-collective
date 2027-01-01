import { handleTeeruApi, json, safeOrigin, type TeeruWorkerEnv } from "./lib/teeru-api.server";

function withCors(response: Response, request: Request) {
  const headers = new Headers(response.headers);
  const origin = request.headers.get("origin");
  if (origin && safeOrigin(request)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-credentials", "true");
    headers.set("vary", "Origin");
  }
  headers.set("access-control-allow-headers", "content-type");
  headers.set("access-control-allow-methods", "GET,POST,PUT,PATCH,OPTIONS");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set(
    "content-security-policy",
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  );
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request: Request, env: TeeruWorkerEnv): Promise<Response> {
    const pathname = new URL(request.url).pathname;
    if (request.method === "GET" && pathname === "/health") {
      return new Response(
        JSON.stringify({ ok: true, build: (env as any).BUILD_ID, token: (env as any).RUN_TOKEN }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    if (request.method === "GET" && pathname === "/ready") {
      try {
        await env.TEERU_DB.prepare("SELECT 1").first();
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      } catch {
        return new Response(JSON.stringify({ ok: false }), {
          status: 503,
          headers: { "content-type": "application/json" },
        });
      }
    }
    if (request.method === "GET" && new URL(request.url).pathname === "/health") {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (request.method === "GET" && new URL(request.url).pathname === "/health") {
      return withCors(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
        request,
      );
    }
    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }), request);
    }
    try {
      const response = await handleTeeruApi(request, env);
      return withCors(
        response ??
          new Response(JSON.stringify({ error: "Not found." }), {
            status: 404,
            headers: { "content-type": "application/json; charset=utf-8" },
          }),
        request,
      );
    } catch (error) {
      const requestId = crypto.randomUUID();
      console.error("teeru_api_error", { requestId, error: error instanceof Error ? error.message : String(error) });
      const localWorker = new URL(request.url).hostname === "127.0.0.1" || new URL(request.url).hostname === "localhost";
      return withCors(json({ error: "API_REQUEST_FAILED", requestId, ...(localWorker ? { details: error instanceof Error ? error.message : String(error), worker: "local-api" } : {}) }, 500), request);
    }
  },
};

