import { handleTeeruApi, type TeeruWorkerEnv } from "./lib/teeru-api.server";

export default {
  async fetch(request: Request, env: TeeruWorkerEnv): Promise<Response> {
    const response = await handleTeeruApi(request, env);
    return response ?? new Response(JSON.stringify({ error: "Not found." }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  },
};
