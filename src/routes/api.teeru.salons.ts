import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/teeru/salons")({
  server: {
    handlers: {
      GET: async ({ context }: any) => {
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
      },
    },
  },
});
