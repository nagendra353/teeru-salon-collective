import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

function withCors(response: Response, request: Request) {
  const headers = new Headers(response.headers);
  const origin = request.headers.get("origin");
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-credentials", "true");
    headers.set("vary", "Origin");
  }
  headers.set("access-control-allow-headers", "content-type");
  headers.set("access-control-allow-methods", "GET,POST,PUT,OPTIONS");
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request: Request, env: TeeruWorkerEnv): Promise<Response> {
    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }), request);
    }
    const response = await handleTeeruApi(request, env);
    return withCors(response ?? new Response(JSON.stringify({ error: "Not found." }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" },
    }), request);
  },
};
