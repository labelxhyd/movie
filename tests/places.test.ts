import { eq } from "drizzle-orm";
import { expect, test } from "vitest";
import { auditLog, type Role } from "@/db/schema";
import { PLACES } from "@/modules/places/catalog";
import { hiddenIds, setPlaceHidden } from "@/modules/places/places";
import { db } from "./db";

const boss = { id: crypto.randomUUID(), roles: ["admin"] as Role[] };
const id = PLACES[0].id;

test("only an admin with a reason can hide a place, and each change is recorded", async () => {
  expect(await setPlaceHidden(db, { id: "x", roles: ["owner", "film"] }, id, true, "Owner asked us")).toEqual({ ok: false, reason: "not_allowed" });
  expect(await setPlaceHidden(db, boss, id, true, " no ")).toEqual({ ok: false, reason: "reason" });
  expect(await setPlaceHidden(db, boss, "nowhere", true, "Owner asked us")).toEqual({ ok: false, reason: "not_found" });
  expect((await hiddenIds(db)).size).toBe(0);

  expect(await setPlaceHidden(db, boss, id, true, "Owner asked us")).toEqual({ ok: true });
  expect(await setPlaceHidden(db, boss, id, true, "Owner asked again")).toEqual({ ok: true });
  expect([...(await hiddenIds(db))]).toEqual([id]);
  expect(await setPlaceHidden(db, boss, id, false, "Owner agreed")).toEqual({ ok: true });
  expect((await hiddenIds(db)).size).toBe(0);

  const log = await db.select().from(auditLog).where(eq(auditLog.entityId, id));
  expect(log.map((x) => x.action).sort()).toEqual(["place.hide", "place.hide", "place.show"]);
});
