import { STATES, type State, TOWNS } from "@/modules/places/catalog";
import { fromParam, readScene, type SceneRead } from "./read-scene";
import { type Kind, KINDS, type Tag, TAGS } from "./vocab";

export const SCENE_MAX = 500;
export const PAGE_SIZE = 24;

/** Looks offered as filters. Every one of them suits several kinds of place. */
export const LOOKS: Tag[] = [
  "water", "greenery", "heights", "stone", "pillars", "courtyard", "corridor", "bighall", "machines", "glass", "lawn", "steps",
  "eerie", "romantic", "joyful", "peaceful", "grand", "rich", "gritty", "lonely", "ancient", "modern",
];

export type Query = {
  scene: string;
  read: SceneRead;
  kinds: Kind[];
  looks: Tag[];
  setting?: "indoors" | "outdoors";
  state?: State;
  town?: string;
  page: number;
};
type Params = Record<string, string | string[] | undefined>;
const many = (value: string | string[] | undefined) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);
const one = (value: string | string[] | undefined) => many(value)[0] ?? "";

export function parseQuery(params: Params): Query {
  const scene = one(params.scene).slice(0, SCENE_MAX);
  const setting = one(params.setting);
  const town = one(params.town);
  return {
    scene,
    read: params.read === undefined ? readScene(scene) : fromParam(one(params.read)),
    kinds: [...new Set(many(params.kind))].filter((k): k is Kind => Object.hasOwn(KINDS, k)),
    looks: [...new Set(many(params.look))].filter((k): k is Tag => Object.hasOwn(TAGS, k)),
    setting: setting === "indoors" || setting === "outdoors" ? setting : undefined,
    state: STATES.find((s) => s === one(params.state)),
    town: TOWNS.includes(town) ? town : undefined,
    page: Math.min(50, Math.max(1, Math.trunc(Number(one(params.page))) || 1)),
  };
}

export type HrefParts = { scene?: string; read?: string; kinds?: Kind[]; looks?: Tag[]; setting?: string; state?: string; town?: string; page?: number };

export function searchHref(q: HrefParts) {
  const p = new URLSearchParams();
  if (q.scene) p.set("scene", q.scene);
  if (q.scene && q.read !== undefined) p.set("read", q.read);
  for (const k of q.kinds ?? []) p.append("kind", k);
  for (const l of q.looks ?? []) p.append("look", l);
  if (q.setting) p.set("setting", q.setting);
  if (q.state) p.set("state", q.state);
  if (q.town) p.set("town", q.town);
  if (q.page && q.page > 1) p.set("page", String(q.page));
  const text = p.toString();
  return text ? `/search?${text}` : "/search";
}
