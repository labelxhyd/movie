"use server";

import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { TOWNS } from "@/modules/places/catalog";
import { merge, readSceneWithAi } from "./ai";
import { SCENE_MAX, searchHref } from "./query";
import { readTown } from "./rank";
import { isEmpty, readScene, toParam } from "./read-scene";

/** The only place that may call the AI. Opening or sharing a results page never does. */
export async function findAction(form: FormData) {
  const scene = String(form.get("scene") ?? "").replace(/\s+/g, " ").trim().slice(0, SCENE_MAX);
  const locale = await getLocale();
  if (!scene) return redirect({ href: "/search", locale });
  const words = readScene(scene);
  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim().slice(0, 45) || "unknown";
  const ai = await readSceneWithAi(scene, visitor);
  const read = ai && !isEmpty(ai) ? merge(ai, words) : words;
  const chosen = String(form.get("town") ?? "");
  const town = readTown(scene) ?? (TOWNS.includes(chosen) ? chosen : undefined);
  return redirect({ href: searchHref({ scene, read: toParam(read), town }), locale });
}
