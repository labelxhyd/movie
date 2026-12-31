import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PHOTOS, type Place, where } from "@/modules/places/catalog";
import type { Match } from "@/modules/search/rank";
import { KINDS, TAGS } from "@/modules/search/vocab";

export async function PlaceCard({ place, match, eager, sizes }: { place: Place; match?: Match; eager?: boolean; sizes: string }) {
  const t = await getTranslations("place");
  const names = (ids: (keyof typeof TAGS)[]) => ids.slice(0, 4).map((id) => TAGS[id].label.toLowerCase()).join(", ");
  return (
    <article className="group relative">
      <div className="relative aspect-3/2 overflow-hidden rounded-xl bg-tint">
        <Image src={PHOTOS[place.photos[0]].file} alt="" fill sizes={sizes} preload={eager} className="object-cover" />
        <p className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-2.5 py-1 text-xs text-white">{place.real ? t("realPhoto") : t("samplePhoto")}</p>
      </div>
      <h3 className="mt-3 text-lg leading-snug [overflow-wrap:anywhere]">
        <Link href={`/places/${place.id}`} className="after:absolute after:inset-0 group-hover:underline">{place.name}</Link>
      </h3>
      <p className="mt-1 text-sm text-muted">{t("kindIn", { kind: KINDS[place.kind].label, where: where(place) })}</p>
      {match && match.fits.length > 0 && <p className="mt-2 text-sm"><span className="font-semibold text-green">{t("fits")}</span> {names(match.fits)}</p>}
      {match && match.check.length > 0 && <p className="mt-1 text-sm text-muted">{t("check")} {names(match.check)}</p>}
    </article>
  );
}
