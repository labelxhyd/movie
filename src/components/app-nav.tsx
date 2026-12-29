"use client";

import { Link, usePathname } from "@/i18n/navigation";

/** A bar at the bottom of the screen on phones, links in the header from tablets up. */
export function AppNav({ items, label }: { items: { href: string; label: string }[]; label: string }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:static md:mr-auto md:border-0 md:pb-0">
      <ul className="flex md:gap-2">
        {items.map((item) => (
          <li key={item.href} className="min-w-0 flex-1">
            <Link
              href={item.href}
              aria-current={path === item.href ? "page" : undefined}
              className="flex min-h-14 items-center justify-center border-t-3 border-transparent px-1 text-center text-sm leading-tight aria-[current=page]:border-green aria-[current=page]:font-semibold md:min-h-11 md:border-t-0 md:border-b-3 md:px-3 md:text-base md:whitespace-nowrap"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
