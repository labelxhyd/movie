import { createHash, randomBytes } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import type { Db } from "@/db";
import { sessions, userRoles, users, type Role } from "@/db/schema";

export const SESSION_DAYS = 30;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string | null;
  profession: string | null;
  termsAcceptedAt: Date | null;
  roles: Role[];
};

export async function createSession(db: Db, userId: string, now = new Date()) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.insert(sessions).values({ tokenHash: hash(token), userId, expiresAt, createdAt: now });
  return { token, expiresAt };
}

export async function readSession(
  db: Db,
  token: string,
  now = new Date(),
): Promise<CurrentUser | null> {
  const [row] = await db
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.tokenHash, hash(token)));
  if (!row || row.expiresAt <= now || row.user.status !== "active") return null;
  const roles = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, row.user.id));
  const { id, name, email, profession, termsAcceptedAt } = row.user;
  return { id, name, email, profession, termsAcceptedAt, roles: roles.map((r) => r.role) };
}

export const endSession = (db: Db, token: string) =>
  db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
