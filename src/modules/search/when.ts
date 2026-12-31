/** Time of day for the shot. The words join the scene, so the search and the AI both read them. */
export const WHEN = ["dawn", "day", "sunset", "night"] as const;
export type When = (typeof WHEN)[number];
const WORDS: Record<When, string> = { dawn: "at sunrise", day: "in the daytime", sunset: "at sunset", night: "at night" };

export function withTime(scene: string, when: string, max: number) {
  if (!WHEN.includes(when as When)) return scene.slice(0, max);
  const words = WORDS[when as When];
  if (!scene) return words[0].toUpperCase() + words.slice(1);
  return `${scene.slice(0, max - words.length - 2).replace(/[\s,.]+$/, "")}, ${words}`;
}
