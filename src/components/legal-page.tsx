import { getTranslations } from "next-intl/server";
import { SiteChrome } from "./site-chrome";

const PARTS = {
  terms: ["terms1", "terms2", "terms3", "terms4"],
  privacy: ["privacy1", "privacy2", "privacy3", "privacy4", "privacy5"],
} as const;

export async function LegalPage({ kind }: { kind: "terms" | "privacy" }) {
  const t = await getTranslations("legal");
  return (
    <SiteChrome>
      <article className="wrap py-12 lg:py-20">
        <h1 className="h-page">{t(kind)}</h1>
        <p className="mt-5 max-w-[65ch] font-medium">{t("draft")}</p>
        {PARTS[kind].map((key) => <p key={key} className="mt-4 max-w-[65ch]">{t(key)}</p>)}
      </article>
    </SiteChrome>
  );
}
