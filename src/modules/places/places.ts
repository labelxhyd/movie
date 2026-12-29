import "server-only";
import { eq } from "drizzle-orm";
import { type Db, getDb } from "@/db";
import { auditLog, hiddenPlaces, type Role } from "@/db/schema";
import { env } from "@/lib/env";
import { can } from "@/modules/accounts/permissions";
import { findPlace, PLACES, type Place } from "./catalog";

type Actor = { id: string; roles: Role[] };

export async function hiddenIds(db: Db) {
  return new Set((await db.select({ id: hiddenPlaces.placeId }).from(hiddenPlaces)).map((r) => r.id));
}

/**
 * Places the public may see. Before a database is connected nothing can be hidden, so all are shown.
 * With a database, an error is not swallowed: a hidden place must never reappear because of it.
 */
export async function visiblePlaces(): Promise<Place[]> {
  if (!env.databaseUrl) return PLACES;
  const hidden = await hiddenIds(getDb());
  return hidden.size ? PLACES.filter((p) => !hidden.has(p.id)) : PLACES;
}

export type HideResult = { ok: true } | { ok: false; reason: "not_allowed" | "not_found" | "reason" };

export async function setPlaceHidden(db: Db, actor: Actor, placeId: string, hide: boolean, reason: string, now = new Date()): Promise<HideResult> {
  if (!can(actor, "admin.places")) return { ok: false, reason: "not_allowed" };
  if (!findPlace(placeId)) return { ok: false, reason: "not_found" };
  const why = reason.trim();
  if (why.length < 5 || why.length > 500) return { ok: false, reason: "reason" };
  return db.transaction(async (tx) => {
    if (hide) {
      await tx.insert(hiddenPlaces).values({ placeId, hiddenBy: actor.id, createdAt: now }).onDuplicateKeyUpdate({ set: { placeId } });
    } else {
      await tx.delete(hiddenPlaces).where(eq(hiddenPlaces.placeId, placeId));
    }
    await tx.insert(auditLog).values({
      actorId: actor.id, action: hide ? "place.hide" : "place.show", entity: "place", entityId: placeId, reason: why, createdAt: now,
    });
    return { ok: true };
  });
}
