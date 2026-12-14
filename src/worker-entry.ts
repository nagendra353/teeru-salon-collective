import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

interface WorkerEnv extends TeeruWorkerEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    // Normalize a trailing slash so API clients cannot miss the route.
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) url.pathname = url.pathname.slice(0, -1);

    if (url.pathname.startsWith("/api/teeru/")) {
      // Pass the normalized URL to the API handler. The public workers.dev
      // hostname must execute API routes before the assets fallback.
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
