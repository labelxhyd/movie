import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("how"))("title") };
}

export default async function How({ params }: PageProps<"/[locale]/how-it-works">) {
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations("how");
  const list = (who: "film" | "owner") => (
    <section>
      <h2 className="h-part">{t(`${who}Title`)}</h2>
      <ol className="mt-8 grid gap-7">
        {([1, 2, 3, 4] as const).map((n) => (
          <li key={n} className="border-l-2 border-mint pl-5">
            <h3 className="text-xl">{n}. {t(`${who}${n}t`)}</h3>
            <p className="mt-2 max-w-[60ch] text-muted">{t(`${who}${n}`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
  return (
    <SiteChrome>
      <div className="bg-tint">
        <div className="wrap py-12 lg:py-20">
          <h1 className="h-page">{t("title")}</h1>
          <p className="mt-4 max-w-[60ch] text-lg text-muted">{t("intro")}</p>
        </div>
      </div>
      <div className="wrap py-14 lg:py-20">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">{list("film")}{list("owner")}</div>
        <Link href="/sign-in" className="btn btn-main mt-12">{t("cta")}</Link>
      </div>
    </SiteChrome>
  );
}
