import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { and, count, desc, eq, gt, isNull, lt, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { loginCodes } from "@/db/schema";
import { env } from "@/lib/env";

export const CODE_MINUTES = 5;
export const MAX_TRIES = 5;
export const RESEND_SECONDS = 60;
const PER_EMAIL_HOUR = 5;
const PER_IP_HOUR = 30;

const hash = (email: string, code: string) =>
  createHmac("sha256", env.authSecret).update(`${email}:${code}`).digest("hex");

export const cleanEmail = (email: string) => email.trim().toLowerCase();

export type RequestResult = { ok: true; code: string } | { ok: false; reason: "wait" | "too_many" };

export async function requestCode(
  db: Db,
  rawEmail: string,
  ip: string,
  now = new Date(),
): Promise<RequestResult> {
  const email = cleanEmail(rawEmail);
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const id = crypto.randomUUID();
  const hourAgo = new Date(now.getTime() - 3_600_000);
  const resendFrom = new Date(now.getTime() - RESEND_SECONDS * 1000);

  // Save first, then count. Requests sent together all see each other, so the limits hold.
  await db.insert(loginCodes).values({
    id,
    email,
    codeHash: hash(email, code),
    ip,
    expiresAt: new Date(now.getTime() + CODE_MINUTES * 60_000),
    createdAt: now,
  });
  const total = async (...where: Parameters<typeof and>) =>
    (await db.select({ n: count() }).from(loginCodes).where(and(...where)))[0].n;

  const [recent, byEmail, byIp] = await Promise.all([
    total(eq(loginCodes.email, email), gt(loginCodes.createdAt, resendFrom)),
    total(eq(loginCodes.email, email), gt(loginCodes.createdAt, hourAgo)),
    total(eq(loginCodes.ip, ip), gt(loginCodes.createdAt, hourAgo)),
  ]);
  const tooMany = byEmail > PER_EMAIL_HOUR || byIp > PER_IP_HOUR;
  if (tooMany || recent > 1) {
    await db.delete(loginCodes).where(eq(loginCodes.id, id));
    return { ok: false, reason: tooMany ? "too_many" : "wait" };
  }
  await db.delete(loginCodes).where(lt(loginCodes.createdAt, new Date(now.getTime() - 86_400_000)));
  return { ok: true, code };
}

/** Used when the email could not be sent, so the person can try again at once. */
export async function forgetCode(db: Db, rawEmail: string, code: string) {
  const email = cleanEmail(rawEmail);
  await db
    .delete(loginCodes)
    .where(and(eq(loginCodes.email, email), eq(loginCodes.codeHash, hash(email, code))));
}

export type VerifyResult = { ok: true } | { ok: false; reason: "wrong" | "expired" | "too_many" };

/** Only the newest code works. Each try is counted before the code is compared. */
export async function verifyCode(
  db: Db,
  rawEmail: string,
  code: string,
  now = new Date(),
): Promise<VerifyResult> {
  const email = cleanEmail(rawEmail);
  const [row] = await db
    .select()
    .from(loginCodes)
    .where(eq(loginCodes.email, email))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (!row || row.usedAt || row.expiresAt <= now) return { ok: false, reason: "expired" };

  const [counted] = await db
    .update(loginCodes)
    .set({ attempts: sql`${loginCodes.attempts} + 1` })
    .where(and(eq(loginCodes.id, row.id), lt(loginCodes.attempts, MAX_TRIES)));
  if (counted.affectedRows !== 1) return { ok: false, reason: "too_many" };

  const given = Buffer.from(hash(email, code), "hex");
  if (!timingSafeEqual(given, Buffer.from(row.codeHash, "hex"))) {
    return { ok: false, reason: "wrong" };
  }
  const [used] = await db
    .update(loginCodes)
    .set({ usedAt: now })
    .where(and(eq(loginCodes.id, row.id), isNull(loginCodes.usedAt)));
  return used.affectedRows === 1 ? { ok: true } : { ok: false, reason: "expired" };
}
