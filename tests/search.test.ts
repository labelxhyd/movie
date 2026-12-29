import { describe, expect, it } from "vitest";
import { PHOTOS, PLACES } from "@/modules/places/catalog";
import { parseQuery, searchHref } from "@/modules/search/query";
import { fitOf, rankPlaces, readTown } from "@/modules/search/rank";
import { fromParam, readScene, toParam } from "@/modules/search/read-scene";
import { search } from "@/modules/search/search";
import { KINDS, TAGS } from "@/modules/search/vocab";
import { HELD_OUT } from "./fixtures-held-out";
import { HELD_OUT_2 } from "./fixtures-held-out-2";
import { TUNING } from "./fixtures-scenes";

const top = (scene: string, n = 6) => rankPlaces(PLACES, readScene(scene)).slice(0, n).map((m) => m.place.kind);
const run = (params: Record<string, string | string[]>) => search(PLACES, parseQuery(params));

describe("the list of places", () => {
  it("has up to 500 complete places with photos and credits", () => {
    expect(PLACES.length).toBeLessThanOrEqual(500);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
    for (const p of PLACES) {
      expect(KINDS[p.kind], p.name).toBeDefined();
      expect(p.photos.length, p.name).toBeGreaterThan(0);
      for (const key of p.photos) expect(PHOTOS[key]?.by, key).toBeTruthy();
      for (const tag of p.extra) expect(TAGS[tag], `${p.name} ${tag}`).toBeDefined();
    }
  });
  it("keeps no phone, email or exact position", () => {
    const text = JSON.stringify(PLACES);
    expect(text).not.toMatch(/@|\+91|\d{10}/);
    for (const p of PLACES) expect(Math.abs(p.lat * 100 - Math.round(p.lat * 100))).toBeLessThan(1e-6);
  });
  it("uses only known words to describe kinds", () => {
    for (const kind of Object.values(KINDS)) for (const fit of kind.fits.split(" ")) expect(fit).toMatch(/^[a-z]+[1-3]$/);
    for (const kind of Object.values(KINDS)) for (const fit of kind.fits.split(" ")) expect(TAGS, fit).toHaveProperty(fit.slice(0, -1));
  });
});

describe("reading a scene", () => {
  it("lets the longest phrase win", () => {
    expect(readScene("a railway station at night")).toMatchObject({ kinds: ["railway"], tags: ["night"] });
  });
  it("understands what the scene does not want", () => {
    expect(readScene("a prayer, but not in a temple").avoidKinds).toContain("temple");
    expect(readScene("no beach or waterfall please").avoidKinds.sort()).toEqual(["beach", "waterfall"]);
    expect(top("romantic place, no beach", 24)).not.toContain("beach");
  });
  it("copes with spelling mistakes without changing real words", () => {
    expect(readScene("an old hospitl").kinds).toEqual(["hospital"]);
    expect(readScene("a tample").kinds).toEqual(["temple"]);
    expect(readScene("a place by the window").kinds).toEqual([]);
  });
  it("reads Telugu and Hindi", () => {
    expect(readScene("గుడిలో పెళ్లి")).toMatchObject({ kinds: ["temple"], tags: ["wedding"] });
    expect(readScene("पुराने किले में").kinds).toEqual(["fort"]);
  });
  it("survives odd input", () => {
    for (const text of ["", "   ", "🎬🎬", "(((", "a".repeat(5000), "<script>alert(1)</script>", "%%%"]) expect(() => readScene(text)).not.toThrow();
  });
  it("keeps the same meaning in the address and drops unknown words", () => {
    const read = readScene("fort at night, not a temple, near a police station");
    expect(fromParam(toParam(read))).toEqual(read);
    expect(toParam(fromParam("fort,__proto__,constructor,zzz,-temple,?house,?zzz"))).toBe("fort,-temple,?house");
  });
  it("finds the town", () => {
    expect(readTown("a chase in Vizag")).toBe("Visakhapatnam");
    expect(readTown("a chase")).toBeUndefined();
  });
});

describe("results", () => {
  it.each([["scenes used for tuning", TUNING, 0.95], ["first new set", HELD_OUT, 0.85], ["second new set", HELD_OUT_2, 0.85]] as const)("puts a right kind first: %s", (_, scenes, wanted) => {
    const right = scenes.filter(([scene, any]) => any.split(" ").includes(top(scene, 1)[0])).length;
    expect(right / scenes.length).toBeGreaterThanOrEqual(wanted);
  });
  it("offers stand-ins for a kind of place we do not have", () => {
    expect(readScene("inside a police station").missing.length).toBe(1);
    expect(top("inside a police station").length).toBe(6);
  });
  it("finds a place by its name first", () => {
    const { matches, mode } = run({ scene: "Golconda" });
    expect(mode).toBe("name");
    expect(matches[0].place.name).toMatch(/golconda/i);
  });
  it("keeps every filter", () => {
    const { matches } = run({ kind: ["temple", "fort"], state: "Telangana", look: "stone" });
    expect(matches.length).toBeGreaterThan(0);
    for (const { place } of matches) {
      expect(["temple", "fort"]).toContain(place.kind);
      expect(place.state).toBe("Telangana");
      expect(fitOf(place, "stone")).toBeGreaterThanOrEqual(2);
    }
  });
  it("never repeats or loses a place across pages", () => {
    const ids = run({}).matches.map((m) => m.place.id);
    expect(ids.length).toBe(PLACES.length);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("ignores filter values it does not know", () => {
    const q = parseQuery({ kind: "castle", state: "Goa", town: "x", look: "toString", page: "-4", setting: "sideways" });
    expect(q).toMatchObject({ kinds: [], looks: [], page: 1 });
    expect(q.state ?? q.town ?? q.setting).toBeUndefined();
    expect(searchHref(q as never)).toBe("/search");
  });
});
