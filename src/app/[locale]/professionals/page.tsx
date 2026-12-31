import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ComingPage } from "@/components/coming-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("coming"))("professionals.title") };
}

export default async function Professionals({ params }: PageProps<"/[locale]/professionals">) {
  setRequestLocale((await params).locale as Locale);
  return <ComingPage part="professionals" />;
}
