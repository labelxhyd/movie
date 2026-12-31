"use client";

import { Armchair, CalendarClock, Camera, ChevronDown, Clapperboard, MapPin, Pause, Play, Search, Sparkles, Users, Video } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Link } from "@/i18n/navigation";
import { findAction } from "@/modules/search/actions";
import { WHEN } from "@/modules/search/when";

/** Each photo brings its own example scene into the search box. */
const SLIDES = [
  { id: "dusk", at: "object-[50%_40%]" },
  { id: "night", at: "object-[60%_50%]" },
  { id: "crew", at: "object-[50%_70%]" },
] as const;
const ICONS = [MapPin, Video, Camera, Armchair, Users, Clapperboard];

function Go() {
  const t = useTranslations("search");
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} aria-live="polite" className="btn btn-main min-h-14 w-full px-8 text-lg font-semibold lg:w-auto">
      <Search aria-hidden className="size-5" />{pending ? t("readingShort") : t("go")}
    </button>
  );
}

export function HomeHero({ states, towns, popular }: { states: string[]; towns: string[]; popular: { label: string; href: string }[] }) {
  const t = useTranslations("home");
  const s = useTranslations("search");
  const [at, setAt] = useState(0);
  const [play, setPlay] = useState(false);
  const [seen, setSeen] = useState(1);
  useEffect(() => {
    // Moving pictures start only after the first screen has loaded, and never for people who asked for less motion.
    const timer = setTimeout(() => {
      setSeen(SLIDES.length);
      setPlay(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!play) return;
    const timer = setInterval(() => setAt((i) => (i + 1) % SLIDES.length), 7000);
    return () => clearInterval(timer);
  }, [play]);

  return (
    <section onFocus={(e) => e.target.closest("form") && setPlay(false)} className="on-dark relative isolate flex min-h-[min(100svh,58rem)] flex-col justify-center overflow-hidden bg-[#141312] text-white">
      {SLIDES.slice(0, seen).map((x, i) => (
        <Image key={x.id} src={`/photos/hero-${x.id}.jpg`} alt="" fill preload={i === 0} sizes="100vw" className={`-z-20 object-cover ${x.at} motion-safe:transition-opacity motion-safe:duration-1000 ${at === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(12_11_10/.72)_0%,rgb(12_11_10/.5)_35%,rgb(12_11_10/.58)_70%,rgb(12_11_10/.8)_100%)]" />
      <div className="mx-auto w-full max-w-[82rem] px-4 pt-28 pb-10 text-center sm:px-8 lg:pt-32">
        <ul aria-hidden className="flex justify-center gap-5 sm:gap-10">
          {ICONS.map((Icon, i) => <li key={i}><Icon className="size-6 sm:size-9" strokeWidth={1.25} /></li>)}
        </ul>
        <h1 className="mt-6 text-[clamp(2.125rem,10.25vw,2.75rem)] sm:text-[clamp(2.75rem,6.2vw,5rem)] leading-[1.06] font-bold tracking-[-0.025em]">
          <span className="block">{t("heroLine1")}</span> <span className="block">{t("heroLine2")}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[60ch] text-lg text-balance sm:text-xl lg:max-w-none">{t("heroText")}</p>

        <form action={findAction} className="mt-9 grid items-center gap-2 rounded-[1.75rem] bg-white p-3 text-left text-ink shadow-[0_24px_70px_rgb(0_0_0/.4)] lg:grid-cols-[minmax(0,1fr)_13rem_12.5rem_auto] lg:gap-0">
          <div className="hero-field flex min-h-15 flex-col justify-center rounded-[1.25rem] border-[1.5px] border-[#d9b8e6] px-4 py-2 sm:flex-row sm:items-center sm:justify-start sm:gap-4 lg:rounded-full lg:px-5">
            <label htmlFor="scene" className="flex shrink-0 items-center gap-2 font-semibold"><Sparkles aria-hidden className="size-4.5" strokeWidth={1.75} />{s("label")}</label>
            <input id="scene" name="scene" maxLength={500} autoComplete="off" placeholder={t(`slides.${SLIDES[at].id}`)} className="min-h-9 w-full min-w-0 text-ellipsis placeholder:text-[#5c6670] focus-visible:outline-none sm:border-l sm:border-line sm:pl-4" />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:contents">
            <Pick icon={<MapPin aria-hidden className="size-6 shrink-0 max-[23rem]:hidden" strokeWidth={1.5} />} id="where" name="town" label={t("where")}>
              <option value="">{t("anywhere")}</option>
              {states.map((x) => <option key={x}>{x}</option>)}
              {towns.map((x) => <option key={x}>{x}</option>)}
            </Pick>
            <Pick icon={<CalendarClock aria-hidden className="size-6 shrink-0 max-[23rem]:hidden" strokeWidth={1.5} />} id="when" name="when" label={t("when")}>
              <option value="">{t("anytime")}</option>
              {WHEN.map((x) => <option key={x} value={x}>{t(`times.${x}`)}</option>)}
            </Pick>
          </div>
          <Go />
        </form>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <h2 className="w-full text-base font-medium tracking-normal sm:mr-2 sm:w-auto">{t("popular")}</h2>
          {popular.map((x) => (
            <Link key={x.label} href={x.href} className="inline-flex min-h-11 items-center rounded-full border border-white/25 bg-white/15 px-5 text-[.9375rem] font-medium backdrop-blur-sm hover:bg-white/30">{x.label}</Link>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-1">
          {SLIDES.map((x, i) => (
            <button key={x.id} type="button" aria-label={t("photo", { n: i + 1 })} aria-pressed={at === i} onClick={() => { setSeen(SLIDES.length); setPlay(false); setAt(i); }} className="grid h-11 place-items-center px-1">
              <span className={`block h-1.5 rounded-full transition-all ${at === i ? "w-10 bg-white" : "w-5 bg-white/50"}`} />
            </button>
          ))}
          <button type="button" onClick={() => { setSeen(SLIDES.length); setPlay(!play); }} aria-label={play ? t("pause") : t("play")} className="grid size-11 place-items-center">
            {play ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}

function Pick({ icon, id, name, label, children }: { icon: React.ReactNode; id: string; name: string; label: string; children: React.ReactNode }) {
  return (
    <div className="hero-field relative flex min-h-15 min-w-0 items-center gap-3 rounded-2xl px-3 max-lg:border max-lg:border-line lg:mx-2 lg:pl-4">
      {icon}
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="block text-[.8125rem] leading-tight">{label}</label>
        <select id={id} name={name} className="bare-select pr-5">{children}</select>
      </div>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 bottom-3.5 size-4" />
    </div>
  );
}
