import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PlaceCard } from "@/components/place-card";
import { PlaceMap } from "@/components/place-map";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";
import { PHOTOS, type Place, where } from "@/modules/places/catalog";
import { visiblePlaces } from "@/modules/places/places";
import { searchHref } from "@/modules/search/query";
import { fitOf } from "@/modules/search/rank";
import { type Group, KINDS, TAG_IDS, TAGS } from "@/modules/search/vocab";

const load = cache(async (id: string) => {
  const places = await visiblePlaces();
  return { place: places.find((p) => p.id === id), places };
});
/** One photo for each author and licence. The credits page lists every photo. */
const oneEach = (keys: string[]) => [...new Map(keys.map((key) => [`${PHOTOS[key].by} ${PHOTOS[key].licence}`, key])).values()];
const usual = (place: Place, groups: Group[]) => TAG_IDS.filter((id) => groups.includes(TAGS[id].group) && fitOf(place, id) >= 2);

export async function generateMetadata({ params }: PageProps<"/[locale]/places/[id]">): Promise<Metadata> {
  const { place } = await load((await params).id);
  return place ? { title: place.name } : {};
}

export default async function PlacePage({ params }: PageProps<"/[locale]/places/[id]">) {
  const { place, places } = await load((await params).id);
  if (!place) notFound();
  const t = await getTranslations("place");
  const kind = KINDS[place.kind];
  const distance = (p: Place) => Math.hypot(p.lat - place.lat, p.lng - place.lng);
  const similar = places.filter((p) => p.kind === place.kind && p.id !== place.id).sort((a, b) => distance(a) - distance(b)).slice(0, 3);
  const credit = PHOTOS[place.photos[0]];
  const facts: { title: string; ids: ReturnType<typeof usual> }[] = [
    { title: t("scenes"), ids: usual(place, ["activity"]) },
    { title: t("sees"), ids: usual(place, ["feature", "setting"]) },
    { title: t("feels"), ids: usual(place, ["mood", "period", "light"]) },
  ];
  return (
    <SiteChrome>
      <article>
        <div className="wrap pt-6 lg:pt-10">
          <Link href={searchHref({ kinds: [place.kind] })} className="link inline-flex min-h-11 items-center">{t("all", { kinds: kind.plural.toLowerCase() })}</Link>
          <h1 className="h-page mt-2 [overflow-wrap:anywhere]">{place.name}</h1>
          <p className="mt-3 text-lg text-muted">{t("kindIn", { kind: kind.label, where: where(place) })}</p>
        </div>
        <figure className="wrap mt-6">
          <div className="grid gap-2 lg:grid-cols-[3fr_1fr]">
            <Image src={credit.file} alt={place.real ? place.name : t("sampleAlt", { kind: kind.label.toLowerCase() })} width={1200} height={675} preload sizes="(min-width: 1216px) 54rem, 100vw" className="scope h-full" />
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
              {place.photos.slice(1, 4).map((key, i) => (
                <Image key={key} src={PHOTOS[key].file} alt={i + 1 < (place.real ?? 0) ? place.name : t("sampleAlt", { kind: kind.label.toLowerCase() })} width={1200} height={675} sizes="(min-width: 1216px) 18rem, 33vw" className="aspect-[2.39] w-full object-cover" />
              ))}
            </div>
          </div>
          <figcaption className="mt-2 text-sm text-muted">
            {place.real ? (
              <>
                {t(place.real === place.photos.length ? "realNote" : "someRealNote", { count: place.real })}{" "}
                {oneEach(place.photos.slice(0, place.real)).map((key, i) => (
                  <span key={key}>
                    {i > 0 && "; "}
                    <a className="link" href={PHOTOS[key].url}>{PHOTOS[key].by}</a>, {PHOTOS[key].licenceUrl ? <a className="link" href={PHOTOS[key].licenceUrl}>{PHOTOS[key].licence}</a> : PHOTOS[key].licence}
                  </span>
                ))}
                .
              </>
            ) : t("sampleNote", { kinds: kind.plural.toLowerCase() })}{" "}
            <Link className="link" href="/photo-credits">{t("credits")}</Link>
          </figcaption>
        </figure>
        <div className="wrap grid gap-10 py-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <h2 className="h-part">{t("usualTitle")}</h2>
            <p className="mt-3 max-w-[65ch] text-muted">{t("usualNote", { kinds: kind.plural.toLowerCase() })}</p>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {facts.filter((f) => f.ids.length).map((f) => (
                <div key={f.title} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="font-semibold">{f.title}</dt>
                  <dd>{f.ids.map((id) => TAGS[id].label).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
          <aside className="self-start bg-tint p-6 lg:p-8">
            <h2 className="text-2xl">{t("notJoinedTitle")}</h2>
            <p className="mt-3">{t("notJoined")}</p>
            <h3 className="mt-6 text-lg">{t("ownerTitle")}</h3>
            <p className="mt-2 text-muted">{t("ownerText")}</p>
            <Link href="/sign-in" className="btn btn-main mt-5">{t("ownerButton")}</Link>
          </aside>
        </div>
        <section className="wrap pb-14">
          <h2 className="h-part">{t("areaTitle")}</h2>
          <p className="mt-3 max-w-[65ch] text-muted">{t("areaNote")}</p>
          <PlaceMap points={[{ id: place.id, name: place.name, note: where(place), lat: place.lat, lng: place.lng }]} zoom={11} className="mt-6 h-72 lg:h-96" />
        </section>
      </article>
      {similar.length > 0 && (
        <section className="bg-tint py-14">
          <div className="wrap">
            <h2 className="h-part">{t("similar", { kinds: kind.plural.toLowerCase() })}</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {similar.map((p) => <li key={p.id}><PlaceCard place={p} sizes="(min-width: 640px) 30vw, 92vw" /></li>)}
            </ul>
          </div>
        </section>
      )}
    </SiteChrome>
  );
}
