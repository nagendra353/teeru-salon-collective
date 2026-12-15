import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

interface WorkerEnv extends TeeruWorkerEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    (globalThis as { __CLOUDFLARE_ENV__?: WorkerEnv }).__CLOUDFLARE_ENV__ = env;

    const url = new URL(request.url);
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }

    if (url.pathname === "/api/teeru/salons" && request.method === "GET") {
      const db = env.TEERU_DB;
      if (!db) {
        return new Response(JSON.stringify({ error: "Database binding is unavailable." }), {
          status: 503,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      }
      const result = await db.prepare(
        "SELECT b.id, b.name, b.status, b.updated_at, p.address, p.city, p.contact_phone FROM businesses b LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status='approved' ORDER BY b.updated_at DESC",
      ).all();
      return new Response(JSON.stringify({ salons: result.results ?? [] }), {
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });
    }

    if (url.pathname.startsWith("/api/teeru/")) {
      const normalizedRequest = new Request(url, request);
      return (
        (await handleTeeruApi(normalizedRequest, env)) ??
        new Response(JSON.stringify({ error: "Not found." }), {
          status: 404,
          headers: { "content-type": "application/json; charset=utf-8" },
        })
      );
    }

    return env.ASSETS.fetch(request);
  },
};
