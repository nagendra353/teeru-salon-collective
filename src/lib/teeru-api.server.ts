import {
  ALLOWED_MIME,
  FAL_HAIR_ENDPOINT,
  HAIR_COLORS,
  MAX_IMAGE_BYTES,
  TARGET_HAIRSTYLES,
} from "./hair-change";
import { handleBookingApi } from "./booking-api.server";
import { encodeGeohash, haversineKm } from "@/modules/location/geohash.util";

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
  BREVO_API_KEY?: string;
  EMAIL_FROM?: string;
  TEERU_CREDIT_PACKS?: string;
}
export type UserRole = "customer" | "salon_owner" | "admin";
export interface SessionUser {
  id: string;
  email: string;
  credits: number;
  role: UserRole | null;
  full_name?: string | null;
  phone?: string | null;
  city?: string | null;
  location_lat?: number | null;
  location_lng?: number | null;
  location_label?: string | null;
  location_city?: string | null;
  location_pincode?: string | null;
  location_source?: string | null;
  location_updated_at?: string | null;
}
const SESSION_COOKIE = "teeru_session";
const SESSION_TTL = 30 * 24 * 60 * 60;
const PBKDF2_ITERATIONS = 100_000;
const GEO_CACHE = new Map<string, { expires: number; value: unknown }>();
const GEO_RATE = new Map<string, number>();
const GEO_CACHE_TTL = 10 * 60 * 1000;
const GEO_MIN_INTERVAL = 1000;

const getCookie = (request: Request, name: string) => {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
};

const cookie = (token: string, maxAge: number, secure = true) =>
  SESSION_COOKIE +
  "=" +
  encodeURIComponent(token) +
  "; Path=/; HttpOnly; " +
  (secure ? "Secure; SameSite=None; " : "SameSite=Lax; ") +
  "Max-Age=" +
  maxAge;
const secureCookie = (request: Request) => new URL(request.url).protocol === "https:";

const encoder = new TextEncoder();

export const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...Object.fromEntries(new Headers(headers).entries()),
    },
  });

export const nowIso = () => new Date().toISOString();

export const randomToken = (size = 32) => {
  const bytes = new Uint8Array(size);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

export function getDb(env?: TeeruWorkerEnv) {
  const globals = globalThis as typeof globalThis & {
    __CLOUDFLARE_ENV__?: TeeruWorkerEnv;
    __env__?: TeeruWorkerEnv;
    env?: TeeruWorkerEnv;
  };
  const candidates = [env, globals.__CLOUDFLARE_ENV__, globals.__env__, globals.env];
  const resolved = candidates.find((candidate) => candidate?.TEERU_DB);
  if (!resolved?.TEERU_DB) {
    throw new Error("ENV_MISSING: TEERU_DB binding is undefined. Check Cloudflare bindings.");
  }
  return resolved.TEERU_DB;
}

export const hash = async (text: string) => {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};
const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const fromHex = (value: string) => {
  if (!/^[0-9a-f]+$/i.test(value) || value.length % 2 !== 0) return new Uint8Array();
  const bytes = new Uint8Array(value.length / 2);
  for (let i = 0; i < bytes.length; i++)
    bytes[i] = Number.parseInt(value.slice(i * 2, i * 2 + 2), 16);
  return bytes;
};
const derivePassword = async (password: string, salt: Uint8Array) => {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
};
const constantTimeEqual = (left: string, right: string) => {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
};
export const safeOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  if (origin === new URL(request.url).origin) return true;
  if (origin === "https://teeru-salon-collective.gullapudinagendra.workers.dev") return true;
  try {
    const parsed = new URL(origin);
    return (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
};
export const readJson = async (request: Request, maxBytes = 9 * 1024 * 1024) => {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > maxBytes) throw new Error("Request is too large.");
  return (await request.json()) as Record<string, unknown>;
};
const normalizeEmail = (email: unknown) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";
const validEmail = (email: string) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export async function currentUser(request: Request, db: D1Database): Promise<SessionUser | null> {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token || token.length > 128) return null;
  const tokenHash = await hash(token);
  const row = await db
    .prepare(
      "SELECT u.id, u.email, u.credits, u.role, u.full_name, u.phone, u.city, u.location_lat, u.location_lng, u.location_label, u.location_city, u.location_pincode, u.location_source, u.location_updated_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.deactivated_at IS NULL LIMIT 1",
    )
    .bind(tokenHash, Date.now())
    .first<SessionUser>();
  return row ?? null;
}

async function rateLimit(db: D1Database, email: string, ip: string) {
  // Keep transient security tables bounded without requiring a separate cron trigger.
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at<=?").bind(Date.now()),
    db
      .prepare("DELETE FROM auth_attempts WHERE created_at<?")
      .bind(Date.now() - 24 * 60 * 60 * 1000),
  ]);
  const emailKey = await hash("email:" + email);
  const ipKey = await hash("ip:" + ip.slice(0, 128));
  const now = Date.now();
  const row = await db
    .prepare(
      "SELECT COUNT(*) AS n FROM auth_attempts WHERE (email_key=? OR ip_key=?) AND created_at>?",
    )
    .bind(emailKey, ipKey, now - 15 * 60 * 1000)
    .first<{ n: number }>();
  if ((row?.n ?? 0) >= 12) return false;
  await db
    .prepare("INSERT INTO auth_attempts(email_key,ip_key,created_at) VALUES(?,?,?)")
    .bind(emailKey, ipKey, now)
    .run();
  return true;
}

async function createSession(db: D1Database, userId: string) {
  const token = randomToken();
  await db
    .prepare("INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)")
    .bind(await hash(token), userId, Date.now() + SESSION_TTL * 1000, nowIso())
    .run();
  return token;
}

function parsePacks(env: TeeruWorkerEnv): CreditPack[] {
  if (!env.TEERU_CREDIT_PACKS) return [];
  try {
    const parsed = JSON.parse(env.TEERU_CREDIT_PACKS) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p): p is CreditPack => {
        if (!p || typeof p !== "object") return false;
        const v = p as Record<string, unknown>;
        return (
          typeof v.id === "string" &&
          /^[a-z0-9_-]{1,32}$/.test(v.id) &&
          typeof v.name === "string" &&
          v.name.length <= 60 &&
          Number.isInteger(v.credits) &&
          Number(v.credits) > 0 &&
          Number(v.credits) <= 100 &&
          Number.isInteger(v.amountPaise) &&
          Number(v.amountPaise) >= 100 &&
          Number(v.amountPaise) <= 10_000_000 &&
          v.currency === "INR"
        );
      })
      .slice(0, 5);
  } catch {
    return [];
  }
}

async function settleOrder(
  db: D1Database,
  order: { provider_order_id: string; user_id: string; id: string; credits: number },
  eventId: string,
  eventType: string,
) {
  const time = nowIso();
  const results = await db.batch([
    db
      .prepare(
        "INSERT OR IGNORE INTO payment_events(event_id,provider_order_id,event_type,created_at) VALUES(?,?,?,?)",
      )
      .bind(eventId, order.provider_order_id, eventType, time),
    db
      .prepare(
        "UPDATE payment_orders SET status='paid',paid_at=? WHERE id=? AND provider_order_id=? AND status='created' AND changes()=1",
      )
      .bind(time, order.id, order.provider_order_id),
    db
      .prepare("UPDATE users SET credits=credits+? WHERE id=? AND changes()=1")
      .bind(order.credits, order.user_id),
    db
      .prepare(
        "INSERT INTO credit_ledger(id,user_id,delta,reason,reference_id,created_at) SELECT ?,?,?,?, ?,? WHERE changes()=1",
      )
      .bind(crypto.randomUUID(), order.user_id, order.credits, "razorpay_purchase", order.id, time),
  ]);
  return (results[1]?.meta?.changes ?? 0) === 1;
}

async function verifyPayment(
  env: TeeruWorkerEnv,
  orderId: string,
  paymentId: string,
  signature: string,
) {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET)
    throw new Error("Payments are not configured yet.");
  const expected = await hmac(env.RAZORPAY_KEY_SECRET, orderId + "|" + paymentId);
  if (!constantTimeEqual(expected, signature))
    throw new Error("Payment confirmation could not be verified.");
  const auth = btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET);
  const response = await fetch(
    "https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId),
    {
      headers: { authorization: "Basic " + auth },
    },
  );
  if (!response.ok)
    throw new Error("Payment is still being confirmed. Please refresh your balance shortly.");
  const payment = (await response.json()) as {
    order_id?: string;
    amount?: number;
    currency?: string;
    status?: string;
  };
  return payment;
}

