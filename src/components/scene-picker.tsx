"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { Link } from "@/i18n/navigation";
import { SCENES, type SceneKey } from "@/lib/scenes";

/** Shows a written scene, the words the search takes from it and the places it finds. Radio buttons give keyboard control for free. */
export function ScenePicker({ results }: { results: Record<SceneKey, { count: number; cards: ReactNode }> }) {
  const t = useTranslations("home");
  const [scene, setScene] = useState<SceneKey>("railway");
  const line = t(`scenes.${scene}.line`);
  return (
    <section className="on-dark bg-ink py-16 text-white lg:py-24">
      <div className="wrap">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 className="h-part">{t("sceneTitle")}</h2>
          <p className="max-w-[58ch] text-lg text-white/80">{t("sceneText")}</p>
        </div>
        <fieldset className="mt-9">
          <legend className="sr-only">{t("pick")}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.keys(SCENES).map((key) => (
              <label key={key} className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/50 px-5 font-medium hover:border-white has-checked:border-mint has-checked:bg-mint has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-mint">
                <input type="radio" name="sample" value={key} checked={scene === key} onChange={() => setScene(key as SceneKey)} className="sr-only" />
                {t(`scenes.${key as SceneKey}.name`)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          <figure className="relative flex min-h-96 flex-col justify-end overflow-hidden rounded-2xl bg-black lg:min-h-[34rem]">
            {(Object.keys(SCENES) as SceneKey[]).map((key) => (
              <Image key={key} src={SCENES[key]} alt={scene === key ? t(`scenes.${key}.alt`) : ""} aria-hidden={scene !== key} fill sizes="(min-width: 1024px) 44rem, 100vw" className={`object-cover motion-safe:transition-opacity motion-safe:duration-500 ${scene === key ? "opacity-100" : "opacity-0"}`} />
            ))}
            <figcaption aria-live="polite" className="relative bg-[linear-gradient(transparent,rgb(10_12_13/.78)_35%,rgb(10_12_13/.92))] px-5 pt-28 pb-6 sm:px-8 sm:pb-8">
              <p className="max-w-[34ch] text-2xl leading-snug font-semibold text-balance sm:text-3xl">{line}</p>
              <p className="mt-5 text-sm text-white/80">{t("reads")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {t(`scenes.${scene}.tags`).split("|").map((tag) => <li key={tag} className="rounded-full bg-white/18 px-3 py-1 text-sm">{tag}</li>)}
              </ul>
            </figcaption>
          </figure>
          <div className="flex flex-col rounded-2xl bg-white p-4 text-ink sm:p-5">
            <h3 className="text-lg">{t("found", { count: results[scene].count })}</h3>
            {/* Every list is in the page, so switching scenes needs no waiting. */}
            {(Object.keys(SCENES) as SceneKey[]).map((key) => <div key={key} hidden={key !== scene} className="mt-3 flex-1">{results[key].cards}</div>)}
            <Link href={{ pathname: "/search", query: { scene: line } }} className="btn btn-main mt-4 w-full">{t("findMore")}<ArrowRight aria-hidden className="size-4.5" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
