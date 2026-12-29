import { desc, eq, inArray, like, or } from "drizzle-orm";
import type { Db } from "@/db";
import { auditLog, sessions, userRoles, users, type Role } from "@/db/schema";
import { can } from "./permissions";

type Actor = { id: string; roles: Role[] };
export type StatusResult = { ok: true } | { ok: false; reason: "not_allowed" | "not_found" | "reason" };

const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function listUsers(db: Db, actor: Actor, query = "", limit = 50) {
  if (!can(actor, "admin.users")) throw new Error("Not allowed.");
  const q = query.trim();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(
      q ? or(like(users.name, `%${escapeLike(q)}%`), like(users.email, `%${escapeLike(q)}%`)) : undefined,
    )
    .orderBy(desc(users.createdAt))
    .limit(limit);
  if (!rows.length) return [];
  const roles = await db
    .select()
    .from(userRoles)
    .where(inArray(userRoles.userId, rows.map((r) => r.id)));
  return rows.map((r) => ({
    ...r,
    roles: roles.filter((x) => x.userId === r.id).map((x) => x.role),
  }));
}

/** Suspending also signs the person out everywhere. Admins cannot be suspended from here. */
export async function setUserStatus(
  db: Db,
  actor: Actor,
  targetId: string,
  status: "active" | "suspended",
  reason: string,
  now = new Date(),
): Promise<StatusResult> {
  if (!can(actor, "admin.users")) return { ok: false, reason: "not_allowed" };
  const why = reason.trim();
  if (why.length < 5 || why.length > 500) return { ok: false, reason: "reason" };
  return db.transaction(async (tx) => {
    const [target] = await tx.select().from(users).where(eq(users.id, targetId)).for("update");
    if (!target) return { ok: false, reason: "not_found" };
    const roles = await tx.select().from(userRoles).where(eq(userRoles.userId, targetId));
    if (targetId === actor.id || roles.some((r) => r.role === "admin")) {
      return { ok: false, reason: "not_allowed" };
    }
    if (target.status === status) return { ok: true };
    await tx.update(users).set({ status }).where(eq(users.id, targetId));
    if (status === "suspended") await tx.delete(sessions).where(eq(sessions.userId, targetId));
    await tx.insert(auditLog).values({
      actorId: actor.id,
      action: status === "suspended" ? "user.suspend" : "user.reactivate",
      entity: "user",
      entityId: targetId,
      reason: why,
      details: { from: target.status, to: status },
      createdAt: now,
    });
    return { ok: true };
  });
}
