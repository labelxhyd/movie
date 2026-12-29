import { getTranslations } from "next-intl/server";
import { AppNav } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { requireUser } from "@/modules/accounts/current-user";
import { can } from "@/modules/accounts/permissions";
import { signOutAction } from "@/modules/accounts/actions";

export default async function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const user = await requireUser("/dashboard");
  const t = await getTranslations("nav");
  const items = [
    ...(can(user, "film.area") ? [{ href: "/film", label: t("film") }] : []),
    ...(can(user, "owner.area") ? [{ href: "/owner", label: t("owner") }] : []),
    ...(can(user, "admin.users") ? [{ href: "/admin/users", label: t("users") }] : []),
    ...(can(user, "admin.places") ? [{ href: "/admin/places", label: t("places") }] : []),
    { href: "/account", label: t("account") },
  ];
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="wrap flex min-h-18 items-center justify-between gap-6">
          <Logo />
          <AppNav items={items} label={t("label")} />
          <form action={signOutAction}><button className="btn btn-line btn-small">{t("signOut")}</button></form>
        </div>
      </header>
      <main id="main" className="wrap flex-1 pt-8 pb-28 md:pt-12 md:pb-16">{children}</main>
    </>
  );
}
