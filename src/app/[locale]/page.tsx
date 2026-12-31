import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "next-intl";
import { HomeHero } from "@/components/home-hero";
import { PlaceCard } from "@/components/place-card";
import { ScenePicker } from "@/components/scene-picker";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";
import { LOCATION_GROUPS, PROFESSIONALS, RESOURCES } from "@/lib/menus";
import { SCENES, type SceneKey } from "@/lib/scenes";
import { PHOTOS, type Place, STATES, TOWNS, where } from "@/modules/places/catalog";
import { visiblePlaces } from "@/modules/places/places";
import { parseQuery, searchHref } from "@/modules/search/query";
import { search } from "@/modules/search/search";
import { type Kind, KINDS } from "@/modules/search/vocab";

const STEPS = ["describe", "hold", "confirm", "shoot"] as const;
const TILES: { kind: Kind; photo: string; wide?: boolean }[] = [
  { kind: "palace", photo: "palace-1", wide: true }, { kind: "beach", photo: "beach-2" }, { kind: "forest", photo: "forest-1" },
  { kind: "factory", photo: "factory-2" }, { kind: "temple", photo: "temple-3" }, { kind: "railway", photo: "railway-2", wide: true },
];
const POPULAR: { id: "fort" | "resort" | "forest" | "beach" | "factory"; kind: Kind }[] = [
  { id: "beach", kind: "beach" }, { id: "fort", kind: "fort" }, { id: "forest", kind: "forest" }, { id: "resort", kind: "resort" }, { id: "factory", kind: "factory" },
];
const REAL = ["golconda-fort-hyderabad", "chowmahalla-palace-hyderabad", "laknavaram-lake-mulugu", "thousand-pillar-temple-warangal", "prakasam-barrage-vijayawada", "araku-valley-araku-valley"];

