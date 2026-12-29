import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { HideForm } from "@/components/hide-form";
import { getDb } from "@/db";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/modules/accounts/current-user";
import { PLACES, where } from "@/modules/places/catalog";
import { hiddenIds } from "@/modules/places/places";
import { findByName } from "@/modules/search/rank";
import { KINDS } from "@/modules/search/vocab";

const LIMIT = 50;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("adminPlaces"))("title") };
}

export default async function AdminPlaces({ searchParams }: PageProps<"/[locale]/admin/places">) {
  await requireUser("/admin/places", "admin.places");
  const { q, hidden: only } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 100) : "";
  const hidden = await hiddenIds(getDb());
  const found = (query ? findByName(PLACES, query) : PLACES).filter((p) => only !== "yes" || hidden.has(p.id));
  const t = await getTranslations("adminPlaces");
  return (
    <>
      <h1 className="h-page">{t("title")}</h1>
      <p className="mt-3 text-muted">{t("count", { all: PLACES.length, hidden: hidden.size })}</p>
      <form className="mt-6 flex flex-wrap items-end gap-3" role="search">
        <div className="field min-w-0 flex-1 basis-60 sm:max-w-md">
          <label htmlFor="q">{t("search")}</label>
          <input id="q" name="q" type="search" className="input" defaultValue={query} />
        </div>
        <label className="flex min-h-12 items-center gap-3"><input type="checkbox" name="hidden" value="yes" defaultChecked={only === "yes"} className="size-5 accent-green" />{t("onlyHidden")}</label>
        <button className="btn btn-main">{t("searchButton")}</button>
      </form>
      {!found.length && <p className="mt-8">{t("none")}</p>}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {found.slice(0, LIMIT).map((p) => (
          <li key={p.id} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[1.6fr_1fr] md:items-start">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              {hidden.has(p.id) ? <p className="font-semibold">{p.name}</p> : <Link href={`/places/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>}
              <p className="text-muted">{KINDS[p.kind].label}, {where(p)}</p>
            </div>
            <div className="text-sm">
              <p className={hidden.has(p.id) ? "font-semibold text-danger" : "text-green"}>{t(hidden.has(p.id) ? "hidden" : "visible")}</p>
              <HideForm key={String(hidden.has(p.id))} placeId={p.id} hidden={hidden.has(p.id)} />
            </div>
          </li>
        ))}
      </ul>
      {found.length > LIMIT && <p className="mt-4 text-muted">{t("limit", { count: LIMIT })}</p>}
    </>
  );
}
