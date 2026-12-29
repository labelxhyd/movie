import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("legal"))("terms") };
}

export default async function Page({ params }: PageProps<"/[locale]/terms">) {
  setRequestLocale((await params).locale as Locale);
  return <LegalPage kind="terms" />;
}
