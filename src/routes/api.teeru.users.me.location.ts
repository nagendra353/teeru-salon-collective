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
  return (
    response ??
    new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    })
  );
}

export const Route = createFileRoute("/api/teeru/users/me/location")({
  server: { handlers: { DELETE: handle, POST: handle } },
});
