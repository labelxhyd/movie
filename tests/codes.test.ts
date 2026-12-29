import { describe, expect, test } from "vitest";
import { requestCode, verifyCode } from "@/modules/accounts/codes";
import { db, newEmail } from "./db";

const at = (ms: number) => new Date(Date.now() + ms);
const ip = () => crypto.randomUUID();
const wrong = (code: string) => (code === "000000" ? "111111" : "000000");

async function code(email: string, now = new Date()) {
  const r = await requestCode(db, email, ip(), now);
  if (!r.ok) throw new Error(r.reason);
  return r.code;
}

describe("login codes", () => {
  test("a code is six digits and ignores capitals and spaces in the email", async () => {
    const email = newEmail();
    const c = await code(` ${email.toUpperCase()} `);
    expect(c).toMatch(/^\d{6}$/);
    expect(await verifyCode(db, email, c)).toEqual({ ok: true });
  });
  test("a code works once", async () => {
    const email = newEmail();
    const c = await code(email);
    await verifyCode(db, email, c);
    expect(await verifyCode(db, email, c)).toEqual({ ok: false, reason: "expired" });
  });
  test("the same code sent many times at once is accepted once", async () => {
    const email = newEmail();
    const c = await code(email);
    const all = await Promise.all(Array.from({ length: 5 }, () => verifyCode(db, email, c)));
    expect(all.filter((r) => r.ok)).toHaveLength(1);
  });
  test("a code stops after 5 minutes", async () => {
    const email = newEmail();
    const c = await code(email);
    expect(await verifyCode(db, email, c, at(5 * 60_000 + 1))).toEqual({ ok: false, reason: "expired" });
  });
  test("after 5 wrong tries even the right code is refused", async () => {
    const email = newEmail();
    const c = await code(email);
    for (let i = 0; i < 5; i++) {
      expect(await verifyCode(db, email, wrong(c))).toEqual({ ok: false, reason: "wrong" });
    }
    expect(await verifyCode(db, email, c)).toEqual({ ok: false, reason: "too_many" });
  });
  test("a new code must wait 60 seconds and replaces the old one", async () => {
    const email = newEmail();
    const first = await code(email);
    expect(await requestCode(db, email, ip(), at(30_000))).toEqual({ ok: false, reason: "wait" });
    const second = await code(email, at(61_000));
    if (first !== second) {
      expect((await verifyCode(db, email, first, at(62_000))).ok).toBe(false);
    }
    expect(await verifyCode(db, email, second, at(63_000))).toEqual({ ok: true });
  });
  test("five codes an hour for one email", async () => {
    const email = newEmail();
    for (let i = 0; i < 5; i++) await code(email, at(i * 61_000));
    expect(await requestCode(db, email, ip(), at(5 * 61_000))).toEqual({ ok: false, reason: "too_many" });
  });
  test("many requests at once never send more than one code", async () => {
    const email = newEmail();
    const all = await Promise.all(Array.from({ length: 8 }, () => requestCode(db, email, ip())));
    expect(all.filter((r) => r.ok).length).toBeLessThanOrEqual(1);
  });
  test("one person's code does not open another account", async () => {
    const a = newEmail();
    const b = newEmail();
    const c = await code(a);
    await code(b);
    const other = await verifyCode(db, b, c);
    expect(other.ok).toBe(false);
  });
});
