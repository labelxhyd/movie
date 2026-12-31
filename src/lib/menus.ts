import {
  Armchair, Camera, Castle, Church, Factory, Hammer, Hotel, type LucideIcon, MapPin, PencilLine, ScanFace, Shirt, Tent, TrainFront, Trees, Users, Video,
} from "lucide-react";
import type { Kind } from "@/modules/search/vocab";

/** Places that are open now. Each entry opens a real search. */
export const LOCATION_GROUPS: { id: "heritage" | "nature" | "worship" | "travel" | "stay" | "work"; icon: LucideIcon; kinds: Kind[] }[] = [
  { id: "heritage", icon: Castle, kinds: ["fort", "palace", "cave", "museum"] },
  { id: "nature", icon: Trees, kinds: ["beach", "forest", "hill", "lake", "waterfall"] },
  { id: "worship", icon: Church, kinds: ["temple", "church", "mosque"] },
  { id: "travel", icon: TrainFront, kinds: ["railway", "bus_station", "port", "lighthouse"] },
  { id: "stay", icon: Hotel, kinds: ["hotel", "resort", "banquet", "convention"] },
  { id: "work", icon: Factory, kinds: ["factory", "lab", "hospital", "school", "college"] },
];

/** Later phases. Each entry opens a page that says so. */
export const RESOURCES = [
  { id: "equipment", icon: Camera }, { id: "props", icon: Armchair }, { id: "production", icon: Tent }, { id: "wardrobe", icon: Shirt }, { id: "build", icon: Hammer },
] as const;
export const PROFESSIONALS = [
  { id: "cast", icon: Video }, { id: "crew", icon: Users }, { id: "creative", icon: PencilLine }, { id: "scouts", icon: MapPin }, { id: "photographers", icon: ScanFace },
] as const;
