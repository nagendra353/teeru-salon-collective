import { createFileRoute } from "@tanstack/react-router";
import { handleTeeruApi } from "@/lib/teeru-api.server";

async function handle({ request, context }: any) {
  const runtime = context ?? {};
  const env =
    runtime.cloudflare?.env ??
    runtime.cloudflare?.context?.env ??
    runtime.env ??
    (globalThis as any).__CLOUDFLARE_ENV__ ??
    (globalThis as any).__env__ ??
    (globalThis as any).env;
  const response = await handleTeeruApi(request, env);
  return response ?? new Response(JSON.stringify({ error: "API route not found." }), {
    status: 404,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
    },
  },
});

