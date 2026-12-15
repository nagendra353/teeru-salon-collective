import { env as cloudflareEnv } from "cloudflare:workers";
import { ALLOWED_MIME, FAL_HAIR_ENDPOINT, HAIR_COLORS, MAX_IMAGE_BYTES, TARGET_HAIRSTYLES } from "./hair-change";
import { handleBookingApi } from "./booking-api.server";

interface D1Result<T = unknown> {
  results?: T[];
  meta?: { changes?: number };
}
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run<T = unknown>(): Promise<D1Result<T>>;
}
export interface D1Database {
  prepare(sql: string): D1Statement;
  batch<T = unknown>(statements: D1Statement[]): Promise<D1Result<T>[]>;
}
export interface TeeruWorkerEnv {
  TEERU_DB?: D1Database;
  FAL_KEY?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  SMS_API_KEY?: string;
  WHATSAPP_TOKEN?: string;
  TEERU_CREDIT_PACKS?: string;
}
export type UserRole = "customer" | "salon_owner" | "admin";
export interface SessionUser { id: string; email: string; credits: number; role: UserRole | null }
const SESSION_COOKIE = "teeru_session";
const SESSION_TTL = 30 * 24 * 60 * 60;
const PBKDF2_ITERATIONS = 100_000;
const getCookie = (request: Request, name: string) => {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
};
const cookie = (token: string, maxAge: number) => SESSION_COOKIE + "=" + encodeURIComponent(token) + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
const encoder = new TextEncoder();
export const json = (body: unknown, status = 200, headers?: HeadersInit) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...Object.fromEntries(new Headers(headers).entries()) } });
export const nowIso = () => new Date().toISOString();
export const randomToken = (size = 32) => { const bytes = new Uint8Array(size); crypto.getRandomValues(bytes); return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export function getDb(env?: TeeruWorkerEnv) {
  const runtimeEnv = env?.TEERU_DB ? env : (cloudflareEnv as unknown as TeeruWorkerEnv);
  if (runtimeEnv?.TEERU_DB) return runtimeEnv.TEERU_DB;
  const globalEnv = (globalThis as any).__CLOUDFLARE_ENV__;
  if (globalEnv?.TEERU_DB) return globalEnv.TEERU_DB;
  throw new Error("ENV_MISSING: TEERU_DB binding is undefined. Check Cloudflare bindings.");
}
