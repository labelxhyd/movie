import { getTranslations } from "next-intl/server";
import { SiteChrome } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <SiteChrome>
      <div className="wrap py-16 lg:py-24">
        <h1 className="h-page">{t("notFoundTitle")}</h1>
        <p className="mt-4 text-muted">{t("notFoundText")}</p>
        <Link href="/" className="btn btn-main mt-8">{t("home")}</Link>
      </div>
    </SiteChrome>
  );
}
