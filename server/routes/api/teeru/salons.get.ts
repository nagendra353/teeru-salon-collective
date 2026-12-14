import { defineEventHandler, getRequestURL } from "h3";

type SalonRow = {
  id: string;
  name: string;
  status: string;
  updated_at: string;
  address: string | null;
  city: string | null;
  contact_phone: string | null;
};

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  if (url.pathname.replace(/\/$/, "") !== "/api/teeru/salons") return;
  const env = (event.context as any).cloudflare?.env ?? (event.context as any).env;
  const db = env?.TEERU_DB;
  if (!db) {
    return { error: "Database binding is unavailable." };
  }
  const result = await db.prepare(
    "SELECT b.id, b.name, b.status, b.updated_at, p.address, p.city, p.contact_phone FROM businesses b LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status='approved' ORDER BY b.updated_at DESC"
  ).all();
  return { salons: result.results ?? [] as SalonRow[] };
});