export default async function Home({ params }: PageProps<"/[locale]">) {
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations("home");
  const m = await getTranslations("menus");
  const p = await getTranslations("place");
  // Without the list of hidden places we show none, so the home page still opens and nothing hidden comes back.
  const places = await visiblePlaces().catch((error): Place[] => {
    console.error("Home page could not read places:", error);
    return [];
  });
  const count = (kind: Kind) => places.filter((x) => x.kind === kind).length;
  const real = REAL.flatMap((id) => places.find((x) => x.id === id) ?? []);
  const results = Object.fromEntries((Object.keys(SCENES) as SceneKey[]).map((key) => {
    const { matches } = search(places, parseQuery({ scene: t(`scenes.${key}.line`) }));
    return [key, {
      count: matches.length,
      cards: (
        <ul className="grid gap-1">
          {matches.slice(0, 4).map(({ place }) => (
            <li key={place.id}>
              <Link href={`/places/${place.id}`} className="flex items-center gap-4 rounded-xl p-2 hover:bg-tint">
                <Image src={PHOTOS[place.photos[0]].file} alt="" width={1200} height={675} sizes="8rem" className="h-19 w-28 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0">
                  <span className="block leading-snug font-semibold [overflow-wrap:anywhere]">{place.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{p("kindIn", { kind: KINDS[place.kind].label, where: where(place) })}</span>
                  <span className="mt-0.5 block text-xs text-muted">{place.real ? p("realPhoto") : p("samplePhoto")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ),
    }];
  })) as Parameters<typeof ScenePicker>[0]["results"];

  const parts = [
    { id: "locations", open: true, href: "/search", icons: LOCATION_GROUPS.map((x) => ({ id: x.id, icon: x.icon, label: m(`locations.${x.id}.title`) })) },
    { id: "resources", open: false, href: "/resources", icons: RESOURCES.map((x) => ({ id: x.id, icon: x.icon, label: m(`resources.${x.id}.title`) })) },
    { id: "professionals", open: false, href: "/professionals", icons: PROFESSIONALS.map((x) => ({ id: x.id, icon: x.icon, label: m(`professionals.${x.id}.title`) })) },
  ] as const;

  return (
    <SiteChrome hero={<HomeHero states={STATES} towns={TOWNS} popular={POPULAR.map((x) => ({ label: t(`popularNames.${x.id}`), href: searchHref({ kinds: [x.kind] }) }))} />}>
      {places.length > 0 && (
        <>
          <section className="wrap py-16 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <h2 className="h-part max-w-[18ch]">{t("kindsTitle")}</h2>
              <p className="max-w-[44ch] text-lg text-muted">{t("kindsText", { places: places.length, towns: new Set(places.map((x) => x.town)).size })}</p>
            </div>
            <ul className="mt-9 grid auto-rows-[13rem] grid-cols-2 gap-3 sm:auto-rows-[16rem] lg:auto-rows-[21rem] lg:grid-cols-4 lg:gap-4">
              {TILES.map((x) => (
                <li key={x.kind} className={x.wide ? "col-span-2" : ""}>
                  <Link href={searchHref({ kinds: [x.kind] })} className="group relative isolate flex h-full items-end overflow-hidden rounded-2xl bg-ink p-4 text-white sm:p-6">
                    <Image src={PHOTOS[x.photo].file} alt="" fill sizes={x.wide ? "(min-width: 1024px) 38rem, 100vw" : "(min-width: 1024px) 19rem, 50vw"} className="-z-10 object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                    <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(transparent_35%,rgb(10_12_13/.8))]" />
                    <span className="flex-1">
                      <span className="block text-lg leading-tight font-semibold sm:text-2xl">{KINDS[x.kind].plural}</span>
                      <span className="mt-1 block text-sm text-white/85 sm:text-base">{t("placeCount", { count: count(x.kind) })}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="size-6 shrink-0" strokeWidth={1.75} />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/search" className="btn btn-line mt-7">{t("allKinds", { count: new Set(places.map((x) => x.kind)).size })}<ArrowRight aria-hidden className="size-4.5" /></Link>
          </section>

          <ScenePicker results={results} />

          <section className="wrap py-16 lg:py-24">
            <h2 className="h-part">{t("realTitle")}</h2>
            <p className="mt-4 max-w-[60ch] text-lg text-muted">{t("realText")}</p>
            <ul className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {real.map((place) => <li key={place.id}><PlaceCard place={place} sizes="(min-width: 1024px) 23rem, (min-width: 640px) 46vw, 92vw" /></li>)}
            </ul>
          </section>
        </>
      )}

      <section className="bg-tint py-16 lg:py-24">
        <div className="wrap">
          <h2 className="h-part">{t("partsTitle")}</h2>
          <p className="mt-4 max-w-[60ch] text-lg text-muted">{t("partsText")}</p>
          <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-0">
            {parts.map((x) => (
              <div key={x.id} className="flex flex-col lg:border-l lg:border-[#cfd8ca] lg:px-8 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl">{t(`parts.${x.id}.title`)}</h3>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium ${x.open ? "bg-green text-white" : "border border-[#aebcb6] text-muted"}`}>{x.open ? t("openNow") : t("later")}</span>
                </div>
                <p className="mt-3 text-muted">{t(`parts.${x.id}.text`)}</p>
                <ul className="mt-5 grid flex-1 content-start gap-3">
                  {x.icons.map((y) => <li key={y.id} className="flex items-center gap-3"><y.icon aria-hidden className="size-5.5 shrink-0" strokeWidth={1.5} />{y.label}</li>)}
                </ul>
                <Link href={x.href} className="link mt-5 inline-flex min-h-11 items-center gap-1.5 self-start font-medium">{t(`parts.${x.id}.link`)}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 className="h-part">{t("bookTitle")}</h2>
          <p className="max-w-[44ch] text-lg text-muted">{t("bookText")}</p>
        </div>
        <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step} className="border-t-2 border-ink pt-5">
              <h3 className="text-xl">{i + 1}. {t(`steps.${step}.title`)}</h3>
              <p className="mt-2 text-muted">{t(`steps.${step}.text`)}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className="link mt-8 inline-flex min-h-11 items-center">{t("howMore")}</Link>
      </section>

      <section className="wrap pb-16 lg:pb-24">
        <div className="on-dark relative isolate flex min-h-[30rem] items-end overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-10 lg:min-h-[36rem] lg:p-14">
          <Image src="/photos/resort.jpg" alt={t("ownerAlt")} fill sizes="(min-width: 1216px) 73rem, 100vw" className="-z-20 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(transparent,rgb(10_12_13/.86)_75%)] lg:bg-[linear-gradient(80deg,rgb(10_12_13/.88)_10%,rgb(10_12_13/.55)_50%,transparent_80%)]" />
          <div className="max-w-[34rem]">
            <h2 className="h-part">{t("ownerTitle")}</h2>
            <p className="mt-4 text-lg">{t("ownerText")}</p>
            <Link href="/sign-in?next=/owner" className="btn btn-main mt-7">{t("startOwner")}</Link>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}
