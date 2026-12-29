"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { requireUser } from "@/modules/accounts/current-user";
import { type HideResult, setPlaceHidden } from "./places";

export type HideState = { error?: Exclude<HideResult, { ok: true }>["reason"] };

export async function hidePlaceAction(_: HideState, form: FormData): Promise<HideState> {
  const admin = await requireUser("/admin/places", "admin.places");
  const result = await setPlaceHidden(getDb(), admin, String(form.get("placeId")), form.get("hide") === "yes", String(form.get("reason") ?? ""));
  if (!result.ok) return { error: result.reason };
  revalidatePath("/", "layout");
  return {};
}
