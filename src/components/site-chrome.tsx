import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";
import { Logo } from "./logo";

/** Header and footer for public pages. They hold no account data, so these pages stay fast. */
export async function SiteChrome({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const t = await getTranslations("nav");
  const f = await getTranslations("footer");
  const notice = await getTranslations();
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className={`wrap flex min-h-18 items-center justify-between gap-4 ${wide ? "max-w-[96rem]" : ""}`}>
          <Logo />
          <nav aria-label={t("label")} className="flex items-center gap-1 sm:gap-6">
            <Link href="/search" className="inline-flex min-h-11 items-center px-2 hover:underline">{t("find")}</Link>
            <Link href="/how-it-works" className="hidden min-h-11 items-center hover:underline sm:inline-flex">{t("how")}</Link>
            <Link href="/sign-in" className="btn btn-main btn-small">{t("signIn")}</Link>
          </nav>
        </div>
      </header>
      <p className="bg-mint-soft px-4 py-2 text-center text-sm">{notice("notice")}</p>
      <main id="main" className="flex-1">{children}</main>
      <footer className="border-t border-line bg-tint">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8 text-sm">
          <p><span className="font-semibold">{APP_NAME}</span> {f("line")}</p>
          <ul className="flex flex-wrap items-center gap-x-6">
            <li><Link className="inline-flex min-h-11 items-center hover:underline" href="/how-it-works">{t("how")}</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline" href="/terms">{f("terms")}</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline" href="/privacy">{f("privacy")}</Link></li>
            <li><Link className="inline-flex min-h-11 items-center hover:underline" href="/photo-credits">{f("photos")}</Link></li>
          </ul>
        </div>
      </footer>
    </>
  );
}
