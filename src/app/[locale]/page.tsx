import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "next-intl";
import { SceneForm } from "@/components/scene-form";
import { ScenePicker } from "@/components/scene-picker";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";

const STEPS = ["describe", "hold", "confirm", "shoot"] as const;

export default async function Home({ params }: PageProps<"/[locale]">) {
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations("home");
  return (
    <SiteChrome>
      <section className="bg-tint">
        <div className="wrap grid gap-6 pt-12 pb-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16 lg:pt-20 lg:pb-14">
          <h1 className="h-hero">{t("title")}</h1>
          <div>
            <p className="max-w-[60ch] text-lg text-muted">{t("intro", { app: APP_NAME })}</p>
                      </div>
        </div>
        <div className="wrap pb-10 lg:pb-14"><SceneForm /></div>
        <ScenePicker />
      </section>

      <section className="wrap py-16 lg:py-24">
        <h2 className="h-part">{t("bookTitle")}</h2>
        <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step} className="border-l-2 border-mint pl-5">
              <h3 className="text-xl">{i + 1}. {t(`steps.${step}.title`)}</h3>
              <p className="mt-2 text-muted">{t(`steps.${step}.text`)}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className="link mt-8 inline-flex min-h-11 items-center">{t("howMore")}</Link>
      </section>

      <section className="bg-tint">
        <Image src="/photos/resort.jpg" alt={t("ownerAlt")} width={1000} height={418} sizes="100vw" className="scope max-h-[32rem]" />
        <div className="wrap grid gap-6 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <h2 className="h-part">{t("ownerTitle")}</h2>
          <div>
            <p className="max-w-[60ch] text-lg text-muted">{t("ownerText")}</p>
            <Link href="/sign-in" className="btn btn-main mt-6">{t("startOwner")}</Link>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}
