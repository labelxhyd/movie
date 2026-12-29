import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { STATES, TOWNS } from "@/modules/places/catalog";
import { LOOKS, type Query, searchHref } from "@/modules/search/query";
import { toParam } from "@/modules/search/read-scene";
import { KIND_IDS, KINDS, TAGS } from "@/modules/search/vocab";

function Panel({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  return (
    <details name="filter" className="lg:relative">
      <summary className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#7f8c88] bg-white px-4 [&::-webkit-details-marker]:hidden">
        <span>{label}{count > 0 && <span className="font-semibold text-green"> ({count})</span>}</span>
        <svg aria-hidden width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2"><path d="m1 1 5 5 5-5" /></svg>
      </summary>
      <div className="mt-2 max-h-80 overflow-y-auto rounded-xl border border-line bg-white p-3 lg:absolute lg:left-0 lg:z-10 lg:w-lg lg:shadow-lg">{children}</div>
    </details>
  );
}

function Checks({ name, items, chosen }: { name: string; items: { id: string; label: string }[]; chosen: string[] }) {
  return (
    <ul className="grid gap-x-4 xs:grid-cols-2">
      {items.map((x) => (
        <li key={x.id}>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" name={name} value={x.id} defaultChecked={chosen.includes(x.id)} className="size-5 shrink-0 accent-green" />
            {x.label}
          </label>
        </li>
      ))}
    </ul>
  );
}

export async function SearchFilters({ q }: { q: Query }) {
  const t = await getTranslations("search");
  const count = q.kinds.length + q.looks.length + [q.setting, q.state, q.town].filter(Boolean).length;
  const select = "input appearance-auto";
  return (
    <details open={count > 0} className="filters mt-6">
      <summary className="btn btn-line [&::-webkit-details-marker]:hidden">{count ? t("filtersCount", { count }) : t("filters")}</summary>
      <form action="" key={JSON.stringify([q.kinds, q.looks, q.setting, q.state, q.town])} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] lg:items-start">
        {q.scene && <input type="hidden" name="scene" value={q.scene} />}
        {q.scene && <input type="hidden" name="read" value={toParam(q.read)} />}
        <Panel label={t("kind")} count={q.kinds.length}>
          <Checks name="kind" items={KIND_IDS.map((id) => ({ id, label: KINDS[id].label }))} chosen={q.kinds} />
        </Panel>
        <Panel label={t("look")} count={q.looks.length}>
          <Checks name="look" items={LOOKS.map((id) => ({ id, label: TAGS[id].label }))} chosen={q.looks} />
        </Panel>
        <select name="setting" aria-label={t("setting")} defaultValue={q.setting ?? ""} className={select}>
          <option value="">{t("anySetting")}</option>
          <option value="indoors">{TAGS.indoors.label}</option>
          <option value="outdoors">{TAGS.outdoors.label}</option>
        </select>
        <select name="state" aria-label={t("state")} defaultValue={q.state ?? ""} className={select}>
          <option value="">{t("anyState")}</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select name="town" aria-label={t("town")} defaultValue={q.town ?? ""} className={select}>
          <option value="">{t("anyTown")}</option>
          {TOWNS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button className="btn btn-main">{t("apply")}</button>
          {count > 0 && <Link className="link inline-flex min-h-11 items-center" href={searchHref({ scene: q.scene, read: toParam(q.read) })}>{t("clear")}</Link>}
        </div>
      </form>
    </details>
  );
}
