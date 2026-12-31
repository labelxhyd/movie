import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/search", "/search?scene=King+addresses+his+soldiers+before+the+war+at+sunset", "/search?scene=asdf", "/search?scene=inside+a+police+station",
  "/places/golconda-fort-hyderabad", "/places/apollo-hospitals-hyderabad", "/how-it-works", "/sign-in", "/terms", "/privacy", "/photo-credits", "/resources", "/professionals",
];

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1440, 900]]) {
  test(`pages fit at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/404|tile/.test(m.text()) && errors.push(m.text()));
    for (const [i, path] of PAGES.entries()) {
      const reply = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect([200, 404], path).toContain(reply?.status());
      await page.waitForTimeout(400);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(wide, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
      expect(await page.locator("h1").count(), path).toBe(1);
      if (width >= 390) {
        const small = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>("main a, main button, main input:not([type=hidden]):not(.sr-only), main select, main summary")]
            .filter((e) => e.checkVisibility() && !e.closest("article h3, p, figcaption, label, .leaflet-container"))
            .map((e) => ({ text: (e.innerText || e.getAttribute("name") || "").slice(0, 30), h: e.getBoundingClientRect().height }))
            .filter((e) => e.h > 0 && e.h < 24));
        expect(small, path).toEqual([]);
      }
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${width}-${i}.jpg`, type: "jpeg", quality: 60, fullPage: false });
    }
    expect(errors).toEqual([]);
  });
}
