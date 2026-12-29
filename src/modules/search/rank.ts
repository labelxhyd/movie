import { type Place, TOWNS } from "@/modules/places/catalog";
import { normalize, type SceneRead } from "./read-scene";
import { type Group, type Kind, KINDS, KIND_IDS, MISSING, type Tag, TAGS } from "./vocab";

export type Match = { place: Place; score: number; strong: boolean; fits: Tag[]; check: Tag[] };

const FITS = Object.fromEntries(
  KIND_IDS.map((id) => [id, Object.fromEntries(KINDS[id].fits.split(" ").map((x) => [x.slice(0, -1), Number(x.at(-1))]))]),
) as Record<Kind, Partial<Record<Tag, number>>>;

/** What happens and what must be seen matter more than light, which a crew can change. */
const WEIGHT: Record<Group, number> = { activity: 3, feature: 2.5, mood: 2, period: 2.5, light: 0.8, setting: 1.2 };
const VALUE = [0, 0.25, 0.65, 1];

export const fitOf = (place: Place, tag: Tag) => (place.extra.includes(tag) ? 3 : (FITS[place.kind][tag] ?? 0));
export const kindFits = (kind: Kind, level = 3) =>
  (Object.keys(FITS[kind]) as Tag[]).filter((tag) => (FITS[kind][tag] ?? 0) >= level);

function scoreOf(place: Place, read: SceneRead) {
  if (read.avoidKinds.includes(place.kind)) return 0;
  let total = 0;
  let got = 0;
  let clash = 1;
  for (const tag of read.tags) {
    const weight = WEIGHT[TAGS[tag].group];
    total += weight;
    got += weight * VALUE[fitOf(place, tag)];
    if (place.extra.includes(tag)) got += 0.1;
    // A wedding needs a place where weddings happen, however well the rest fits.
    if (!fitOf(place, tag) && weight >= 2.5) clash *= 0.8;
  }
  const fit = total ? clash * Math.min(1, got / total) : 0;
  const named = read.kinds.includes(place.kind);
  const near = Math.min(...read.missing.map((id) => MISSING[id].near.indexOf(place.kind)).map((i) => (i < 0 ? 9 : i)), 9);
  let score = fit;
  if (named) score = 0.7 + 0.3 * (total ? fit : 1);
  else if (near < 9) score = (read.kinds.length ? 0.3 : 0.5) - near * 0.05 + 0.35 * fit;
  else if (read.kinds.length) score = 0.55 * fit;
  else if (read.missing.length) score = 0.75 * fit;
  else if (!total) score = read.avoidTags.length || read.avoidKinds.length ? 0.4 : 0;
  for (const tag of read.avoidTags) score -= 0.3 * VALUE[fitOf(place, tag)];
  return score;
}

/** Best places for the scene. Near-equal results are mixed, so one kind or town does not fill the first screen. */
export function rankPlaces(places: Place[], read: SceneRead): Match[] {
  const scored = places
    .map((place) => ({ place, score: scoreOf(place, read) }))
    .sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  const pool = scored.filter((m) => m.score >= Math.max(0.25, best * 0.5));
  const ordered: typeof pool = [];
  const kindCount = new Map<string, number>();
  const townCount = new Map<string, number>();
  const step = read.kinds.length === 1 ? 0 : 0.02;
  while (pool.length && ordered.length < 120) {
    let at = 0;
    let top = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const { place, score } = pool[i];
      const value = score - step * (kindCount.get(place.kind) ?? 0) - 0.012 * (townCount.get(place.town) ?? 0);
      if (value > top) [top, at] = [value, i];
    }
    const [next] = pool.splice(at, 1);
    kindCount.set(next.place.kind, (kindCount.get(next.place.kind) ?? 0) + 1);
    townCount.set(next.place.town, (townCount.get(next.place.town) ?? 0) + 1);
    ordered.push(next);
  }
  return [...ordered, ...pool].map(({ place, score }) => ({
    place,
    score,
    strong: score >= 0.6,
    fits: read.tags.filter((tag) => fitOf(place, tag) >= 2),
    check: read.tags.filter((tag) => fitOf(place, tag) < 2),
  }));
}

const TOWN_NAMES: Record<string, string> = {
  vizag: "Visakhapatnam", waltair: "Visakhapatnam", hyd: "Hyderabad", secunderabad: "Hyderabad", bezawada: "Vijayawada",
  rajamahendravaram: "Rajahmundry", tirumala: "Tirupati", hanamkonda: "Warangal", cuddapah: "Kadapa", ananthapur: "Anantapur",
  araku: "Araku Valley", హైదరాబాద: "Hyderabad", విజయవాడ: "Vijayawada", విశాఖ: "Visakhapatnam", వైజాగ: "Visakhapatnam",
  తిరుపతి: "Tirupati", వరంగల: "Warangal", గుంటూరు: "Guntur", हैदराबाद: "Hyderabad", विशाखापत: "Visakhapatnam", विजयवाड़ा: "Vijayawada",
};

/** "in Vizag" inside the scene works like choosing the town. */
export function readTown(scene: string): string | undefined {
  const text = ` ${normalize(scene)} `;
  const known = TOWNS.find((town) => text.includes(` ${town.toLowerCase()} `));
  if (known) return known;
  const key = Object.keys(TOWN_NAMES).find((name) => (/^[a-z]/.test(name) ? text.includes(` ${name} `) : text.includes(` ${normalize(name)}`)));
  return key ? TOWN_NAMES[key] : undefined;
}

/** A short text such as "Golconda" or "Hussain Sagar" may simply be the name of a place. */
export function findByName(places: Place[], text: string): Place[] {
  const words = normalize(text).split(" ").filter((w) => w.length > 2);
  if (!words.length || words.length > 5) return [];
  return places.filter((p) => {
    const name = ` ${normalize(p.name)} `;
    return words.every((w) => name.includes(` ${w}`));
  });
}
