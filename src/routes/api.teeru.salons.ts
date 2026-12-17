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
        const salons = await Promise.all((result.results ?? []).map(async (salon: any) => {
          const branch = await db.prepare(
            "SELECT id, name, address, locality, phone, hours, tags, status FROM branches WHERE business_id=? AND status='approved' ORDER BY created_at LIMIT 1",
          ).bind(salon.id).first();
          if (!branch) return { ...salon, branch_id: null, hours: [], services: [] };
          let hours: any[] = [];
          try { hours = JSON.parse(String(branch.hours || "[]")); } catch { hours = []; }
          const serviceRows = await db.prepare(
            "SELECT id, name, description, price_minor, duration_minutes, status FROM services WHERE branch_id=? AND status='active' ORDER BY name",
          ).bind(branch.id).all();
          return {
            ...salon,
            branch_id: branch.id,
            address: branch.address || salon.address,
            city: branch.locality || salon.city,
            contact_phone: branch.phone || salon.contact_phone,
            hours,
            services: (serviceRows.results ?? []).map((service: any) => ({
              ...service,
              price: Number(service.price_minor || 0) / 100,
            })),
            tags: (() => { try { return JSON.parse(String(branch.tags || "[]")); } catch { return []; } })(),
          };
        }));
        return new Response(JSON.stringify({ salons }), {
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        });
      },
    },
  },
});
