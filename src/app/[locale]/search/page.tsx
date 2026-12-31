import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlaceCard } from "@/components/place-card";
import { PlaceMap } from "@/components/place-map";
import { SceneForm } from "@/components/scene-form";
import { SearchFilters } from "@/components/search-filters";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";
import { where } from "@/modules/places/catalog";
import { visiblePlaces } from "@/modules/places/places";
import { type HrefParts, PAGE_SIZE, parseQuery, SCENE_MAX, searchHref } from "@/modules/search/query";
import { toParam } from "@/modules/search/read-scene";
import { search } from "@/modules/search/search";
import { KINDS, MISSING, TAGS } from "@/modules/search/vocab";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("search"))("title") };
}

const EXAMPLES = ["school", "railway", "village", "fort"] as const;

export default async function Search({ searchParams }: PageProps<"/[locale]/search">) {
  const q = parseQuery(await searchParams);
  const t = await getTranslations("search");
  const home = await getTranslations("home");
  const { matches, mode } = search(await visiblePlaces(), q);
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(q.page, pages);
  const shown = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const read = toParam(q.read);
  const base: HrefParts = { ...q, read, page: undefined };
  const words = read ? read.split(",") : [];
  const wordLabel = (word: string) => {
    const id = word.replace(/^[-?]/, "");
    const label = (KINDS as Record<string, { label: string }>)[id]?.label ?? (TAGS as Record<string, { label: string }>)[id]?.label ?? MISSING[id]?.label ?? id;
    return word.startsWith("-") ? t("not", { word: label.toLowerCase() }) : label.charAt(0).toUpperCase() + label.slice(1);
  };
  const missing = q.read.missing.map((id) => MISSING[id].label);
  return (
    <SiteChrome wide>
      <section className="on-dark bg-ink text-white">
        <div className="wrap max-w-[96rem] py-6 lg:py-8"><SceneForm scene={q.scene} town={q.town ?? q.state} max={SCENE_MAX} /></div>
      </section>
      <div className="wrap max-w-[96rem] pt-6 pb-16 lg:pt-8">
        {words.length > 0 && (
          <section aria-labelledby="read-title">
            <h2 id="read-title" className="text-base font-medium tracking-normal">{t("readAs")}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {words.map((word) => (
                <li key={word}>
                  <Link
                    href={searchHref({ ...base, read: words.filter((w) => w !== word).join(",") })}
                    aria-label={t("remove", { word: wordLabel(word) })}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mint-soft px-4 text-sm font-medium hover:bg-mint"
                  >
                    {wordLabel(word)}
                    <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.75"><path d="m1 1 8 8M9 1 1 9" /></svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <SearchFilters q={q} />
        {missing.length > 0 && <p className="mt-6 max-w-[70ch] border-l-3 border-mint pl-4">{t("missing", { places: missing.join(", ") })}</p>}
        {mode === "unread" && (
          <div className="mt-6 max-w-[70ch] border-l-3 border-mint pl-4">
            <p>{t("unread")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-5">
              {EXAMPLES.map((key) => (
                <li key={key}><Link className="link inline-flex min-h-11 items-center" href={searchHref({ scene: home(`scenes.${key}.line`) })}>{home(`scenes.${key}.name`)}</Link></li>
              ))}
            </ul>
          </div>
        )}
        <h1 className="mt-8 text-2xl lg:text-3xl">{t(mode === "scene" ? "headingScene" : "heading", { count: matches.length, town: q.town ?? "none" })}</h1>
        {matches.length > 0 && <a href="#map" className="link inline-flex min-h-11 items-center lg:hidden">{t("toMap")}</a>}
        {!matches.length ? (
          <div className="mt-4 max-w-[60ch]">
            <p>{t("none")}</p>
            <Link className="btn btn-line mt-4" href={searchHref({ scene: q.scene, read })}>{t("clear")}</Link>
          </div>
        ) : (
          <div className="mt-3 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div>
              <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 2xl:grid-cols-3">
                {shown.map((m, i) => (
                  <li key={m.place.id}><PlaceCard place={m.place} match={m} eager={i < 2} sizes="(min-width: 1536px) 18rem, (min-width: 1024px) 28vw, (min-width: 640px) 45vw, 92vw" /></li>
                ))}
              </ul>
              {pages > 1 && (
                <nav aria-label={t("pages")} className="mt-12 flex flex-wrap items-center gap-4">
                  {page > 1 && <Link className="btn btn-line" href={searchHref({ ...base, page: page - 1 })}>{t("previous")}</Link>}
                  <span>{t("page", { page, pages })}</span>
                  {page < pages && <Link className="btn btn-line" href={searchHref({ ...base, page: page + 1 })}>{t("next")}</Link>}
                </nav>
              )}
            </div>
            <div id="map" className="scroll-mt-4">
              <PlaceMap
                points={shown.map(({ place }) => ({ id: place.id, name: place.name, note: `${KINDS[place.kind].label}, ${where(place)}`, lat: place.lat, lng: place.lng }))}
                className="h-96 lg:sticky lg:top-6 lg:h-[calc(100dvh-3rem)] lg:max-h-[52rem]"
              />
            </div>
          </div>
        )}
      </div>
    </SiteChrome>
  );
}
