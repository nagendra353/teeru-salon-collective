import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

interface WorkerEnv extends TeeruWorkerEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);\n    // Normalize a trailing slash so API clients cannot miss the route.\n    if (url.pathname.length > 1 && url.pathname.endsWith("/")) url.pathname = url.pathname.slice(0, -1);

    if (url.pathname.startsWith("/api/teeru/")) {
      return (
        (await handleTeeruApi(request, env)) ??
        new Response(JSON.stringify({ error: "Not found." }), {
          status: 404,
          headers: { "content-type": "application/json; charset=utf-8" },
        })
      );
    }

    return env.ASSETS.fetch(request);
  },
};
