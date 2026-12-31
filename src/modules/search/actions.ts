"use server";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { STATES, TOWNS } from "@/modules/places/catalog";
import { merge, readSceneWithAi } from "./ai";
import { SCENE_MAX, searchHref } from "./query";
import { readTown } from "./rank";
import { isEmpty, readScene, toParam } from "./read-scene";
import { withTime } from "./when";

/** The only place that may call the AI. Opening or sharing a results page never does. */
export async function findAction(form: FormData) {
  const typed = String(form.get("scene") ?? "").replace(/\s+/g, " ").trim();
  const scene = withTime(typed, String(form.get("when") ?? ""), SCENE_MAX);
  const chosen = String(form.get("town") ?? "");
  const state = STATES.find((x) => x === chosen);
  const picked = TOWNS.includes(chosen) ? chosen : undefined;
  const locale = await getLocale();
  if (!scene) return redirect({ href: searchHref({ state, town: picked }), locale });
  const words = readScene(scene);
  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim().slice(0, 45) || "unknown";
  const ai = await readSceneWithAi(scene, visitor);
  const read = ai && !isEmpty(ai) ? merge(ai, words) : words;
  const named = readTown(scene);
  return redirect({ href: searchHref({ scene, read: toParam(read), town: named ?? picked, state: named ? undefined : state }), locale });
}