async function handleBilling(
  request: Request,
  env: TeeruWorkerEnv,
  db: D1Database,
  path: string,
): Promise<Response | null> {
  if (path === "/api/teeru/billing/packs" && request.method === "GET") {
    return json({
      packs: parsePacks(env),
      enabled: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && parsePacks(env).length),
    });
  }
  if (path === "/api/teeru/billing/order" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET)
      return json({ error: "Paid preview packs are not available yet." }, 503);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in to buy preview credits." }, 401);
    const body = await readJson(request, 16_000);
    const pack = parsePacks(env).find((p) => p.id === body.packId);
    if (!pack) return json({ error: "This credit pack is not available." }, 400);
    const internalId = crypto.randomUUID();
    const receipt = "teeru_" + randomToken(8).slice(0, 16);
    const auth = btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET);
    const gateway = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { authorization: "Basic " + auth, "content-type": "application/json" },
      body: JSON.stringify({
        amount: pack.amountPaise,
        currency: pack.currency,
        receipt,
        notes: { teeru_order_id: internalId, teeru_user_id: user.id, pack_id: pack.id },
      }),
    });
    if (!gateway.ok)
      return json({ error: "Could not start payment. Please try again later." }, 502);
    const created = (await gateway.json()) as { id?: string; amount?: number; currency?: string };
    if (!created.id || created.amount !== pack.amountPaise || created.currency !== "INR")
      return json({ error: "Payment setup returned an invalid order." }, 502);
    await db
      .prepare(
        "INSERT INTO payment_orders(id,user_id,provider_order_id,pack_id,amount_paise,currency,credits,status,created_at) VALUES(?,?,?,?,?,?,?,'created',?)",
      )
      .bind(
        internalId,
        user.id,
        created.id,
        pack.id,
        pack.amountPaise,
        "INR",
        pack.credits,
        nowIso(),
      )
      .run();
    return json({
      orderId: created.id,
      keyId: env.RAZORPAY_KEY_ID,
      amount: pack.amountPaise,
      currency: "INR",
      name: "Teeru hairstyle preview credits",
      description: pack.name,
    });
  }
  if (path === "/api/teeru/billing/confirm" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in to complete the purchase." }, 401);
    const body = await readJson(request, 16_000);
    if (
      typeof body.orderId !== "string" ||
      typeof body.paymentId !== "string" ||
      typeof body.signature !== "string"
    )
      return json({ error: "Payment confirmation is incomplete." }, 400);
    const order = await db
      .prepare(
        "SELECT id,user_id,provider_order_id,amount_paise,currency,credits FROM payment_orders WHERE provider_order_id=? AND user_id=? AND status='created' LIMIT 1",
      )
      .bind(body.orderId, user.id)
      .first<{
        id: string;
        user_id: string;
        provider_order_id: string;
        amount_paise: number;
        currency: string;
        credits: number;
      }>();
    if (!order) return json({ error: "This payment order is not open." }, 400);
    const payment = await verifyPayment(env, body.orderId, body.paymentId, body.signature);
    if (
      payment.order_id !== order.provider_order_id ||
      payment.amount !== order.amount_paise ||
      payment.currency !== order.currency
    )
      return json({ error: "Payment details do not match the order." }, 400);
    if (payment.status !== "captured")
      return json(
        {
          pending: true,
          error: "Payment is still being confirmed. Refresh your account in a moment.",
        },
        202,
      );
    await settleOrder(db, order, "checkout:" + body.paymentId, "checkout_verified");
    return json({ account: await currentUser(request, db) });
  }
  if (path === "/api/teeru/billing/webhook" && request.method === "POST") {
    if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ error: "Webhook is not configured." }, 503);
    const raw = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    if (!constantTimeEqual(await hmac(env.RAZORPAY_WEBHOOK_SECRET, raw), signature))
      return json({ error: "Invalid webhook signature." }, 401);
    const eventId = request.headers.get("x-razorpay-event-id");
    if (!eventId || eventId.length > 160) return json({ error: "Missing payment event ID." }, 400);
    const payload = JSON.parse(raw) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            currency?: string;
            status?: string;
          };
        };
      };
    };
    if (payload.event !== "payment.captured") return json({ received: true });
    const payment = payload.payload?.payment?.entity;
    if (!payment?.id || !payment.order_id || payment.status !== "captured")
      return json({ error: "Incomplete captured payment event." }, 400);
    const order = await db
      .prepare(
        "SELECT id,user_id,provider_order_id,amount_paise,currency,credits FROM payment_orders WHERE provider_order_id=? AND status='created' LIMIT 1",
      )
      .bind(payment.order_id)
      .first<{
        id: string;
        user_id: string;
        provider_order_id: string;
        amount_paise: number;
        currency: string;
        credits: number;
      }>();
    if (!order) return json({ received: true });
    if (payment.amount !== order.amount_paise || payment.currency !== order.currency)
      return json({ error: "Captured payment amount does not match." }, 400);
    await settleOrder(db, order, eventId, "payment.captured");
    return json({ received: true });
  }
  return null;
}

