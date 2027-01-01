import { assertTransition, notificationEventFor, type BookingStatus } from "./booking-status";
import { D1Database, SessionUser, json, nowIso, randomToken, hash, readJson, safeOrigin, currentUser } from "./teeru-api.server";

type Env = { TEERU_DB?: D1Database; BREVO_API_KEY?: string; EMAIL_FROM?: string };
const reference = () => "TRU-" + randomToken(8).replace(/[^A-Z0-9]/gi, "").slice(0, 8).toUpperCase();
const dayNames = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function withinOpeningHours(hoursText: string, bookingDate: string, bookingTime: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) return false;
  let hours: unknown;
  try { hours = JSON.parse(hoursText); } catch { return false; }
  if (!Array.isArray(hours)) return false;
  const day = dayNames[new Date(bookingDate + "T12:00:00+05:30").getDay()];
  const row = hours.find((item) => item && typeof item === "object" && (item as any).day === day && (item as any).is_open && (item as any).opens_at && (item as any).closes_at) as any;
  return !!row && bookingTime >= row.opens_at && bookingTime < row.closes_at;
}
const actor = (role: string) => role === "owner" || role === "manager" ? "owner" : "staff";
export const bookingWriteError = (error: unknown) => {
  const detail = error instanceof Error ? error.message.toLowerCase() : String(error ?? "").toLowerCase();
  if (detail.includes("unique") || detail.includes("constraint") || detail.includes("already booked")) {
    return { error: "That time slot is already requested. Choose another time.", status: 409 } as const;
  }
  return { error: "We could not create the booking right now. Please try again.", status: 500 } as const;
};

