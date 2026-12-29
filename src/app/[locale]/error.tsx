"use client";

import { useTranslations } from "next-intl";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("errors");
  return (
    <main id="main" className="wrap py-16 lg:py-24">
      <h1 className="h-page">{t("title")}</h1>
      <p className="mt-4 text-muted">{t("text")}</p>
      <button onClick={reset} className="btn btn-main mt-8">{t("retry")}</button>
    </main>
  );
}
