import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SignInForm } from "@/components/sign-in-form";
import { SiteChrome } from "@/components/site-chrome";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { emailReady } from "@/modules/messages/email";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("signIn") };
}

export default async function SignIn({ searchParams }: PageProps<"/[locale]/sign-in">) {
  const query = await searchParams;
  const t = await getTranslations("signIn");
  const problem = query.problem === "google" || query.problem === "suspended" ? query.problem : undefined;
  return (
    <SiteChrome>
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16 lg:py-20">
        <SignInForm next={safeNext(query.next)} email={emailReady() && !!env.databaseUrl} google={!!env.google && !!env.databaseUrl} problem={problem} />
        <Image src="/photos/studio.jpg" alt={t("alt")} width={1000} height={418} sizes="(min-width: 1024px) 45rem, 100vw" className="scope hidden sm:block" />
      </div>
    </SiteChrome>
  );
}
