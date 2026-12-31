import { describe, expect, it } from "vitest";
import { readScene } from "@/modules/search/read-scene";
import { WHEN, withTime } from "@/modules/search/when";

describe("time of day", () => {
  it("joins the scene and is understood by the search", () => {
    const tag = { dawn: "dawn", day: "sun", sunset: "sunset", night: "night" } as const;
    for (const when of WHEN) expect(readScene(withTime("two friends talk", when, 500)).tags).toContain(tag[when]);
  });
  it("works alone, ignores unknown values and keeps the length limit", () => {
    expect(withTime("", "night", 500)).toBe("At night");
    expect(withTime("a chase", "<script>", 500)).toBe("a chase");
    expect(withTime("a chase.", "night", 500)).toBe("a chase, at night");
    const long = withTime("x".repeat(600), "sunset", 500);
    expect(long.length).toBeLessThanOrEqual(500);
    expect(long.endsWith(", at sunset")).toBe(true);
  });
});
