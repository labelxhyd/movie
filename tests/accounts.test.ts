import { eq } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import { auditLog, sessions, users } from "@/db/schema";
import { listUsers, setUserStatus } from "@/modules/accounts/admin";
import { can } from "@/modules/accounts/permissions";
import { createSession, endSession, readSession } from "@/modules/accounts/sessions";
import { addOwnRole, signInByEmail, signInByGoogle } from "@/modules/accounts/users";
import { db, newEmail } from "./db";

const google = (email: string, extra = {}) => ({
  sub: crypto.randomUUID(),
  email,
  emailVerified: true,
  name: "Maya Rao",
  ...extra,
});
async function person(email = newEmail()) {
  const user = await signInByEmail(db, email);
  const { token } = await createSession(db, user.id);
  return { user, token };
}
async function admin() {
  const { token } = await person("boss@example.com");
  return (await readSession(db, token))!;
}

describe("accounts", () => {
  test("two first sign-ins together make one account", async () => {
    const email = newEmail();
    const all = await Promise.all(Array.from({ length: 6 }, () => signInByEmail(db, email)));
    expect(new Set(all.map((u) => u.id)).size).toBe(1);
  });
  test("only listed emails become admin", async () => {
    expect((await admin()).roles).toContain("admin");
    const { token } = await person();
    expect((await readSession(db, token))!.roles).toEqual([]);
  });
  test("Google joins the account that has the same verified email", async () => {
    const { user } = await person();
    const profile = google(user.email!);
    expect((await signInByGoogle(db, profile))!.id).toBe(user.id);
    expect((await signInByGoogle(db, { ...profile, email: newEmail() }))!.id).toBe(user.id);
  });
  test("Google is refused for an unverified email or a second Google account", async () => {
    const email = newEmail();
    expect(await signInByGoogle(db, google(email, { emailVerified: false }))).toBeNull();
    await signInByGoogle(db, google(email));
    expect(await signInByGoogle(db, google(email))).toBeNull();
  });
  test("one account can hold film and owner roles, but not give itself admin", async () => {
    const { user, token } = await person();
    await addOwnRole(db, user.id, "film", "director");
    await addOwnRole(db, user.id, "owner");
    await addOwnRole(db, user.id, "owner");
    const me = (await readSession(db, token))!;
    expect(me.roles.sort()).toEqual(["film", "owner"]);
    expect(can(me, "owner.area")).toBe(true);
    expect(can(me, "admin.area")).toBe(false);
    await expect(addOwnRole(db, user.id, "admin" as never)).rejects.toThrow();
  });
  test("a visitor has no permissions", () => {
    expect(can(null, "film.area")).toBe(false);
  });
});

describe("sessions", () => {
  test("the token is not stored, and stops after sign-out or 30 days", async () => {
    const { user, token } = await person();
    const [row] = await db.select().from(sessions).where(eq(sessions.userId, user.id));
    expect(row.tokenHash).not.toContain(token);
    expect(await readSession(db, token, new Date(Date.now() + 30 * 86_400_000 + 1000))).toBeNull();
    expect(await readSession(db, "made-up")).toBeNull();
    await endSession(db, token);
    expect(await readSession(db, token)).toBeNull();
  });
});

describe("admin", () => {
  test("suspending signs the person out and is recorded with the reason", async () => {
    const boss = await admin();
    const { user, token } = await person();
    expect(await setUserStatus(db, boss, user.id, "suspended", "Fake listing")).toEqual({ ok: true });
    expect(await readSession(db, token)).toBeNull();
    const again = await createSession(db, user.id);
    expect(await readSession(db, again.token)).toBeNull();
    await setUserStatus(db, boss, user.id, "active", "Checked by phone");
    const log = await db.select().from(auditLog).where(eq(auditLog.entityId, user.id));
    expect(log.map((l) => [l.action, l.reason]).sort()).toEqual([
      ["user.reactivate", "Checked by phone"],
      ["user.suspend", "Fake listing"],
    ]);
  });
  test("needs a reason, an admin, and a target who is not an admin", async () => {
    const boss = await admin();
    const { user } = await person();
    const plain = { id: user.id, roles: [] };
    expect(await setUserStatus(db, boss, user.id, "suspended", " x ")).toEqual({ ok: false, reason: "reason" });
    expect(await setUserStatus(db, plain, boss.id, "suspended", "because")).toEqual({ ok: false, reason: "not_allowed" });
    expect(await setUserStatus(db, boss, boss.id, "suspended", "because")).toEqual({ ok: false, reason: "not_allowed" });
    expect(await setUserStatus(db, boss, "nobody", "suspended", "because")).toEqual({ ok: false, reason: "not_found" });
    await expect(listUsers(db, plain)).rejects.toThrow();
  });
  test("search treats % and _ as normal characters", async () => {
    const boss = await admin();
    const { user } = await person();
    await db.update(users).set({ name: "100%_real" }).where(eq(users.id, user.id));
    expect((await listUsers(db, boss, "0%_r")).map((u) => u.id)).toEqual([user.id]);
  });
});
