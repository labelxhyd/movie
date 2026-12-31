import { ArrowRight, ChevronDown, ChevronRight, Globe, type LucideIcon, Menu, UserRound, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LOCATION_GROUPS, PROFESSIONALS, RESOURCES } from "@/lib/menus";
import { searchHref } from "@/modules/search/query";
import { Logo } from "./logo";
import { NavMenus } from "./nav-menus";

type Item = { id: string; icon: LucideIcon; href: string; title: string; text: string };
type Group = { id: string; label: string; items: Item[]; all: { href: string; label: string }; later: boolean };

export async function SiteHeader({ over, wide }: { over?: boolean; wide?: boolean }) {
  const t = await getTranslations("nav");
  const m = await getTranslations("menus");
  const groups: Group[] = [
    {
      id: "locations", label: t("explore"), later: false, all: { href: "/search", label: t("exploreAll") },
      items: LOCATION_GROUPS.map((g) => ({ ...g, href: searchHref({ kinds: g.kinds }), title: m(`locations.${g.id}.title`), text: m(`locations.${g.id}.text`) })),
    },
    {
      id: "resources", label: t("resources"), later: true, all: { href: "/resources", label: t("resourcesAll") },
      items: RESOURCES.map((g) => ({ ...g, href: `/resources#${g.id}`, title: m(`resources.${g.id}.title`), text: m(`resources.${g.id}.text`) })),
    },
    {
      id: "professionals", label: t("professionals"), later: true, all: { href: "/professionals", label: t("professionalsAll") },
      items: PROFESSIONALS.map((g) => ({ ...g, href: `/professionals#${g.id}`, title: m(`professionals.${g.id}.title`), text: m(`professionals.${g.id}.text`) })),
    },
  ];
  const later = <span className="rounded-full bg-tint px-2 py-0.5 text-xs font-medium text-muted">{t("later")}</span>;
  const list = (g: Group) => (
    <>
      <ul>
        {g.items.map((x) => (
          <li key={x.id} className="border-b border-line last:border-0">
            <Link href={x.href} className="flex min-h-14 items-center gap-3.5 rounded-lg px-2 py-2 hover:bg-tint">
              <x.icon aria-hidden className="size-6 shrink-0" strokeWidth={1.5} />
              <span className="min-w-0 flex-1">
                <span className="block text-[.9375rem] leading-snug font-semibold">{x.title}</span>
                <span className="block text-[.8125rem] leading-snug text-muted">{x.text}</span>
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={g.all.href} className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-mint-soft px-3 text-[.9375rem] font-semibold text-[#0f5a21] hover:bg-[#d3ebcf]">
        {g.all.label}<ArrowRight aria-hidden className="size-4" />
      </Link>
    </>
  );
  return (
    <header className={over ? "nav-over on-dark absolute inset-x-0 top-0 z-30 text-white" : "relative z-30 border-b border-line bg-white"}>
      <div className={`mx-auto flex min-h-18 items-center justify-between gap-4 px-[clamp(1rem,3vw,2.75rem)] ${wide || over ? "max-w-[110rem]" : "max-w-[96rem]"}`}>
        <Logo line />
        <NavMenus>
          <nav aria-label={t("label")} className="hidden items-center gap-1 lg:flex">
            {groups.map((g) => (
              <details key={g.id} name="nav" className="relative">
                <summary className="nav-top">{g.label}<ChevronDown aria-hidden className="turn size-4" /></summary>
                <div className="absolute top-full right-0 mt-2 w-84 rounded-2xl bg-white p-3 text-ink shadow-[0_18px_50px_rgb(0_0_0/.28)]">
                  {g.later && <p className="flex items-center gap-2 px-2 pt-1 pb-2 text-[.8125rem] text-muted">{later}{t("laterNote")}</p>}
                  {list(g)}
                </div>
              </details>
            ))}
            <Link href="/sign-in?next=/owner" className="nav-top">{t("list")}</Link>
            <details name="nav" className="relative">
              <summary className="nav-top px-2.5" aria-label={t("language")}><Globe aria-hidden className="size-5.5" strokeWidth={1.6} /></summary>
              <div className="absolute top-full right-0 mt-2 w-68 rounded-2xl bg-white p-5 text-sm text-ink shadow-[0_18px_50px_rgb(0_0_0/.28)]">
                <p className="text-base font-semibold">{t("languageNow")}</p>
                <p className="mt-1 text-muted">{t("languageNote")}</p>
              </div>
            </details>
            <Link href="/sign-in" aria-label={t("signIn")} title={t("signIn")} className={`ml-1 grid size-11 place-items-center rounded-full ${over ? "bg-white/85 text-ink hover:bg-white" : "bg-ink text-white hover:bg-black"}`}>
              <UserRound aria-hidden className="size-6" strokeWidth={1.6} />
            </Link>
          </nav>
          <details className="group lg:hidden">
            <summary className="nav-top px-3">
              <span className="sr-only">{t("menu")}</span>
              <Menu aria-hidden className="size-6 group-open:hidden" /><X aria-hidden className="hidden size-6 group-open:block" />
            </summary>
            <nav aria-label={t("label")} className="absolute inset-x-3 top-17 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl bg-white p-4 text-ink shadow-[0_18px_50px_rgb(0_0_0/.35)]">
              {groups.map((g) => (
                <details key={g.id} name="nav-phone" className="border-b border-line py-1">
                  <summary className="nav-top flex w-full justify-between px-2 text-base">
                    <span className="flex items-center gap-2">{g.label}{g.later && later}</span><ChevronDown aria-hidden className="turn size-5" />
                  </summary>
                  <div className="pt-1 pb-3">{list(g)}</div>
                </details>
              ))}
              <Link href="/how-it-works" className="flex min-h-12 items-center border-b border-line px-2 font-medium">{t("how")}</Link>
              <Link href="/sign-in?next=/owner" className="flex min-h-12 items-center px-2 font-medium">{t("list")}</Link>
              <Link href="/sign-in" className="btn btn-main mt-3 w-full">{t("signIn")}</Link>
            </nav>
          </details>
        </NavMenus>
      </div>
    </header>
  );
}
