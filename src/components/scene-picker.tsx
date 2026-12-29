"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";

const SCENES = ["school", "house", "village", "tower"] as const;

/** Shows how a written scene becomes search words. Radio buttons give keyboard control for free. */
export function ScenePicker() {
  const t = useTranslations("home");
  const [scene, setScene] = useState<(typeof SCENES)[number]>("school");
  return (
    <div className="on-dark bg-ink text-white">
      <div className="wrap grid gap-8 py-8 lg:grid-cols-[1fr_1.9fr] lg:items-end lg:gap-12 lg:py-12">
        <div className="order-2 lg:order-1">
          <fieldset>
            <legend className="mb-3 text-sm text-white/75">{t("pick")}</legend>
            <div className="flex flex-wrap gap-2">
              {SCENES.map((key) => (
                <label
                  key={key}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-white/50 px-4 text-sm font-medium has-checked:border-mint has-checked:bg-mint has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-mint"
                >
                  <input type="radio" name="scene" value={key} checked={scene === key} onChange={() => setScene(key)} className="sr-only" />
                  {t(`scenes.${key}.name`)}
                </label>
              ))}
            </div>
          </fieldset>
          <div aria-live="polite">
            <p className="mt-6 text-xl leading-snug font-medium text-balance lg:min-h-[5.5em] lg:text-2xl">{t(`scenes.${scene}.line`)}</p>
            <h2 className="mt-5 text-sm font-normal tracking-normal text-white/75">{t("reads")}</h2>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-mint lg:min-h-[3.6em]">
              {t(`scenes.${scene}.tags`).split("|").map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <Link href={{ pathname: "/search", query: { scene: t(`scenes.${scene}.line`) } }} className="btn btn-main mt-6">{t("findMore")}</Link>
          </div>
        </div>
        <figure className="order-1 lg:order-2">
          <div className="relative aspect-[2.39] overflow-hidden bg-black">
            {SCENES.map((key, i) => (
              <Image
                key={key}
                src={`/photos/${key}.jpg`}
                alt={scene === key ? t(`scenes.${key}.alt`) : ""}
                aria-hidden={scene !== key}
                fill
                preload={i === 0}
                sizes="(min-width: 1024px) 50rem, 100vw"
                className={`object-cover motion-safe:transition-opacity motion-safe:duration-500 ${scene === key ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          </div>
          <figcaption className="mt-2 text-sm text-white/75">{t("example")}</figcaption>
        </figure>
      </div>
    </div>
  );
}
