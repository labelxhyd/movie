import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingPage } from "@/components/coming-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("coming"))("resources.title") };
}

export default async function Resources({ params }: PageProps<"/[locale]/resources">) {
  setRequestLocale((await params).locale as Locale);
  return <ComingPage part="resources" />;
}
