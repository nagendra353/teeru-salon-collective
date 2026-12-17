import { createFileRoute } from "@tanstack/react-router";
import { handleBookingApi } from "@/lib/booking-api.server";

export const Route = createFileRoute("/api/teeru/bookings")({
  server: {
    handlers: {
      ALL: async ({ request, context }: any) => {
        const runtime = context ?? {};
        const env =
          runtime.cloudflare?.env ??
          runtime.cloudflare?.context?.env ??
          runtime.env ??
          (globalThis as any).__CLOUDFLARE_ENV__ ??
          (globalThis as any).__env__ ??
          (globalThis as any).env ??
          (typeof process !== "undefined" ? (process as any).env : undefined);
        const db = env?.TEERU_DB;
        if (!db) return new Response(JSON.stringify({ error: "Database binding is unavailable." }), { status: 503, headers: { "content-type": "application/json" } });
        const response = await handleBookingApi(request, env, db, new URL(request.url).pathname);
        return response ?? new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "content-type": "application/json" } });
      },
    },
  },
});
