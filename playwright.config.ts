import { defineConfig } from "@playwright/test";

/** Needs the development server (npm run dev) with a database (npm run db:dev). */
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 2,
  use: { baseURL: process.env.E2E_URL ?? "http://localhost:3510", trace: "retain-on-failure", launchOptions: { executablePath: process.env.E2E_BROWSER || undefined } },
});
