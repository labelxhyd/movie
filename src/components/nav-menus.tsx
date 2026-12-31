"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Menus are plain <details>, so they open without this script. It adds closing by Escape, by a click outside and after a choice. */
export function NavMenus({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const open = () => [...(box.current?.querySelectorAll<HTMLDetailsElement>("details[open]") ?? [])];
    const click = (e: MouseEvent) => {
      const at = e.target as Element;
      for (const d of open()) if (!d.contains(at) || at.closest("a")) d.open = false;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      for (const d of open()) {
        if (d.contains(document.activeElement)) d.querySelector("summary")?.focus();
        d.open = false;
      }
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return <div ref={box} className={className}>{children}</div>;
}
