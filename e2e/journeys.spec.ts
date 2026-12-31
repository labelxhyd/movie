import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";

async function signIn(page: Page, email: string, next = "/dashboard") {
  const file = path.join(".dev-mail", `${encodeURIComponent(email)}.json`);
  await rm(file, { force: true });
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Email me a code" }).click();
  await expect(page.getByLabel("6-digit code")).toBeVisible();
  const code = JSON.parse(await readFile(file, "utf8")).text.match(/\d{6}/)[0];
  await page.getByLabel("6-digit code").fill(code);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}
async function setUp(page: Page, name: string, kind: "film" | "owner") {
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel(kind === "film" ? "I am looking for places to shoot" : "I have a place to list").check();
  if (kind === "film") await page.getByLabel("Your work").selectOption({ index: 1 });
  await page.getByRole("checkbox", { name: /I agree/ }).check();
  await page.getByRole("button", { name: "Create my account" }).click();
}
const fresh = (who: string) => `${who}-${Date.now()}@example.com`;

test("a visitor finds a place from a scene", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe your scene").fill("Ghost appears in an abandoned fort at night, not a temple");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\?/);
  await expect(page.getByText("We read your scene as")).toBeVisible();
  const cards = page.locator("article");
  await expect(cards.first()).toContainText("Fort");
  await expect(page.locator(".leaflet-container")).toBeVisible();
  await expect(page.getByRole("link", { name: "OpenStreetMap" })).toBeVisible();

  await page.getByRole("link", { name: "Remove Fort", exact: true }).click();
  await expect(page.getByRole("link", { name: "Remove Fort", exact: true })).toHaveCount(0);

  const name = await cards.first().getByRole("heading").innerText();
  await cards.first().getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.getByText("The owner has not joined yet")).toBeVisible();
});

test("filters, pages and clearing work", async ({ page }) => {
  await page.goto("/search");
  await page.getByText("Kind of place", { exact: true }).click();
  await page.getByRole("checkbox", { name: "Temple" }).check();
  await page.getByLabel("State").selectOption("Telangana");
  await page.getByRole("button", { name: "Show places" }).click();
  await expect(page).toHaveURL(/kind=temple.*state=Telangana/);
  for (const text of await page.locator("article p").filter({ hasText: "Telangana" }).allInnerTexts()) expect(text).toContain("Temple");
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/search$/);
  const first = await page.locator("article h3").first().innerText();
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of")).toBeVisible();
  expect(await page.locator("article h3").first().innerText()).not.toBe(first);
});

test("a film maker creates an account and searches", async ({ page }) => {
  await signIn(page, fresh("film"));
  await setUp(page, "Asha", "film");
  await expect(page.getByRole("heading", { name: "Hello, Asha" })).toBeVisible();
  await page.getByLabel("Describe your scene").fill("lovers meet at a railway platform");
  await page.keyboard.press("Enter");
  await expect(page.locator("article").first()).toContainText("Railway");
  await page.goto("/admin/places");
  await expect(page.getByRole("heading", { name: "Places", exact: true })).toHaveCount(0);
});

test("an owner creates an account and signs out", async ({ page }) => {
  await signIn(page, fresh("owner"));
  await setUp(page, "Ravi", "owner");
  await expect(page).toHaveURL(/\/owner/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  await page.goto("/owner");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("an admin hides a place and shows it again", async ({ page, browser }) => {
  await signIn(page, process.env.E2E_ADMIN ?? "boss@example.com", "/admin/places");
  const setup = page.getByRole("heading", { name: "Set up your account" });
  await expect(setup.or(page.getByRole("heading", { name: "Places", exact: true }))).toBeVisible();
  if (await setup.isVisible()) {
    await page.getByLabel("Your name").fill("Boss");
    const agree = page.getByRole("checkbox", { name: /I agree/ });
    if (await agree.count()) await agree.check();
    await page.getByRole("button", { name: "Create my account" }).click();
    await expect(setup).toBeHidden();
  }
  await page.goto("/admin/places?q=Kondapalli");
  const row = page.locator("li", { has: page.getByText("On the site") }).first();
  const address = (await row.getByRole("link").first().getAttribute("href"))!;
  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.goto(address))?.status()).toBe(200);
  await row.locator("summary").click();
  await row.getByLabel("Reason").fill("no");
  await row.getByRole("button", { name: "Hide this place" }).click();
  await expect(row.getByRole("alert")).toBeVisible();
  await row.getByLabel("Reason").fill("The owner asked us");
  await row.getByRole("button", { name: "Hide this place" }).click();
  await expect(page.locator("summary").first()).toHaveText("Show it again");
  await expect(page.getByText("Hidden", { exact: true })).toBeVisible();
  expect((await visitor.goto(address))?.status()).toBe(404);

  await page.locator("summary").first().click();
  await page.getByLabel("Reason").first().fill("The owner agreed");
  await page.getByRole("button", { name: "Show it again" }).first().click();
  await expect(page.locator("summary").first()).toHaveText("Hide this place");
  expect((await visitor.goto(address))?.status()).toBe(200);
});

test("filters open on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/search");
  await expect(page.getByLabel("Town")).toBeHidden();
  await page.getByText("Filters", { exact: true }).click();
  await page.getByLabel("Town").selectOption("Warangal");
  await page.getByRole("button", { name: "Show places" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("in and around Warangal");
});

test("home search keeps the place and the time of day", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Describe your scene").fill("a king speaks to his soldiers");
  await page.getByLabel("Where?").selectOption("Hyderabad");
  await page.getByLabel("When?").selectOption("night");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.waitForURL(/\/search\?/);
  expect(page.url()).toContain("town=Hyderabad");
  await expect(page.getByLabel("Describe your scene")).toHaveValue("a king speaks to his soldiers, at night");

  // Only a state, with no scene written.
  await page.goto("/");
  await page.getByLabel("Where?").selectOption("Telangana");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.waitForURL(/state=Telangana/);
});

test("menus open, close and lead to the right pages", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const fort = nav.getByRole("link", { name: /Forts & Palaces/ });
  const cast = nav.getByRole("link", { name: /Cast & Talent/ });
  await nav.getByText("Explore Locations").click();
  await expect(fort).toBeVisible();
  await nav.getByText("For Professionals").click();
  await expect(cast).toBeVisible();
  await expect(fort).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(cast).toBeHidden();
  await nav.getByText("Explore Locations").click();
  await page.mouse.click(300, 700);
  await expect(fort).toBeHidden();
  await nav.getByText("Explore Locations").click();
  await fort.click();
  await page.waitForURL(/\/search\?kind=/);
  await page.getByRole("navigation", { name: "Main" }).getByText("Rent & Resources").click();
  await page.getByRole("link", { name: /Equipment Rental/ }).click();
  await page.waitForURL(/\/resources#equipment/);
  await expect(page.getByText("Not open yet")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/professionals");
  await page.locator("header summary:visible").first().click();
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toBeVisible();
});
