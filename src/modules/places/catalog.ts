import type { Kind, Tag } from "@/modules/search/vocab";
import data from "../../../data/places.json";
import photoData from "../../../data/photos.json";

export type State = "Andhra Pradesh" | "Telangana";
export type Photo = { file: string; by: string; url: string; licence?: string; licenceUrl?: string };
export type Place = {
  id: string;
  name: string;
  kind: Kind;
  town: string;
  /** The place is outside the town, so we say "Near". */
  near: boolean;
  state: State;
  /** Rounded to about 1 km. The exact address is never stored. */
  lat: number;
  lng: number;
  /** What the place's own name tells us, on top of what its kind usually offers. */
  extra: Tag[];
  photos: string[];
  /** How many of the first photos show this very place. The rest are samples. */
  real?: number;
};

/** Most visited first. */
export const PLACES = data as Place[];
export const PHOTOS = photoData as Record<string, Photo>;
export const TOWNS = [...new Set(PLACES.map((p) => p.town))].sort();
export const STATES: State[] = ["Andhra Pradesh", "Telangana"];

const byId = new Map(PLACES.map((p) => [p.id, p]));
export const findPlace = (id: string) => byId.get(id);
export const where = (p: Pick<Place, "near" | "town" | "state">) => `${p.near ? "Near " : ""}${p.town}, ${p.state}`;
