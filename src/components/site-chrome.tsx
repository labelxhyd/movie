import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { Logo } from "./logo";
import { SiteHeader } from "./site-header";

const COLUMNS = [
  { id: "find", links: [["/search", "allPlaces"], ["/how-it-works", "how"]] },
  { id: "more", links: [["/resources", "resources"], ["/professionals", "professionals"], ["/sign-in?next=/owner", "list"]] },
  { id: "legal", links: [["/terms", "terms"], ["/privacy", "privacy"], ["/photo-credits", "photos"]] },
] as const;

/** Header and footer for public pages. They hold no account data, so these pages stay fast. "hero" is a dark first screen that sits under the header. */
export async function SiteChrome({ children, wide, hero }: { children: ReactNode; wide?: boolean; hero?: ReactNode }) {
  const f = await getTranslations("footer");
  const notice = await getTranslations();
  return (
    <>
      <SiteHeader over={!!hero} wide={wide} />
      <main id="main" className="flex-1">
        {hero}
        <p className="bg-mint-soft px-4 py-2.5 text-center text-sm">{notice("notice")}</p>
        {children}
      </main>
      <footer className="on-dark bg-ink text-white">
        <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[32ch] text-white/75">{f("line")}</p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.id} aria-labelledby={`foot-${c.id}`}>
              <h2 id={`foot-${c.id}`} className="text-base">{f(c.id)}</h2>
              <ul className="mt-2 text-white/75">
                {c.links.map(([href, label]) => <li key={href}><Link href={href} className="inline-flex min-h-11 items-center hover:text-white hover:underline">{f(label)}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
      </footer>
    </>
  );
}
