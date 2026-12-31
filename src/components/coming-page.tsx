import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PROFESSIONALS, RESOURCES } from "@/lib/menus";
import { SiteChrome } from "./site-chrome";

/** A part of the plan that is not open yet. It says so first, then shows what will be there. */
export async function ComingPage({ part }: { part: "resources" | "professionals" }) {
  const t = await getTranslations("coming");
  const m = await getTranslations("menus");
  const items = part === "resources"
    ? RESOURCES.map((x) => ({ ...x, title: m(`resources.${x.id}.title`), text: m(`resources.${x.id}.text`) }))
    : PROFESSIONALS.map((x) => ({ ...x, title: m(`professionals.${x.id}.title`), text: m(`professionals.${x.id}.text`) }));
  return (
    <SiteChrome>
      <div className="bg-tint">
        <div className="wrap py-12 lg:py-20">
          <p className="inline-flex rounded-full border border-[#aebcb6] px-3 py-1 text-sm font-medium text-muted">{t("tag")}</p>
          <h1 className="h-page mt-4">{t(`${part}.title`)}</h1>
          <p className="mt-4 max-w-[60ch] text-lg text-muted">{t(`${part}.text`)}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/search" className="btn btn-main">{t("find")}</Link>
            <Link href="/sign-in" className="btn btn-line">{t(`${part}.cta`)}</Link>
          </div>
        </div>
      </div>
      <section className="wrap py-14 lg:py-20">
        <h2 className="h-part">{t(`${part}.list`)}</h2>
        <ul className="mt-6 max-w-3xl">
          {items.map((x) => (
            <li key={x.id} id={x.id} className="flex scroll-mt-6 items-start gap-5 border-b border-line py-6 target:bg-mint-soft">
              <x.icon aria-hidden className="size-8 shrink-0" strokeWidth={1.4} />
              <div><h3 className="text-xl">{x.title}</h3><p className="mt-1 text-muted">{x.text}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </SiteChrome>
  );
}