async function handleTeeruApiCore(
  request: Request,
  env?: TeeruWorkerEnv,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/teeru/") && !url.pathname.startsWith("/api/v1/")) return null;
  const path = url.pathname;
  if (request.method === "OPTIONS")
    return new Response(null, {
      status: 204,
      headers: { allow: "GET,POST,OPTIONS", "cache-control": "no-store" },
    });
  const actualEnv = env || (globalThis as any).__CLOUDFLARE_ENV__;
  const db = getDb(actualEnv);

  const ownerBusiness = async (user: SessionUser) =>
    db
      .prepare(
        "SELECT id,name,status FROM businesses WHERE owner_user_id=? ORDER BY created_at DESC LIMIT 1",
      )
      .bind(user.id)
      .first<{ id: string; name: string; status: string }>();
  const requireOwner = async () => {
    const user = await currentUser(request, db);
    if (!user || user.role !== "salon_owner")
      return {
        user: null,
        business: null,
        response: json({ error: "Salon owner access required." }, 403),
      };
    const business = await ownerBusiness(user);
    if (!business)
      return {
        user: null,
        business: null,
        response: json({ error: "Salon profile not found." }, 404),
      };
    return { user, business, response: null };
  };
  const ownerPlatform = async (): Promise<Response | null> => {
    if (!path.startsWith("/api/teeru/owner/") && !path.startsWith("/api/teeru/admin/owner/"))
      return null;
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    if (path === "/api/teeru/owner/branches" && request.method === "GET") {
      const access = await requireOwner();
      if (access.response) return access.response;
      const rows = await db
        .prepare(
          "SELECT id,name,address,locality,phone,hours,status,created_at AS createdAt FROM branches WHERE business_id=? ORDER BY created_at",
        )
        .bind(access.business!.id)
        .all();
      return json({ branches: rows.results ?? [] });
    }
    if (path === "/api/teeru/owner/branches" && request.method === "POST") {
      const access = await requireOwner();
      if (access.response) return access.response;
      const body = await readJson(request, 32_000);
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const address = typeof body.address === "string" ? body.address.trim() : "";
      const locality = typeof body.locality === "string" ? body.locality.trim() : "";
      const phone = typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";
      if (name.length < 2 || address.length < 5 || locality.length < 2 || !/^\d{10}$/.test(phone))
        return json(
          { error: "Branch name, address, locality and a valid 10-digit phone are required." },
          400,
        );
      const id = crypto.randomUUID();
      const time = nowIso();
      await db
        .prepare(
          "INSERT INTO branches(id,business_id,name,address,locality,phone,hours,tags,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'[]','pending',?,?)",
        )
        .bind(
          id,
          access.business!.id,
          name,
          address,
          locality,
          phone,
          typeof body.hours === "string" ? body.hours : "[]",
          time,
          time,
        )
        .run();
      return json({ branch: { id, name, address, locality, phone, status: "pending" } }, 201);
    }
    if (path === "/api/teeru/owner/sales" && request.method === "GET") {
      const access = await requireOwner();
      if (access.response) return access.response;
      const query = new URL(request.url).searchParams;
      const from = query.get("from") ?? "0000-01-01";
      const to = query.get("to") ?? "9999-12-31";
      const summary = await db
        .prepare(
          "SELECT source,COUNT(*) AS count,COALESCE(SUM(CASE WHEN status='completed' THEN amount_minor ELSE -amount_minor END),0) AS amountMinor FROM sales_transactions WHERE business_id=? AND transaction_date BETWEEN ? AND ? GROUP BY source",
        )
        .bind(access.business!.id, from, to)
        .all<any>();
      const rows = await db
        .prepare(
          "SELECT id,branch_id AS branchId,booking_id AS bookingId,source,status,description,amount_minor AS amountMinor,gross_amount_minor AS grossAmountMinor,discount_minor AS discountMinor,payment_method AS paymentMethod,customer_type AS customerType,staff_name AS staffName,quantity,notes,receipt_reference AS receiptReference,void_reason AS voidReason,transaction_date AS transactionDate,created_at AS createdAt FROM sales_transactions WHERE business_id=? AND transaction_date BETWEEN ? AND ? ORDER BY transaction_date DESC,created_at DESC LIMIT 200",
        )
        .bind(access.business!.id, from, to)
        .all();
      return json({ sales: rows.results ?? [], summary: summary.results ?? [] });
    }
    if (path === "/api/teeru/owner/sales" && request.method === "POST") {
      const access = await requireOwner();
      if (access.response) return access.response;
      const body = await readJson(request, 16_000);
      const branchId = typeof body.branchId === "string" ? body.branchId : "";
      const description = typeof body.description === "string" ? body.description.trim() : "";
      const grossAmountMinor = Number(body.grossAmountMinor ?? body.amountMinor);
      const discountMinor = Number(body.discountMinor ?? 0);
      const amountMinor = grossAmountMinor - discountMinor;
      const quantity = Number(body.quantity ?? 1);
      const date = typeof body.transactionDate === "string" ? body.transactionDate : "";
      const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod : "other";
      const customerType = typeof body.customerType === "string" ? body.customerType : "unknown";
      const staffName = typeof body.staffName === "string" ? body.staffName.trim() : "";
      const notes = typeof body.notes === "string" ? body.notes.trim() : "";
      const receiptReference =
        typeof body.receiptReference === "string" ? body.receiptReference.trim() : "";
      const branch = await db
        .prepare("SELECT id FROM branches WHERE id=? AND business_id=? LIMIT 1")
        .bind(branchId, access.business!.id)
        .first();
      if (
        !branch ||
        !description ||
        !Number.isInteger(grossAmountMinor) ||
        grossAmountMinor < 0 ||
        !Number.isInteger(discountMinor) ||
        discountMinor < 0 ||
        discountMinor > grossAmountMinor ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !["cash", "upi", "card", "other"].includes(paymentMethod) ||
        !["walk_in", "existing", "unknown"].includes(customerType) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
      )
        return json(
          {
            error:
              "Enter a valid branch, date, description, quantity, amount, discount, payment method and customer type.",
          },
          400,
        );
      const id = crypto.randomUUID();
      await db
        .prepare(
          "INSERT INTO sales_transactions (id,business_id,branch_id,source,status,description,amount_minor,gross_amount_minor,discount_minor,payment_method,customer_type,staff_name,quantity,notes,receipt_reference,transaction_date,created_by) VALUES (?,?,?,'offline','completed',?,?,?,?,?,?,?,?,?,?,?,?)",
        )
        .bind(
          id,
          access.business!.id,
          branchId,
          description,
          amountMinor,
          grossAmountMinor,
          discountMinor,
          paymentMethod,
          customerType,
          staffName,
          quantity,
          notes,
          receiptReference,
          date,
          access.user!.id,
        )
        .run();
      return json(
        {
          sale: {
            id,
            source: "offline",
            amountMinor,
            grossAmountMinor,
            discountMinor,
            transactionDate: date,
          },
        },
        201,
      );
    }
    const saleMatch = path.match(/^\/api\/teeru\/owner\/sales\/([^/]+)$/);
    if (saleMatch && (request.method === "PATCH" || request.method === "DELETE")) {
      const access = await requireOwner();
      if (access.response) return access.response;
      const sale = await db
        .prepare(
          "SELECT id FROM sales_transactions WHERE id=? AND business_id=? AND source='offline' LIMIT 1",
        )
        .bind(saleMatch[1], access.business!.id)
        .first();
      if (!sale) return json({ error: "Offline sale not found." }, 404);
      if (request.method === "DELETE") {
        const body = await readJson(request, 8_000);
        const reason = typeof body.reason === "string" ? body.reason.trim() : "";
        if (reason.length < 3) return json({ error: "A void reason is required." }, 400);
        await db
          .prepare(
            "UPDATE sales_transactions SET status='voided',void_reason=?,updated_at=? WHERE id=? AND business_id=?",
          )
          .bind(reason, nowIso(), saleMatch[1], access.business!.id)
          .run();
        return json({ ok: true, status: "voided" });
      }
      const body = await readJson(request, 16_000);
      const gross = Number(body.grossAmountMinor);
      const discount = Number(body.discountMinor ?? 0);
      const amount = gross - discount;
      if (
        !Number.isInteger(gross) ||
        gross < 0 ||
        !Number.isInteger(discount) ||
        discount < 0 ||
        discount > gross
      )
        return json({ error: "Gross amount and discount are invalid." }, 400);
      await db
        .prepare(
          "UPDATE sales_transactions SET description=?,gross_amount_minor=?,discount_minor=?,amount_minor=?,payment_method=?,customer_type=?,staff_name=?,quantity=?,notes=?,receipt_reference=?,updated_at=? WHERE id=? AND business_id=?",
        )
        .bind(
          String(body.description ?? "").trim(),
          gross,
          discount,
          amount,
          String(body.paymentMethod ?? "other"),
          String(body.customerType ?? "unknown"),
          String(body.staffName ?? ""),
          Number(body.quantity ?? 1),
          String(body.notes ?? ""),
          String(body.receiptReference ?? ""),
          nowIso(),
          saleMatch[1],
          access.business!.id,
        )
        .run();
      return json({ ok: true });
    }
    if (path === "/api/teeru/owner/ai-credits" && request.method === "GET") {
      const access = await requireOwner();
      if (access.response) return access.response;
      await db
        .prepare("INSERT OR IGNORE INTO owner_ai_wallets(business_id) VALUES(?)")
        .bind(access.business!.id)
        .run();
      const wallet = await db
        .prepare("SELECT balance,updated_at AS updatedAt FROM owner_ai_wallets WHERE business_id=?")
        .bind(access.business!.id)
        .first();
      const ledger = await db
        .prepare(
          "SELECT delta,reason,note,created_at AS createdAt FROM owner_ai_credit_ledger WHERE business_id=? ORDER BY created_at DESC LIMIT 50",
        )
        .bind(access.business!.id)
        .all();
      return json({ wallet, ledger: ledger.results ?? [], rule: "1 credit = 1 generated image" });
    }
    if (path === "/api/teeru/admin/owner/ai-credits" && request.method === "POST") {
      const admin = await currentUser(request, db);
      if (!admin || admin.role !== "admin") return json({ error: "Admin access required." }, 403);
      const body = await readJson(request, 16_000);
      let businessId = typeof body.businessId === "string" ? body.businessId : "";
      const ownerUserId = typeof body.ownerUserId === "string" ? body.ownerUserId : "";
      const delta = Number(body.delta);
      const note = typeof body.note === "string" ? body.note.trim() : "";
      if (!businessId && ownerUserId) {
        const owned = await db
          .prepare("SELECT id FROM businesses WHERE owner_user_id=? LIMIT 1")
          .bind(ownerUserId)
          .first<{ id: string }>();
        businessId = owned?.id ?? "";
      }
      if (!businessId || !Number.isInteger(delta) || delta <= 0 || delta > 10000 || !note)
        return json(
          { error: "businessId or ownerUserId, positive delta and allocation note are required." },
          400,
        );
      let business = await db
        .prepare("SELECT id FROM businesses WHERE id=? LIMIT 1")
        .bind(businessId)
        .first<{ id: string }>();
      if (!business)
        business = await db
          .prepare("SELECT id FROM businesses WHERE owner_user_id=? LIMIT 1")
          .bind(businessId)
          .first<{ id: string }>();
      if (!business) return json({ error: "Business not found." }, 404);
      businessId = business.id;
      const id = crypto.randomUUID();
      await db
        .prepare("INSERT OR IGNORE INTO owner_ai_wallets(business_id) VALUES(?)")
        .bind(businessId)
        .run();
      await db.batch([
        db
          .prepare("UPDATE owner_ai_wallets SET balance=balance+?,updated_at=? WHERE business_id=?")
          .bind(delta, nowIso(), businessId),
        db
          .prepare(
            "INSERT INTO owner_ai_credit_ledger(id,business_id,delta,reason,note,actor_user_id) VALUES(?,?,?,'admin_allocation',?,?)",
          )
          .bind(id, businessId, delta, note, admin.id),
      ]);
      return json({ allocated: delta, businessId });
    }
    if (path === "/api/teeru/admin/sales" && request.method === "GET") {
      const admin = await currentUser(request, db);
      if (!admin || admin.role !== "admin") return json({ error: "Admin access required." }, 403);
      const query = new URL(request.url).searchParams;
      const from = query.get("from") ?? "0000-01-01";
      const to = query.get("to") ?? "9999-12-31";
      const summary = await db
        .prepare(
          "SELECT source,COUNT(*) AS count,COALESCE(SUM(CASE WHEN status='completed' THEN amount_minor ELSE -amount_minor END),0) AS amountMinor FROM sales_transactions WHERE transaction_date BETWEEN ? AND ? GROUP BY source",
        )
        .bind(from, to)
        .all();
      const rows = await db
        .prepare(
          "SELECT s.id,s.source,s.status,s.description,s.amount_minor AS amountMinor,s.transaction_date AS transactionDate,b.name AS salonName,br.name AS branchName FROM sales_transactions s JOIN businesses b ON b.id=s.business_id JOIN branches br ON br.id=s.branch_id WHERE s.transaction_date BETWEEN ? AND ? ORDER BY s.transaction_date DESC,s.created_at DESC LIMIT 500",
        )
        .bind(from, to)
        .all();
      return json({ sales: rows.results ?? [], summary: summary.results ?? [] });
    }
    return null;
  };
  const platformResponse = await ownerPlatform();
  if (platformResponse) return platformResponse;
  // Public directory: only approved salons are visible to customers.
  if (
    (path === "/api/v1/salons/nearby" || path === "/api/teeru/salons/nearby") &&
    request.method === "GET"
  ) {
    const params = new URL(request.url).searchParams;
    const lat = Number(params.get("lat"));
    const lng = Number(params.get("lng"));
    const radiusKm = Math.min(Math.max(Number(params.get("radiusKm") ?? 5) || 5, 1), 100);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    )
      return json({ error: "Valid lat and lng are required." }, 400);
    // Use the existing profile coordinate columns so discovery remains available
    // while the optional location migration is being rolled out to D1.
    const rows = await db
      .prepare(
        `
      SELECT b.id,b.name,b.status,b.updated_at,br.id AS branch_id,
        p.address,p.city,COALESCE(NULLIF(p.locality,''),br.locality) AS locality,p.pin_code,
        p.contact_phone,p.type,p.latitude AS lat,p.longitude AS lng,
        (SELECT json_group_array(json_object('day',h.day,'is_open',h.is_open,'opens_at',h.opens_at,'closes_at',h.closes_at)) FROM business_hours h WHERE h.business_id=b.id) AS hours_json,
        (SELECT json_group_array(json_object('name',s.name,'role',s.role,'phone',s.phone)) FROM business_staff s WHERE s.business_id=b.id) AS staff_json,
        (SELECT json_group_array(json_object('id',sv.id,'branch_id',sv.branch_id,'name',sv.name,'price_minor',sv.price_minor,'duration_minutes',sv.duration_minutes)) FROM branches service_br JOIN services sv ON sv.branch_id=service_br.id AND sv.status='active' WHERE service_br.business_id=b.id) AS services_json
      FROM businesses b LEFT JOIN branches br ON br.business_id=b.id LEFT JOIN business_profiles p ON p.business_id=b.id
      WHERE b.status='approved' AND COALESCE(p.is_live,1)=1 AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
    `,
      )
      .all<any>();
    const mapped = (rows.results ?? [])
      .map((salon: any) => ({
        ...salon,
        holidays: [],
        hours: salon.hours_json ? JSON.parse(salon.hours_json) : [],
        staff: salon.staff_json ? JSON.parse(salon.staff_json) : [],
        services: salon.services_json ? JSON.parse(salon.services_json) : [],
        distanceKm: haversineKm({ lat, lng }, { lat: Number(salon.lat), lng: Number(salon.lng) }),
      }))
      .sort((a: any, b: any) => a.distanceKm - b.distanceKm);
    const inRadius = mapped.filter((salon: any) => salon.distanceKm <= radiusKm);
    const fallback = inRadius.length === 0 && mapped.length > 0;
    const selected = (fallback ? mapped.slice(0, 3) : inRadius).map((salon: any) => ({
      ...salon,
      distanceKm: Math.round(salon.distanceKm * 10) / 10,
    }));
    return json({ salons: selected, radiusKm, requestedRadiusKm: radiusKm, fallback });
  }
  if (path === "/api/teeru/salons" && request.method === "GET") {
    const rows = await db
      .prepare(
        `SELECT b.id, b.name, b.status, b.updated_at, br.id AS branch_id, p.address, p.city, COALESCE(NULLIF(p.locality,''), br.locality) AS locality, p.pin_code, p.contact_phone, p.holidays_json, p.type,
        (SELECT json_group_array(json_object('day', h.day, 'is_open', h.is_open, 'opens_at', h.opens_at, 'closes_at', h.closes_at)) FROM business_hours h WHERE h.business_id=b.id) AS hours_json,
        (SELECT json_group_array(json_object('name', s.name, 'role', s.role, 'phone', s.phone)) FROM business_staff s WHERE s.business_id=b.id) AS staff_json,
        (SELECT json_group_array(json_object('id', sv.id, 'branch_id', sv.branch_id, 'name', sv.name, 'price_minor', sv.price_minor, 'duration_minutes', sv.duration_minutes)) FROM branches br JOIN services sv ON sv.branch_id=br.id AND sv.status='active' WHERE br.business_id=b.id) AS services_json
       FROM businesses b LEFT JOIN branches br ON br.business_id=b.id LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status='approved' AND COALESCE(p.is_live,1)=1 ORDER BY b.updated_at DESC`,
      )
      .all<any>();
    const salons = (rows.results ?? []).map((row: any) => ({
      ...row,
      holidays: row.holidays_json ? JSON.parse(row.holidays_json) : [],
      hours: row.hours_json ? JSON.parse(row.hours_json) : [],
      staff: row.staff_json ? JSON.parse(row.staff_json) : [],
      services: row.services_json ? JSON.parse(row.services_json) : [],
    }));
    return json({ salons });
  }

  // Owner salon profile API: server-backed onboarding data.
  if (
    path === "/api/teeru/owner/salon" &&
    (request.method === "GET" || request.method === "PUT" || request.method === "PATCH")
  ) {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user || (user.role !== "salon_owner" && user.role !== "admin"))
      return json({ error: "Salon owner access required." }, 403);
    let business = await db
      .prepare(
        "SELECT id, name, status, rejection_reason, created_at, updated_at FROM businesses WHERE owner_user_id=? ORDER BY created_at DESC LIMIT 1",
      )
      .bind(user.id)
      .first<any>();
    if (request.method === "GET") {
      if (!business) return json({ salon: null });
      const profile = await db
        .prepare(
          "SELECT contact_phone,address,city,locality,pin_code,trade_licence,trade_licence_document,gstin,image_url,type,holidays_json,location_url,latitude,longitude,is_live,updated_at FROM business_profiles WHERE business_id=?",
        )
        .bind(business.id)
        .first<any>();
      const hours = await db
        .prepare(
          "SELECT day,is_open,opens_at,closes_at FROM business_hours WHERE business_id=? ORDER BY day",
        )
        .bind(business.id)
        .all<any>();
      const staff = await db
        .prepare(
          "SELECT id,name,role,phone,availability,profile_consent,photo_consent FROM business_staff WHERE business_id=? ORDER BY created_at",
        )
        .bind(business.id)
        .all<any>();
      const branch = await db
        .prepare("SELECT id,locality FROM branches WHERE business_id=? ORDER BY created_at LIMIT 1")
        .bind(business.id)
        .first<any>();
      const services = branch
        ? await db
            .prepare(
              "SELECT name,price_minor,duration_minutes FROM services WHERE branch_id=? AND status='active' ORDER BY created_at",
            )
            .bind(branch.id)
            .all<any>()
        : { results: [] };
      return json({
        salon: {
          ...business,
          ...(profile ?? {}),
          branchId: branch?.id ?? null,
          holidays: profile?.holidays_json ? JSON.parse(profile.holidays_json) : [],
          hours: hours.results ?? [],
          employees: (staff.results ?? []).map((s: any) => ({
            ...s,
            profileConsent: Boolean(s.profile_consent),
            photoConsent: Boolean(s.photo_consent),
          })),
          services: (services.results ?? []).map((s: any) => ({
            name: s.name,
            price: String((s.price_minor ?? 0) / 100),
            duration: String(s.duration_minutes ?? 30),
          })),
          locality: profile?.locality ?? branch?.locality ?? "",
        },
      });
    }
    if (request.method === "PATCH") {
      if (!business) return json({ error: "Salon profile not found." }, 404);
      const settings = await readJson(request, 16_000);
      const locationUrl =
        typeof settings.locationUrl === "string" ? settings.locationUrl.trim() : "";
      const isLive = settings.isLive === true ? 1 : 0;
      console.log("[api] PATCH salon received", {
        locationUrl,
        isLive: Boolean(isLive),
        businessId: business.id,
      });
      if (locationUrl && !/^https:\/\/(www\.)?google\.[^/]+\/maps\//i.test(locationUrl))
        return json({ error: "Use a valid Google Maps URL." }, 400);
      await db
        .prepare(
          "UPDATE business_profiles SET location_url=?,is_live=?,updated_at=? WHERE business_id=?",
        )
        .bind(locationUrl, isLive, nowIso(), business.id)
        .run();
      console.log("[api] PATCH salon database update completed", { businessId: business.id });
      return json({ saved: true, locationUrl, isLive: Boolean(isLive) });
    }
    const body = await readJson(request, 10 * 1024 * 1024);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const contactPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const locality = typeof body.locality === "string" ? body.locality.trim() : "";
    const pinCode = typeof body.pinCode === "string" ? body.pinCode.trim() : "";
    const tradeLicence = typeof body.tradeLicence === "string" ? body.tradeLicence.trim() : "";
    const tradeLicenceDocument =
      typeof body.tradeLicenceDocument === "string"
        ? body.tradeLicenceDocument.trim()
        : tradeLicence;
    const gstin = typeof body.gstin === "string" ? body.gstin.trim() : "";
    const imageUrl =
      typeof (body.coverImageUrl ?? body.imageUrl) === "string"
        ? String(body.coverImageUrl ?? body.imageUrl).trim()
        : "";
    const type = typeof body.type === "string" ? body.type.trim() : "";
    const locationUrl = typeof body.locationUrl === "string" ? body.locationUrl.trim() : "";
    const latitude =
      body.latitude === undefined || body.latitude === null || body.latitude === ""
        ? null
        : Number(body.latitude);
    const longitude =
      body.longitude === undefined || body.longitude === null || body.longitude === ""
        ? null
        : Number(body.longitude);
    const isLive = body.isLive === false || body.isLive === 0 ? 0 : 1;
    const holidayInput = Array.isArray(body.holidays) ? body.holidays : [];
    if (
      holidayInput.some(
        (v: unknown) =>
          typeof v !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ||
          Number.isNaN(Date.parse(v.trim() + "T00:00:00Z")),
      )
    )
      return json({ error: "Use valid holiday dates in YYYY-MM-DD format." }, 400);
    const holidays = holidayInput
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim())
      .slice(0, 50);
    const hours = Array.isArray(body.hours) ? body.hours : [];
    const employees = Array.isArray(body.employees) ? body.employees : [];
    const services = Array.isArray(body.services) ? body.services : [];
    if (
      name.length < 2 ||
      name.length > 120 ||
      !/^\+?[0-9 ()-]{7,24}$/.test(contactPhone) ||
      address.length < 5 ||
      address.length > 300 ||
      city.length < 2 ||
      city.length > 80 ||
      locality.length < 2 ||
      !/^\d{6}$/.test(pinCode) ||
      !tradeLicence ||
      !tradeLicenceDocument
    )
      return json(
        {
          error:
            "Enter valid shop, contact, address, city, locality, PIN, and trade licence details.",
        },
        400,
      );
    if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin))
      return json({ error: "Enter a valid GSTIN." }, 400);
    if (locationUrl && !/^https:\/\/(www\.)?google\.[^/]+\/maps\//i.test(locationUrl))
      return json({ error: "Use a valid Google Maps URL." }, 400);
    if (
      (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
      (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))
    )
      return json({ error: "Enter valid map coordinates." }, 400);
    const validDays = new Set([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
    const normalizedHours = hours
      .filter((h: any) => h && validDays.has(h.day))
      .map((h: any) => ({
        day: h.day,
        is_open: h.open ? 1 : 0,
        opens_at: h.open && /^\d{2}:\d{2}$/.test(h.from ?? "") ? h.from : null,
        closes_at: h.open && /^\d{2}:\d{2}$/.test(h.to ?? "") ? h.to : null,
      }));
    if (
      normalizedHours.length !== 7 ||
      normalizedHours.some((h: any) => h.is_open && (!h.opens_at || !h.closes_at))
    )
      return json({ error: "Provide opening hours for all seven days." }, 400);
    const normalizedStaff = employees
      .filter((e: any) => e && typeof e.name === "string" && e.name.trim())
      .slice(0, 50)
      .map((e: any) => ({
        name: e.name.trim().slice(0, 120),
        role: typeof e.role === "string" ? e.role.trim().slice(0, 80) : "Stylist",
        phone: typeof e.phone === "string" ? e.phone.replace(/\D/g, "").slice(0, 10) : "",
        availability: typeof e.availability === "string" ? e.availability.trim().slice(0, 120) : "",
        profile_consent: e.profileConsent === true ? 1 : 0,
        photo_consent: e.photoConsent === true ? 1 : 0,
      }));
    if (normalizedStaff.some((e: any) => e.phone && !/^\d{10}$/.test(e.phone)))
      return json({ error: "Employee phone numbers must contain 10 digits." }, 400);
    const time = nowIso();
    if (!business) {
      business = { id: crypto.randomUUID(), owner_user_id: user.id };
      await db
        .prepare(
          "INSERT INTO businesses(id,owner_user_id,name,status,created_at,updated_at) VALUES(?,?,?,'pending',?,?)",
        )
        .bind(business.id, user.id, name, time, time)
        .run();
    }
    await db
      .prepare(
        "UPDATE businesses SET name=?,status=CASE WHEN status='approved' THEN 'approved' ELSE 'pending' END,rejection_reason=NULL,updated_at=? WHERE id=? AND owner_user_id=?",
      )
      .bind(name, time, business.id, user.id)
      .run();
    const statements: D1Statement[] = [
      db
        .prepare(
          "INSERT INTO business_profiles(business_id,contact_phone,address,city,locality,pin_code,trade_licence,trade_licence_document,gstin,image_url,type,holidays_json,location_url,latitude,longitude,is_live,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(business_id) DO UPDATE SET contact_phone=excluded.contact_phone,address=excluded.address,city=excluded.city,locality=excluded.locality,pin_code=excluded.pin_code,trade_licence=excluded.trade_licence,trade_licence_document=excluded.trade_licence_document,gstin=excluded.gstin,image_url=excluded.image_url,type=excluded.type,holidays_json=excluded.holidays_json,location_url=excluded.location_url,latitude=excluded.latitude,longitude=excluded.longitude,is_live=excluded.is_live,updated_at=excluded.updated_at",
        )
        .bind(
          business.id,
          contactPhone,
          address,
          city,
          locality,
          pinCode,
          tradeLicence,
          tradeLicenceDocument,
          gstin,
          imageUrl,
          type || "Unisex",
          JSON.stringify(holidays),
          locationUrl,
          latitude,
          longitude,
          isLive,
          time,
          time,
        ),
      db.prepare("DELETE FROM business_hours WHERE business_id=?").bind(business.id),
      ...normalizedHours.map((h: any) =>
        db
          .prepare(
            "INSERT INTO business_hours(business_id,day,is_open,opens_at,closes_at) VALUES(?,?,?,?,?)",
          )
          .bind(business.id, h.day, h.is_open, h.opens_at, h.closes_at),
      ),
      db.prepare("DELETE FROM business_staff WHERE business_id=?").bind(business.id),
      ...normalizedStaff.map((e: any) =>
        db
          .prepare(
            "INSERT INTO business_staff(id,business_id,name,role,phone,availability,profile_consent,photo_consent,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
          )
          .bind(
            crypto.randomUUID(),
            business.id,
            e.name,
            e.role,
            e.phone,
            e.availability,
            e.profile_consent,
            e.photo_consent,
            time,
            time,
          ),
      ),
    ];
    await db.batch(statements);
    const branchId = crypto.randomUUID();
    const existingBranch = await db
      .prepare("SELECT id FROM branches WHERE business_id=? ORDER BY created_at LIMIT 1")
      .bind(business.id)
      .first<any>();
    const activeBranchId = existingBranch?.id ?? branchId;
    await db
      .prepare(
        "INSERT INTO branches(id,business_id,name,address,locality,phone,hours,tags,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,address=excluded.address,locality=excluded.locality,phone=excluded.phone,hours=excluded.hours,tags=excluded.tags,status=excluded.status,updated_at=excluded.updated_at",
      )
      .bind(
        activeBranchId,
        business.id,
        name,
        address,
        locality,
        contactPhone,
        JSON.stringify(normalizedHours),
        JSON.stringify([typeof body.type === "string" ? body.type : "", locality].filter(Boolean)),
        business.status === "approved" ? "approved" : "pending",
        time,
        time,
      )
      .run();
    await db
      .prepare(
        "INSERT INTO members(user_id,business_id,branch_id,role) VALUES(?,?,?,'owner') ON CONFLICT(user_id,business_id) DO UPDATE SET branch_id=excluded.branch_id,role='owner'",
      )
      .bind(user.id, business.id, activeBranchId)
      .run();
    await db.prepare("DELETE FROM services WHERE branch_id=?").bind(activeBranchId).run();
    for (const service of services.slice(0, 100)) {
      if (!service || typeof service.name !== "string" || !service.name.trim()) continue;
      const priceMinor = Math.max(0, Math.round(Number(service.price) * 100) || 0);
      const duration = Math.min(480, Math.max(5, Number(service.duration) || 30));
      await db
        .prepare(
          "INSERT INTO services(id,branch_id,name,description,price_minor,duration_minutes,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)",
        )
        .bind(
          crypto.randomUUID(),
          activeBranchId,
          service.name.trim().slice(0, 120),
          "",
          priceMinor,
          duration,
          "active",
          time,
          time,
        )
        .run();
    }
    return json({
      saved: true,
      salon: {
        id: business.id,
        name,
        status: business.status === "approved" ? "approved" : "pending",
        updated_at: time,
      },
    });
  }

  if (
    (path === "/api/teeru/geo/reverse" || path === "/api/v1/geo/reverse") &&
    request.method === "GET"
  ) {
    const requester = request.headers.get("cf-connecting-ip") ?? "anonymous";
    const lastRequest = GEO_RATE.get(requester) ?? 0;
    if (Date.now() - lastRequest < GEO_MIN_INTERVAL)
      return json({ error: "Please wait before trying another location search." }, 429);
    GEO_RATE.set(requester, Date.now());
    const p = new URL(request.url).searchParams;
    const lat = Number(p.get("lat"));
    const lng = Number(p.get("lng"));
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    )
      return json({ error: "Valid lat and lng are required." }, 400);
    const key = `reverse:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    const cached = GEO_CACHE.get(key);
    if (cached && cached.expires > Date.now()) return json(cached.value);
    let response: Response;
    try {
      response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { Accept: "application/json", "User-Agent": "Teeru salon discovery" } },
      );
    } catch {
      return json({ error: "Location lookup is temporarily unavailable. Enter your locality manually." }, 503);
    }
    if (!response.ok) return json({ error: "Location lookup is temporarily unavailable." }, 502);
    const item: any = await response.json();
    const a = item?.address ?? {};
    const payload = {
      location: {
        lat,
        lng,
        label:
          a.suburb || a.neighbourhood || a.village || a.town || a.city_district || a.city || "",
        city: a.city || a.town || a.municipality || a.state_district || "",
        pincode: a.postcode || "",
      },
    };
    GEO_CACHE.set(key, { expires: Date.now() + GEO_CACHE_TTL, value: payload });
    return json(payload);
  }
  if (
    (path === "/api/teeru/geo/search" || path === "/api/v1/geo/search") &&
    request.method === "GET"
  ) {
    const requester = request.headers.get("cf-connecting-ip") ?? "anonymous";
    const lastRequest = GEO_RATE.get(requester) ?? 0;
    if (Date.now() - lastRequest < GEO_MIN_INTERVAL)
      return json({ error: "Please wait before trying another location search." }, 429);
    GEO_RATE.set(requester, Date.now());
    const p = new URL(request.url).searchParams;
    const label = p.get("label")?.trim() ?? "";
    const city = p.get("city")?.trim() ?? "";
    const pincode = p.get("pincode")?.trim() ?? "";
    if (label.length < 2 || city.length < 2)
      return json({ error: "Locality and city are required." }, 400);
    const key = `search:${label.toLowerCase()}:${city.toLowerCase()}:${pincode}`;
    const cached = GEO_CACHE.get(key);
    if (cached && cached.expires > Date.now()) return json(cached.value);
    let response: Response | null = null;
    try {
      response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent([label, city, pincode, "India"].filter(Boolean).join(", "))}`,
        { headers: { Accept: "application/json", "User-Agent": "Teeru salon discovery" } },
      );
    } catch {
      response = null;
    }
    if (!response || !response.ok) {
      const fallback: Record<string, [number, number]> = {
        hyderabad: [17.385, 78.4867],
        bengaluru: [12.9716, 77.5946],
        chennai: [13.0827, 80.2707],
        vijayawada: [16.5062, 80.648],
      };
      const [lat, lng] = fallback[city.toLowerCase()] ?? fallback.hyderabad;
      const payload = { location: { lat, lng, label, city, pincode } };
      GEO_CACHE.set(key, { expires: Date.now() + GEO_CACHE_TTL, value: payload });
      return json(payload);
    }
    if (!response.ok) return json({ error: "Location lookup is temporarily unavailable." }, 502);
    const results: any[] = await response.json();
    const item: any = results[0];
    const a = item?.address ?? {};
    if (!item) return json({ error: "We could not find that locality." }, 404);
    const payload = {
      location: {
        lat: Number(item.lat),
        lng: Number(item.lon),
        label:
          a.suburb || a.neighbourhood || a.village || a.town || a.city_district || a.city || label,
        city: a.city || a.town || a.municipality || a.state_district || city,
        pincode: a.postcode || pincode,
      },
    };
    GEO_CACHE.set(key, { expires: Date.now() + GEO_CACHE_TTL, value: payload });
    return json(payload);
  }
  const bookingResponse = await handleBookingApi(request, actualEnv, db, path);
  if (bookingResponse) return bookingResponse;
  if (
    (path === "/api/v1/users/me/location" || path === "/api/teeru/users/me/location") &&
    request.method === "DELETE"
  ) {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in to remove your location." }, 401);
    await db
      .prepare(
        "UPDATE users SET location_lat=NULL,location_lng=NULL,location_label=NULL,location_city=NULL,location_pincode=NULL,location_source=NULL,location_updated_at=NULL,geohash=NULL WHERE id=?",
      )
      .bind(user.id)
      .run();
    return json({ cleared: true });
  }
  if (
    (path === "/api/v1/users/me/location" || path === "/api/teeru/users/me/location") &&
    request.method === "POST"
  ) {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in to save your location." }, 401);
    const body = await readJson(request, 16_000);
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const source = body.source;
    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    )
      return json({ error: "Enter valid coordinates." }, 400);
    if (source !== "gps" && source !== "manual")
      return json({ error: "Location source must be gps or manual." }, 400);
    const label = typeof body.label === "string" ? body.label.trim().slice(0, 120) : null;
    const city = typeof body.city === "string" ? body.city.trim().slice(0, 80) : null;
    const pincode = typeof body.pincode === "string" ? body.pincode.trim().slice(0, 12) : null;
    await db
      .prepare(
        "UPDATE users SET location_lat=?,location_lng=?,location_label=?,location_city=?,location_pincode=?,location_source=?,location_updated_at=?,geohash=? WHERE id=?",
      )
      .bind(lat, lng, label, city, pincode, source, nowIso(), encodeGeohash(lat, lng), user.id)
      .run();
    return json({ location: { lat, lng, label, city, pincode, source, updatedAt: nowIso() } });
  }
  if (path === "/api/teeru/account" && (request.method === "GET" || request.method === "PUT")) {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in to view your profile." }, 401);
    if (request.method === "PUT") {
      const body = await readJson(request, 16_000);
      const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
      const phone =
        typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(0, 15) : "";
      const city = typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
      if (fullName.length < 2) return json({ error: "Enter your full name." }, 400);
      if (phone && (phone.length < 10 || phone.length > 15))
        return json({ error: "Enter a valid phone number." }, 400);
      // Profile edits are allowed to omit city; retain the existing value instead of
      // silently erasing it when a client sends a partial update.
      await db
        .prepare("UPDATE users SET full_name=?, phone=?, city=? WHERE id=?")
        .bind(fullName, phone || user.phone || null, city || user.city || null, user.id)
        .run();
      return json({ account: await currentUser(request, db) });
    }
    return json({ account: user });
  }
  if (path === "/api/teeru/auth/forgot-password" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const body = await readJson(request, 8_000);
    const email = normalizeEmail(body.email);
    const user = validEmail(email)
      ? await db
          .prepare("SELECT id,email FROM users WHERE email=? LIMIT 1")
          .bind(email)
          .first<{ id: string; email: string }>()
      : null;
    if (user) {
      if (!actualEnv?.BREVO_API_KEY || !actualEnv?.EMAIL_FROM) {
        return json(
          { error: "Password reset email is not configured. Please contact support." },
          503,
        );
      }
      const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      const delivery = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": actualEnv.BREVO_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({
          sender: { email: actualEnv.EMAIL_FROM },
          to: [{ email: user.email }],
          subject: "Your Teeru password reset code",
          htmlContent: `<p>Your Teeru password reset code is:</p><p style="font-size:24px"><strong>${code}</strong></p><p>This code expires in 10 minutes.</p>`,
        }),
      });
      if (!delivery.ok) {
        return json(
          { error: "The reset email could not be delivered. Please try again later." },
          502,
        );
      }
      await db
        .prepare("DELETE FROM password_reset_codes WHERE user_id=? AND used_at IS NULL")
        .bind(user.id)
        .run();
      await db
        .prepare(
          "INSERT INTO password_reset_codes(id,user_id,code_hash,expires_at,created_at) VALUES(?,?,?,?,?)",
        )
        .bind(
          crypto.randomUUID(),
          user.id,
          await hash(code),
          new Date(Date.now() + 10 * 60_000).toISOString(),
          nowIso(),
        )
        .run();
    }
    return json({ message: "If an account exists for this email, a reset code has been sent." });
  }
  if (path === "/api/teeru/auth/reset-password" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const body = await readJson(request, 8_000);
    const email = normalizeEmail(body.email);
    const code = typeof body.code === "string" ? body.code : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (
      !validEmail(email) ||
      !/^\d{6}$/.test(code) ||
      password.length < 12 ||
      password.length > 128
    )
      return json({ error: "Invalid reset request." }, 400);
    const user = await db
      .prepare("SELECT id FROM users WHERE email=? LIMIT 1")
      .bind(email)
      .first<{ id: string }>();
    const token = user
      ? await db
          .prepare(
            "SELECT id,code_hash,expires_at FROM password_reset_codes WHERE user_id=? AND used_at IS NULL ORDER BY created_at DESC LIMIT 1",
          )
          .bind(user.id)
          .first<{ id: string; code_hash: string; expires_at: string }>()
      : null;
    if (
      !user ||
      !token ||
      new Date(token.expires_at).getTime() < Date.now() ||
      !(await constantTimeEqual(await hash(code), token.code_hash))
    )
      return json({ error: "Invalid or expired reset code." }, 400);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const saltHex = Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
    await db.batch([
      db
        .prepare("UPDATE users SET password_salt=?,password_hash=? WHERE id=?")
        .bind(saltHex, await derivePassword(password, salt), user.id),
      db.prepare("UPDATE password_reset_codes SET used_at=? WHERE id=?").bind(nowIso(), token.id),
      db.prepare("DELETE FROM sessions WHERE user_id=?").bind(user.id),
    ]);
    return json({ ok: true });
  }
  if (path === "/api/teeru/auth/signup" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);

    const body = await readJson(request, 16_000);
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const role = typeof body.role === "string" ? body.role.trim().toLowerCase() : "";
    if (role === "admin")
      return json({ error: "Admin accounts are created by the Teeru team." }, 400);
    if (role !== "customer" && role !== "salon_owner")
      return json({ error: "Choose a valid account type." }, 400);
    if (!validEmail(email)) return json({ error: "Enter a valid email address." }, 400);
    if (password.length < 12 || password.length > 128)
      return json({ error: "Choose a password with at least 12 characters." }, 400);

    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await rateLimit(db, email, ip)))
      return json({ error: "Too many attempts. Please wait 15 minutes and try again." }, 429);

    try {
      const id = crypto.randomUUID();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const saltHex = Array.from(salt, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const passwordHash = await derivePassword(password, salt);
      const finalRole = role as "customer" | "salon_owner";
      const now = new Date().toISOString();

      const fullName = typeof body.name === "string" ? body.name.trim().slice(0, 120) : null;
      const phone =
        typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(0, 15) : null;
      const city = typeof body.city === "string" ? body.city.trim().slice(0, 80) : null;
      await db
        .prepare(
          "INSERT INTO users (id,email,password_salt,password_hash,credits,created_at,role,full_name,phone,city) VALUES (?,?,?,?,1,?,?,?,?,?)",
        )
        .bind(id, email, saltHex, passwordHash, now, finalRole, fullName, phone, city)
        .run();

      const token = await createSession(db, id);
      await db
        .prepare(
          "INSERT INTO credit_ledger(id,user_id,delta,reason,created_at) VALUES(?,?,1,'welcome_credit',?)",
        )
        .bind(crypto.randomUUID(), id, now)
        .run();

      return json(
        {
          account: { id, email, role: finalRole },
          redirectTo: finalRole === "salon_owner" ? "/owner/pending" : "/salons",
        },
        201,
        { "set-cookie": cookie(token, SESSION_TTL, secureCookie(request)) },
      );
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      if (detail.toLowerCase().includes("users.email") || detail.toLowerCase().includes("email")) {
        return json(
          {
            error: "EMAIL_EXISTS",
            details: "This email is already registered. Please sign in instead.",
          },
          409,
        );
      }
      return new Response(
        JSON.stringify({
          error: "SIGNUP_FAILED",
          details: detail,
          stack: err instanceof Error ? err.stack : undefined,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  }

  if (path === "/api/teeru/auth/login" && request.method === "POST") {
    try {
      if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);

      const body = await readJson(request, 16_000);
      const email = normalizeEmail(body.email);
      const password = typeof body.password === "string" ? body.password : "";

      if (!validEmail(email) || password.length > 128) {
        return json({ error: "Email or password is incorrect." }, 400);
      }

      const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
      if (!(await rateLimit(db, email, ip))) {
        return json({ error: "Too many attempts. Please wait 15 minutes and try again." }, 429);
      }

      const row = await db
        .prepare(
          "SELECT id,email,password_salt,password_hash,credits,role,deactivated_at FROM users WHERE email=? LIMIT 1",
        )
        .bind(email)
        .first<UserRow>();

      if (!row) return json({ error: "Email or password is incorrect." }, 401);
      if (row.deactivated_at)
        return json({ error: "This account is deactivated. Contact Teeru support." }, 403);

      const actual = await derivePassword(password, fromHex(row.password_salt));
      if (!constantTimeEqual(actual, row.password_hash)) {
        return json({ error: "Email or password is incorrect." }, 401);
      }

      const token = await createSession(db, row.id);
      const redirectTo =
        row.role === "admin"
          ? "/admin/salons"
          : row.role === "salon_owner"
            ? "/owner/pending"
            : row.role === "customer"
              ? "/salons"
              : "/";

      if (!row.role) {
        console.warn(
          JSON.stringify({
            evt: "auth_unknown_role",
            userId: row.id,
            email: row.email,
          }),
        );
      }

      return json(
        {
          account: {
            id: row.id,
            email: row.email,
            credits: row.credits,
            role: row.role ?? null,
          },
          redirectTo,
        },
        200,
        { "set-cookie": cookie(token, SESSION_TTL, secureCookie(request)) },
      );
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      return new Response(
        JSON.stringify({
          error: "AUTH_ERROR",
          details: err instanceof Error ? err.message : String(err),
        }),
        {
          status: 500,
          headers: { "content-type": "application/json; charset=utf-8" },
        },
      );
    }
  }

  if (path === "/api/teeru/auth/logout" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const token = getCookie(request, SESSION_COOKIE);
    if (token)
      await db
        .prepare("DELETE FROM sessions WHERE token_hash=?")
        .bind(await hash(token))
        .run();
    return json({ account: null }, 200, { "set-cookie": cookie("", 0, secureCookie(request)) });
  }

  // The admin directory renders identity/contact fields, so keep this response
  // contract aligned with the customer profile fields stored on users.
  if (path === "/api/teeru/admin/users" && request.method === "GET") {
    const user = await currentUser(request, db);
    if (!user || user.role !== "admin") return json({ error: "Admin access required." }, 403);
    const role = new URL(request.url).searchParams.get("role");
    const params = new URL(request.url).searchParams;
    const limit = Math.min(Math.max(Number(params.get("limit") ?? 50) || 50, 1), 100);
    const offset = Math.max(Number(params.get("offset") ?? 0) || 0, 0);
    if (role !== "customer" && role !== "salon_owner")
      return json({ error: "A valid account role is required." }, 400);
    const result = await db
      .prepare(
        "SELECT id, email, role, full_name AS name, phone, city, credits, created_at, deactivated_at, deactivation_reason FROM users WHERE role=? ORDER BY created_at DESC LIMIT ? OFFSET ?",
      )
      .bind(role, limit, offset)
      .all<Record<string, unknown>>();
    return json({ users: result.results ?? [], limit, offset });
  }

  if (path === "/api/teeru/admin/salons" && request.method === "GET") {
    const user = await currentUser(request, db);
    if (!user || user.role !== "admin") return json({ error: "Admin access required." }, 403);
    const status = new URL(request.url).searchParams.get("status") ?? "pending";
    const params = new URL(request.url).searchParams;
    const limit = Math.min(Math.max(Number(params.get("limit") ?? 50) || 50, 1), 100);
    const offset = Math.max(Number(params.get("offset") ?? 0) || 0, 0);
    if (!["pending", "approved", "rejected", "suspended"].includes(status))
      return json({ error: "A valid salon status is required." }, 400);
    const result = await db
      .prepare(
        "SELECT b.id,b.name,b.status,b.created_at,b.rejection_reason,u.email AS owner_email,p.city AS profile_city,p.address,p.contact_phone,p.holidays_json FROM businesses b JOIN users u ON u.id=b.owner_user_id LEFT JOIN business_profiles p ON p.business_id=b.id WHERE b.status=? ORDER BY b.created_at DESC LIMIT ? OFFSET ?",
      )
      .bind(status, limit, offset)
      .all<Record<string, unknown>>();
    return json({ salons: result.results ?? [], limit, offset });
  }

  const salonAction = path.match(
    /^\/api\/teeru\/admin\/salons\/([^/]+)\/(approve|reject|suspend|reinstate)$/,
  );
  if (salonAction && request.method === "POST") {
    const user = await currentUser(request, db);
    if (!user || user.role !== "admin") return json({ error: "Admin access required." }, 403);
    const action = salonAction[2];
    const nextStatus =
      action === "approve" || action === "reinstate"
        ? "approved"
        : action === "reject"
          ? "rejected"
          : "suspended";
    const body = action === "reject" ? await readJson(request, 16_000) : {};
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : null;
    if (action === "reject" && !reason)
      return json({ error: "A rejection reason is required." }, 400);
    const now = nowIso();
    const result = await db
      .prepare(
        "UPDATE businesses SET status=?, rejection_reason=?, reviewed_by=?, reviewed_at=?, updated_at=? WHERE id=?",
      )
      .bind(
        nextStatus,
        nextStatus === "rejected" ? reason : null,
        user.id,
        now,
        now,
        salonAction[1],
      )
      .run();
    if ((result.meta?.changes ?? 0) !== 1) return json({ error: "Salon was not found." }, 404);
    return json({ updated: true, status: nextStatus });
  }

  const accountAction = path.match(
    /^\/api\/teeru\/admin\/users\/([^/]+)\/(deactivate|reactivate)$/,
  );
  if (accountAction && request.method === "POST") {
    const admin = await currentUser(request, db);
    if (!admin || admin.role !== "admin") return json({ error: "Admin access required." }, 403);
    if (accountAction[1] === admin.id)
      return json({ error: "An administrator cannot change their own access." }, 400);
    const target = await db
      .prepare("SELECT id,role FROM users WHERE id=? LIMIT 1")
      .bind(accountAction[1])
      .first<{ id: string; role: string }>();
    if (!target || (target.role !== "customer" && target.role !== "salon_owner"))
      return json({ error: "Only customer or salon-owner accounts can be changed." }, 400);
    const action = accountAction[2];
    const now = nowIso();
    const result =
      action === "deactivate"
        ? await db
            .prepare("UPDATE users SET deactivated_at=?, deactivation_reason=? WHERE id=?")
            .bind(now, "Deactivated by administrator", target.id)
            .run()
        : await db
            .prepare("UPDATE users SET deactivated_at=NULL, deactivation_reason=NULL WHERE id=?")
            .bind(target.id)
            .run();
    if ((result.meta?.changes ?? 0) !== 1) return json({ error: "Account was not changed." }, 409);
    if (action === "deactivate")
      await db.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    return json({ updated: true, deactivated: action === "deactivate" });
  }

  if (path === "/api/teeru/billing/packs" || path.startsWith("/api/teeru/billing/")) {
    const billing = await handleBilling(request, actualEnv, db, path);
    if (billing) return billing;
  }
  if (path === "/api/teeru/preview" && request.method === "POST") {
    if (!safeOrigin(request)) return json({ error: "Request origin is not allowed." }, 403);
    const user = await currentUser(request, db);
    if (!user) return json({ error: "Sign in before generating a preview." }, 401);
    if (!env.FAL_KEY)
      return json(
        { error: "Hairstyle previews are temporarily unavailable while Teeru finishes Fal setup." },
        503,
      );
    const body = await readJson(request);
    const image = typeof body.image === "string" ? body.image : "";
    if (
      !new RegExp(
        "^data:image/(" +
          ALLOWED_MIME.map((m) => m.split("/")[1]).join("|") +
          ");base64,[A-Za-z0-9+/=]+$",
      ).test(image)
    )
      return json({ error: "Upload a JPG, PNG or WebP photo." }, 400);
    if (Math.floor((image.length - image.indexOf(",") - 1) * 0.75) > MAX_IMAGE_BYTES)
      return json({ error: "Photo must be 6 MB or smaller." }, 400);
    const target =
      typeof body.target_hairstyle === "string" &&
      (TARGET_HAIRSTYLES as readonly string[]).includes(body.target_hairstyle)
        ? body.target_hairstyle
        : null;
    const color =
      typeof body.hair_color === "string" &&
      (HAIR_COLORS as readonly string[]).includes(body.hair_color)
        ? body.hair_color
        : null;
    if (!target) return json({ error: "Choose a supported hairstyle." }, 400);
    if (body.audience === "kids" && body.guardianConsent !== true)
      return json({ error: "Parent or guardian consent is required for a child photo." }, 403);
    if (body.audience !== "men" && body.audience !== "women" && body.audience !== "kids")
      return json({ error: "Choose men, women, or kids." }, 400);
    const ip = request.headers.get("cf-connecting-ip") ?? "anon";
    const ipHash = await hash("preview:" + ip);
    const throttle = await db
      .prepare("SELECT COUNT(*) AS n FROM auth_attempts WHERE ip_key=? AND created_at>?")
      .bind(ipHash, Date.now() - 60 * 60 * 1000)
      .first<{ n: number }>();
    if ((throttle?.n ?? 0) >= 30)
      return json({ error: "Preview limit reached. Try again in an hour." }, 429);

    const reservationId = crypto.randomUUID();
    const time = nowIso();
    const reserve = await db.batch([
      db.prepare("UPDATE users SET credits=credits-1 WHERE id=? AND credits>0").bind(user.id),
      db
        .prepare(
          "INSERT INTO preview_reservations(id,user_id,status,created_at,updated_at) SELECT ?,?,'reserved',?,? WHERE changes()=1",
        )
        .bind(reservationId, user.id, time, time),
      db
        .prepare(
          "INSERT INTO credit_ledger(id,user_id,delta,reason,reference_id,created_at) SELECT ?,?,-1,'preview_reserved',?,? WHERE changes()=1",
        )
        .bind(crypto.randomUUID(), user.id, reservationId, time),
      db
        .prepare("INSERT INTO auth_attempts(email_key,ip_key,created_at) VALUES('preview',?,?)")
        .bind(ipHash, Date.now()),
    ]);
    if ((reserve[1]?.meta?.changes ?? 0) !== 1)
      return json(
        { error: "You have no preview credits. Sign in or purchase a credit pack." },
        402,
      );

    const started = Date.now();
    try {
      const [meta, b64] = image.split(",");
      const mime = meta.slice(5, meta.indexOf(";"));
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const { fal } = await import("@fal-ai/client");
      fal.config({ credentials: env.FAL_KEY });
      const imageUrl = await fal.storage.upload(new Blob([bytes], { type: mime }));
      const result = await fal.subscribe(FAL_HAIR_ENDPOINT, {
        input: {
          image_url: imageUrl,
          target_hairstyle: target,
          hair_color: color ?? "natural",
        } as never,
      });
      const outputUrl = (result.data as { images?: { url?: string }[] }).images?.[0]?.url;
      if (!outputUrl) throw new Error("No generated image returned");
      await db
        .prepare(
          "UPDATE preview_reservations SET status='consumed',updated_at=? WHERE id=? AND status='reserved'",
        )
        .bind(nowIso(), reservationId)
        .run();
      console.log(
        JSON.stringify({
          evt: "hair_preview",
          requestId: result.requestId,
          userId: user.id,
          ms: Date.now() - started,
          ok: true,
        }),
      );
      const fresh = await currentUser(request, db);
      return json({ url: outputUrl, requestId: result.requestId, account: fresh });
    } catch (e) {
      const refundTime = nowIso();
      await db.batch([
        db
          .prepare(
            "UPDATE preview_reservations SET status='refunded',updated_at=? WHERE id=? AND status='reserved'",
          )
          .bind(refundTime, reservationId),
        db.prepare("UPDATE users SET credits=credits+1 WHERE id=? AND changes()=1").bind(user.id),
        db
          .prepare(
            "INSERT INTO credit_ledger(id,user_id,delta,reason,reference_id,created_at) SELECT ?,?,1,'preview_refund',?,? WHERE changes()=1",
          )
          .bind(crypto.randomUUID(), user.id, reservationId, refundTime),
      ]);
      console.error(
        JSON.stringify({
          evt: "hair_preview_error",
          userId: user.id,
          ms: Date.now() - started,
          errorType: e instanceof Error ? e.name : "unknown",
        }),
      );
      return json(
        { error: "Preview generation failed. Your credit was returned. Please try again." },
        502,
      );
    }
  }
  return json({ error: "Not found." }, 404);
}

const corsOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    const parsed = new URL(origin);
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    )
      return origin;
  } catch {
    /* ignore malformed origins */
  }
  return origin === "https://teeru-salon-collective.gullapudinagendra.workers.dev" ? origin : null;
};

export async function handleTeeruApi(
  request: Request,
  env?: TeeruWorkerEnv,
): Promise<Response | null> {
  const origin = corsOrigin(request);
  if (request.method === "OPTIONS" && origin) {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "content-type",
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,OPTIONS",
        Vary: "Origin",
      },
    });
  }
  let response: Response | null;
  try {
    response = await handleTeeruApiCore(request, env);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
      const requestId = crypto.randomUUID();
    console.error("TEERU API ERROR", {
        requestId,
      path: new URL(request.url).pathname,
      message,
    });
    response = json(
      {
        error: "API_REQUEST_FAILED",
          requestId,
          ...(corsOrigin(request)?.includes("127.0.0.1") || corsOrigin(request)?.includes("localhost")
            ? { details: message }
            : {}),
      },
      500,
    );
  }
  if (!response || !origin) return response;
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Vary", "Origin");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

