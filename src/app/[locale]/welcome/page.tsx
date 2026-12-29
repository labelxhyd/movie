import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { SiteChrome } from "@/components/site-chrome";
import { WelcomeForm } from "@/components/welcome-form";
import { redirect } from "@/i18n/navigation";
import { safeNext } from "@/lib/safe-next";
import { currentUser } from "@/modules/accounts/current-user";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("welcome"))("title") };
}

export default async function Welcome({ searchParams }: PageProps<"/[locale]/welcome">) {
  const user = await currentUser();
  const next = safeNext((await searchParams).next);
  if (!user) return redirect({ href: "/sign-in", locale: await getLocale() });
  if (user.termsAcceptedAt && user.roles.length) return redirect({ href: next, locale: await getLocale() });
  return (
    <SiteChrome>
      <div className="wrap py-10 lg:py-16"><WelcomeForm name={user.name ?? ""} next={next} roleNeeded={!user.roles.length} /></div>
    </SiteChrome>
  );
}
