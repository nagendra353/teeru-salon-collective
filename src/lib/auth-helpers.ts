import { currentUser, type D1Database } from "./teeru-api.server";

export type UserRole = "customer" | "salon_owner" | "admin";

export async function getUserRole(
  db: D1Database,
  userId: string,
): Promise<UserRole | null> {
  const row = await db
    .prepare("SELECT role FROM users WHERE id=? LIMIT 1")
    .bind(userId)
    .first<{ role?: string }>();

  return row?.role === "customer" || row?.role === "salon_owner" || row?.role === "admin"
    ? row.role
    : null;
}

export async function requireRole(
  db: D1Database,
  request: Request,
  role: UserRole,
): Promise<{ userId: string } | Response> {
  const user = await currentUser(request, db);
  if (!user) {
    return new Response(JSON.stringify({ error: "Authentication required." }), {
      status: 401,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }

  const actualRole = await getUserRole(db, user.id);
  if (actualRole !== role) {
    return new Response(JSON.stringify({ error: "Forbidden." }), {
      status: 403,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }

  return { userId: user.id };
}
