import type { Place } from "@/modules/places/catalog";
import type { Query } from "./query";
import { findByName, fitOf, type Match, rankPlaces } from "./rank";
import { isEmpty } from "./read-scene";

export type Results = { matches: Match[]; mode: "scene" | "name" | "browse" | "unread" };

const plain = (places: Place[]): Match[] => places.map((place) => ({ place, score: 0, strong: false, fits: [], check: [] }));

/** Most visited first, with kinds taking turns so the first screen shows a range. */
function mixed(places: Place[]) {
  const seen = new Map<string, number>();
  return places
    .map((place, i) => {
      const turn = seen.get(place.kind) ?? 0;
      seen.set(place.kind, turn + 1);
      return { place, turn, i };
    })
    .sort((a, b) => a.turn - b.turn || a.i - b.i)
    .map((x) => x.place);
}

export function search(all: Place[], q: Query): Results {
  const places = all.filter(
    (p) =>
      (!q.kinds.length || q.kinds.includes(p.kind)) &&
      (!q.state || p.state === q.state) &&
      (!q.town || p.town === q.town) &&
      (!q.setting || fitOf(p, q.setting) >= 2) &&
      q.looks.every((look) => fitOf(p, look) >= 2),
  );
  if (!q.scene) return { matches: plain(q.kinds.length === 1 ? places : mixed(places)), mode: "browse" };
  // A single word such as "temple" fits many names, so names only decide when the words mean nothing else or few places share them.
  const named = findByName(places, q.scene);
  if (named.length && (isEmpty(q.read) || named.length <= 3)) {
    const rest = rankPlaces(places.filter((p) => !named.includes(p)), q.read);
    return { matches: [...plain(named), ...rest], mode: "name" };
  }
  if (isEmpty(q.read)) return { matches: plain(mixed(places)), mode: q.town ? "browse" : "unread" };
  return { matches: rankPlaces(places, q.read), mode: "scene" };
}
