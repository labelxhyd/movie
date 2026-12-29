import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";
import { requireUser } from "@/modules/accounts/current-user";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("owner") };
}

export default async function Page() {
  const user = await requireUser("/owner", "owner.area");
  const t = await getTranslations("owner");
  return (
    <>
      <h1 className="h-page [overflow-wrap:anywhere]">{t("title", { name: user.name ?? "" })}</h1>
      <EmptyState photo="house" title={t("emptyTitle")} text={t("emptyText")} />
    </>
  );
}
