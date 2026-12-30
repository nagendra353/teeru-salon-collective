import { createFileRoute } from "@tanstack/react-router";
import { handleTeeruApi } from "@/lib/teeru-api.server";

export const Route = createFileRoute("/api/teeru/salons/nearby")({ server: { handlers: { GET: async ({ request, context }: any) => { const runtime = context ?? {}; const env = runtime.cloudflare?.env ?? runtime.cloudflare?.context?.env ?? runtime.env ?? (globalThis as any).__CLOUDFLARE_ENV__; return (await handleTeeruApi(request, env)) ?? new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "content-type": "application/json" } }); } } } });
