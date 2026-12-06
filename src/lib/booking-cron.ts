import type { D1Database } from "./teeru-api.server";

export async function expireRequestedBookings(db: D1Database, hours = 2): Promise<number> {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  const rows = await db.prepare("SELECT id,customer_user_id,status FROM bookings WHERE status='requested' AND created_at<?").bind(cutoff).all<{id:string;customer_user_id:string;status:string}>();
  let count = 0;
  for (const booking of rows.results ?? []) {
    const changed = await db.prepare("UPDATE bookings SET status='expired',updated_at=? WHERE id=? AND status='requested'").bind(new Date().toISOString(), booking.id).run();
    if ((changed.meta?.changes ?? 0) !== 1) continue;
    await db.batch([
      db.prepare("INSERT INTO booking_events(id,booking_id,from_status,to_status,actor_type,actor_id,reason,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),booking.id,"requested","expired","system",null,"No salon response before expiry",new Date().toISOString()),
      db.prepare("INSERT INTO notifications(id,booking_id,event,channel,recipient,payload_json,created_at) SELECT ?,?,'expired','email',u.email,'{}',? FROM users u WHERE u.id=?").bind(crypto.randomUUID(),booking.id,new Date().toISOString(),booking.customer_user_id)
    ]);
    count++;
  }
  return count;
}
