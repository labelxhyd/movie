import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";

export function Logo({ line }: { line?: boolean }) {
  const t = useTranslations("nav");
  return (
    <Link href="/" aria-label={t("home", { app: APP_NAME })} className="inline-flex min-h-11 items-center gap-4">
      <span className="text-[1.75rem] leading-none font-bold tracking-tighter lg:text-[2.125rem]">{APP_NAME}</span>
      {line && <span className="hidden w-37 border-l border-current/50 pl-4 text-xs leading-tight font-medium xs:block">{t("tagline")}</span>}
    </Link>
  );
}
