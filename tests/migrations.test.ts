import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import packed from "@/db/migrations.json";

it("ships every table definition inside the code (run: npm run db:generate)", () => {
  const read = (file: string) => readFileSync(`drizzle/${file}`, "utf8").replace(/\r\n/g, "\n");
  const names = readdirSync("drizzle").filter((x) => x.endsWith(".sql"));
  expect(packed.files).toEqual(Object.fromEntries(names.map((x) => [x, read(x)])));
  expect(packed.journal).toEqual(JSON.parse(read("meta/_journal.json")));
});