async function memberFor(db: D1Database, userId: string, branchId: string) {
  return db.prepare("SELECT COALESCE(m.role,'owner') AS role,b.business_id,m.branch_id FROM branches b LEFT JOIN members m ON m.business_id=b.business_id AND m.user_id=? AND (m.branch_id IS NULL OR m.branch_id=b.id) WHERE b.id=? AND b.status='approved' AND (m.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM businesses owner_business WHERE owner_business.id=b.business_id AND owner_business.owner_user_id=?)) LIMIT 1").bind(userId, branchId, userId).first<{role:string;business_id:string;branch_id:string|null}>();
}
async function event(db: D1Database, bookingId: string, fromStatus: string|null, toStatus: string, actorType: string, actorId: string, reason: string|null) {
  await db.prepare("INSERT INTO booking_events(id,booking_id,from_status,to_status,actor_type,actor_id,reason,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),bookingId,fromStatus,toStatus,actorType,actorId,reason,nowIso()).run();
}
async function notify(db: D1Database, env: Env, bookingId: string, ev: string, recipient: string, payload: Record<string,unknown> = {}) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO notifications(id,booking_id,event,channel,recipient,payload_json,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,bookingId,ev,"email",recipient,JSON.stringify(payload),nowIso()).run();
  if (!env.BREVO_API_KEY || !env.EMAIL_FROM) return;
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json" }, body: JSON.stringify({ sender: { email: env.EMAIL_FROM }, to: [{ email: recipient }], subject: `Teeru booking update - ${ev.replaceAll("_", " ")}`, htmlContent: `<p>Your Teeru booking has an update.</p><p>Booking ID: ${bookingId}</p><p>Status: ${ev.replaceAll("_", " ")}</p>${payload.completionCode ? `<p>Completion code: <strong>${String(payload.completionCode)}</strong></p>` : ""}` }) });
    await db.prepare("UPDATE notifications SET status=? WHERE id=?").bind(response.ok ? "sent" : "failed", id).run();
  } catch { await db.prepare("UPDATE notifications SET status='failed' WHERE id=?").bind(id).run(); }
}
async function transition(db: D1Database, env: Env, booking: {id:string;status:BookingStatus;customer_user_id:string;branch_id:string;reference:string}, to: BookingStatus, actorType: string, actorId: string, reason: string|null, completionCode?: string) {
  assertTransition(booking.status, to);
  const time = nowIso();
  const codeHash = completionCode ? await hash(completionCode) : null;
  const result = await db.prepare("UPDATE bookings SET status=?,completion_code_hash=COALESCE(?,completion_code_hash),completion_code_created_at=CASE WHEN ? IS NULL THEN completion_code_created_at ELSE ? END,updated_at=? WHERE id=? AND status=?").bind(to,codeHash,codeHash, time,time,booking.id,booking.status).run();
  if ((result.meta?.changes ?? 0) !== 1) throw new Error("Booking changed; retry.");
  await event(db, booking.id, booking.status, to, actorType, actorId, reason);
  if (to === "completed") {
    await db.prepare("INSERT OR IGNORE INTO sales_transactions(id,business_id,branch_id,booking_id,source,status,customer_user_id,description,amount_minor,transaction_date,created_by) SELECT ?,br.business_id,b.id,?, 'online','completed',?,bk.service_name_snapshot,COALESCE(bk.final_amount_minor,bk.service_price_minor_snapshot),bk.booking_date,? FROM bookings bk JOIN branches b ON b.id=bk.branch_id JOIN businesses br ON br.id=b.business_id WHERE bk.id=?")
      .bind(crypto.randomUUID(), booking.id, booking.customer_user_id, actorId, booking.id).run();
  }
  const ev = notificationEventFor(to);
  if (ev) {
    const customer = await db.prepare("SELECT email FROM users WHERE id=? LIMIT 1").bind(booking.customer_user_id).first<{ email?: string }>();
    if (customer?.email) await notify(db, env, booking.id, ev, customer.email, completionCode ? { completionCode } : {});
  }
}
export async function handleBookingApi(request: Request, env: Env, db: D1Database, path: string): Promise<Response|null> {
  if (!path.startsWith("/api/teeru/bookings")) return null;
  if (!safeOrigin(request)) return json({error:"Request origin is not allowed."},403);
  const user = await currentUser(request, db);
  if (!user) return json({error:"Sign in to manage bookings."},401);
  if (path === "/api/teeru/bookings" && request.method === "POST") {
    if (user.role !== "customer") return json({ error: "Only customer accounts can create bookings." }, 403);
    const body = await readJson(request, 32_000);
    const branchId=typeof body.branchId==="string"?body.branchId:"", serviceId=typeof body.serviceId==="string"?body.serviceId:"", stylistId=typeof body.stylistId==="string"?body.stylistId:null, bookingDate=typeof body.bookingDate==="string"?body.bookingDate:"", bookingTime=typeof body.bookingTime==="string"?body.bookingTime:"";
    if (!branchId||!serviceId||!bookingDate||!bookingTime) return json({error:"Branch, service, date and time are required."},400);
    const rawMembers = Array.isArray(body.members) ? body.members : [];
    const members = rawMembers.slice(0, 19).map((m) => ({ name: typeof (m as any)?.name === "string" ? (m as any).name.trim() : "", phone: typeof (m as any)?.phone === "string" ? (m as any).phone.trim() : "" })).filter((m) => m.name.length >= 2);
    const memberCount = members.length + 1;
    const service=await db.prepare("SELECT s.id,s.name,s.price_minor,b.id AS branch_id,b.hours,COALESCE(b.chair_capacity,2) AS chair_capacity FROM services s JOIN branches b ON b.id=s.branch_id WHERE s.id=? AND s.branch_id=? AND s.status='active' AND b.status='approved' LIMIT 1").bind(serviceId,branchId).first<{id:string;name:string;price_minor:number;branch_id:string;hours:string;chair_capacity:number}>();
    if (!service) return json({error:"Service is not available."},400);
    if (!withinOpeningHours(service.hours, bookingDate, bookingTime)) return json({error:"That time is outside the salon opening hours."},400);
    const occupied = await db.prepare("SELECT COUNT(*) AS n FROM booking_chairs WHERE branch_id=? AND booking_date=? AND booking_time=? AND booking_id IN (SELECT id FROM bookings WHERE status IN ('requested','confirmed'))").bind(branchId,bookingDate,bookingTime).first<{n:number}>();
    if ((occupied?.n ?? 0) + memberCount > service.chair_capacity) return json({error:"Not enough chairs are available for this time."},409);
    if (stylistId) { const st=await db.prepare("SELECT id FROM stylists WHERE id=? AND branch_id=? AND status='active'").bind(stylistId,branchId).first(); if (!st) return json({error:"Stylist is not available."},400); }
    const id=crypto.randomUUID(), ref=reference(), time=nowIso();
    try {
      await db.batch([
        db.prepare("INSERT INTO bookings(id,reference,customer_user_id,branch_id,service_id,service_name_snapshot,service_price_minor_snapshot,stylist_id,booking_date,booking_time,status,member_count,members_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,'requested',?,?,?,?)").bind(id,ref,user.id,branchId,service.id,service.name,service.price_minor,stylistId,bookingDate,bookingTime,memberCount,JSON.stringify(members),time,time),
        ...Array.from({ length: memberCount }, (_, i) => db.prepare("INSERT INTO booking_chairs(booking_id,branch_id,booking_date,booking_time,chair_number) VALUES(?,?,?,?,?)").bind(id,branchId,bookingDate,bookingTime,i + 1)),
        db.prepare("INSERT INTO booking_events(id,booking_id,from_status,to_status,actor_type,actor_id,reason,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),id,null,"requested","customer",user.id,null,time),
        db.prepare("INSERT INTO notifications(id,booking_id,event,channel,recipient,payload_json,created_at) SELECT ?,?,?,'email',u.email,?,? FROM members m JOIN users u ON u.id=m.user_id WHERE m.business_id=(SELECT business_id FROM branches WHERE id=?) AND (m.branch_id IS NULL OR m.branch_id=?)").bind(crypto.randomUUID(),id,"booking_requested","{}",time,branchId,branchId)
      ]);
    } catch (error) { const failure = bookingWriteError(error); return json({ error: failure.error }, failure.status); }
    return json({booking:{id,reference:ref,status:"requested"}},201);
  }
  const match=path.match(/^\/api\/teeru\/bookings\/([^/]+)(?:\/([^/]+))?$/);
  if (path === "/api/teeru/bookings" && request.method === "GET") {
    const branchId = new URL(request.url).searchParams.get("branchId");
    if (branchId) {
      const member = await memberFor(db, user.id, branchId);
      if (!member) return json({error:"You are not authorised for this branch."},403);
      const rows = await db.prepare("SELECT b.id,b.reference,b.customer_user_id AS customerUserId,u.email AS customerEmail,b.branch_id AS branchId,b.service_name_snapshot AS serviceName,b.service_price_minor_snapshot AS priceMinor,b.stylist_id AS stylistId,s.name AS stylistName,b.booking_date AS bookingDate,b.booking_time AS bookingTime,b.status,b.final_amount_minor AS finalAmountMinor,b.created_at AS createdAt FROM bookings b LEFT JOIN users u ON u.id=b.customer_user_id LEFT JOIN stylists s ON s.id=b.stylist_id WHERE b.branch_id=? ORDER BY b.booking_date,b.booking_time").bind(branchId).all();
      return json({bookings:rows.results??[]});
    }
    const rows=await db.prepare("SELECT id,reference,branch_id AS branchId,service_name_snapshot AS serviceName,service_price_minor_snapshot AS priceMinor,stylist_id AS stylistId,booking_date AS bookingDate,booking_time AS bookingTime,status,final_amount_minor AS finalAmountMinor,created_at AS createdAt FROM bookings WHERE customer_user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return json({bookings:rows.results??[]});
  }
  if (!match) return null;
  const booking=await db.prepare("SELECT id,reference,customer_user_id,branch_id,status,completion_code_hash FROM bookings WHERE id=? LIMIT 1").bind(match[1]).first<{id:string;reference:string;customer_user_id:string;branch_id:string;status:BookingStatus;completion_code_hash:string|null}>();
  if (!booking) return json({error:"Booking not found."},404);
  if (match[2] === "cancel" && request.method === "POST") {
    if (booking.customer_user_id!==user.id) return json({error:"You can only cancel your own bookings."},403);
    try { await transition(db,env,booking,"cancelled","customer",user.id,"Customer cancelled"); return json({ok:true}); } catch { return json({error:"This booking cannot be cancelled now."},409); }
  }
  if (match[2] === "status" && request.method === "POST") {
    const member=await memberFor(db,user.id,booking.branch_id);
    if (!member) return json({error:"You are not authorised for this branch."},403);
    const body=await readJson(request,16_000), to=typeof body.status==="string"?body.status as BookingStatus:"" ;
    if (!["confirmed","declined","completed","no_show"].includes(to)) return json({error:"Invalid booking status."},400);
    let code: string|undefined;
    if (to==="confirmed") { const bytes = new Uint8Array(4); crypto.getRandomValues(bytes); code = String(100000 + ((bytes[0] << 24 | bytes[1] << 16 | bytes[2] << 8 | bytes[3]) >>> 0) % 900000); }
    if (to==="completed") {
      if (!booking.completion_code_hash || typeof body.completionCode!=="string" || (await hash(body.completionCode))!==booking.completion_code_hash) return json({error:"Completion code is invalid."},400);
    }
    try { await transition(db,env,booking,to,actor(member.role),user.id,typeof body.reason==="string"?body.reason:null,code); return json({ok:true}); } catch { return json({error:"Invalid status transition."},409); }
  }
  if (request.method==="GET") {
    if (booking.customer_user_id!==user.id) { const member=await memberFor(db,user.id,booking.branch_id); if (!member) return json({error:"You are not authorised to view this booking."},403); }
    return json({booking:{id:booking.id,reference:booking.reference,branchId:booking.branch_id,status:booking.status}});
  }
  return null;
}


