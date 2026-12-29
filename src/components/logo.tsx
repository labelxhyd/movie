import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { APP_NAME } from "@/lib/config";

/** The mark is a viewfinder in the shape of a widescreen frame. */
export function Logo() {
  const t = useTranslations("nav");
  return (
    <Link href="/" aria-label={t("home", { app: APP_NAME })} className="inline-flex min-h-11 items-center gap-2.5 text-xl font-semibold tracking-tight">
      <svg width="38" height="20" viewBox="0 0 38 20" aria-hidden="true">
        <rect x="6" y="5" width="26" height="10" rx="2" fill="#00ef88" />
        <path d="M1 6V1h7M30 1h7v5M37 14v5h-7M8 19H1v-5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      {APP_NAME}
    </Link>
  );
}
