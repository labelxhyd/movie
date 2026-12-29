import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SceneForm } from "@/components/scene-form";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/modules/accounts/current-user";
import { searchHref } from "@/modules/search/query";
import { KINDS, type Kind } from "@/modules/search/vocab";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("film") };
}

const START: Kind[] = ["fort", "temple", "beach", "hill", "factory", "college", "hospital", "railway", "resort", "banquet"];

export default async function Page() {
  const user = await requireUser("/film", "film.area");
  const t = await getTranslations("film");
  return (
    <>
      <h1 className="h-page [overflow-wrap:anywhere]">{t("title", { name: user.name ?? "" })}</h1>
      <div className="mt-8 max-w-3xl"><SceneForm /></div>
      <h2 className="mt-12 text-2xl">{t("browse")}</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {START.map((kind) => <li key={kind}><Link className="btn btn-line btn-small" href={searchHref({ kinds: [kind] })}>{KINDS[kind].plural}</Link></li>)}
        <li><Link className="btn btn-line btn-small" href="/search">{t("all")}</Link></li>
      </ul>
    </>
  );
}
