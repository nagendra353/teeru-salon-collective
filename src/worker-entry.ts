import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

interface WorkerEnv extends TeeruWorkerEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    // The Wrangler production entry receives bindings directly. Publish the
    // request-scoped environment for server modules that run behind Start.
    (globalThis as { __CLOUDFLARE_ENV__?: WorkerEnv }).__CLOUDFLARE_ENV__ = env;

    const url = new URL(request.url);
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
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
