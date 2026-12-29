import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "next-intl";
import Image from "next/image";
import { SiteChrome } from "@/components/site-chrome";
import { PHOTOS } from "@/modules/places/catalog";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("credits"))("title") };
}

export default async function Credits({ params }: PageProps<"/[locale]/photo-credits">) {
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations("credits");
  return (
    <SiteChrome>
      <div className="wrap py-12">
        <h1 className="h-page">{t("title")}</h1>
        <p className="mt-4 max-w-[65ch] text-muted">{t("intro")}</p>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {Object.entries(PHOTOS).map(([key, p]) => (
            <li key={key} className="text-sm [overflow-wrap:anywhere]">
              <Image src={p.file} alt="" width={1200} height={675} sizes="(min-width: 1024px) 12rem, 45vw" className="aspect-3/2 w-full object-cover" />
              <a className="link inline-flex min-h-11 items-center" href={p.url}>{p.by}</a>
              <p className="text-muted">{p.licence ? <a href={p.licenceUrl} className="underline">{p.licence}</a> : "Unsplash"}</p>
            </li>
          ))}
        </ul>
      </div>
    </SiteChrome>
  );
}
