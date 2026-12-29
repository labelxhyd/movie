import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "@/db";
import { userRoles, users, type Role } from "@/db/schema";
import { env } from "@/lib/env";
import { cleanEmail } from "./codes";
import type { Profession } from "./professions";


export type UserRow = typeof users.$inferSelect;

async function giveAdminIfListed(db: Db, user: UserRow, now: Date) {
  if (user.email && user.emailVerifiedAt && env.adminEmails.includes(user.email)) {
    await insertRole(db, user.id, "admin", now);
  }
}

async function insertRole(db: Db, userId: string, role: Role, now: Date) {
  await db
    .insert(userRoles)
    .values({ userId, role, createdAt: now })
    .onDuplicateKeyUpdate({ set: { role } });
}

/** Call only after the person has proved they own the email. */
export async function signInByEmail(db: Db, rawEmail: string, now = new Date()): Promise<UserRow> {
  const email = cleanEmail(rawEmail);
  await db
    .insert(users)
    .values({ email, emailVerifiedAt: now, createdAt: now })
    .onDuplicateKeyUpdate({ set: { email } });
  await db
    .update(users)
    .set({ emailVerifiedAt: now })
    .where(and(eq(users.email, email), isNull(users.emailVerifiedAt)));
  const [user] = await db.select().from(users).where(eq(users.email, email));
  await giveAdminIfListed(db, user, now);
  return user;
}

export type GoogleProfile = { sub: string; email: string; emailVerified: boolean; name?: string };

/** Returns null when Google has not verified the email, so nobody can claim another account. */
export async function signInByGoogle(
  db: Db,
  profile: GoogleProfile,
  now = new Date(),
): Promise<UserRow | null> {
  if (!profile.emailVerified) return null;
  const [linked] = await db.select().from(users).where(eq(users.googleSub, profile.sub));
  if (linked) {
    await giveAdminIfListed(db, linked, now);
    return linked;
  }
  const user = await signInByEmail(db, profile.email, now);
  if (user.googleSub) return null; // This email already belongs to a different Google account.
  await db
    .update(users)
    .set({ googleSub: profile.sub, name: user.name ?? profile.name?.slice(0, 100) ?? null })
    .where(eq(users.id, user.id));
  const [fresh] = await db.select().from(users).where(eq(users.id, user.id));
  return fresh;
}

export async function saveProfile(
  db: Db,
  userId: string,
  input: { name: string; acceptTerms?: boolean },
  now = new Date(),
) {
  await db.update(users).set({ name: input.name }).where(eq(users.id, userId));
  if (input.acceptTerms) {
    await db
      .update(users)
      .set({ termsAcceptedAt: now })
      .where(and(eq(users.id, userId), isNull(users.termsAcceptedAt)));
  }
}

/** People can add these two themselves. Admin is never self-service. */
export async function addOwnRole(
  db: Db,
  userId: string,
  role: "film" | "owner",
  profession?: Profession,
  now = new Date(),
) {
  if (role !== "film" && role !== "owner") throw new Error("This role cannot be self-assigned.");
  await insertRole(db, userId, role, now);
  if (profession) await db.update(users).set({ profession }).where(eq(users.id, userId));
}
