/** Copies the table definitions from drizzle/ into the code, because the host does not ship that folder with the running app. */
import { readFileSync, writeFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(`../drizzle/${file}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const journal = JSON.parse(read("meta/_journal.json"));
const files = Object.fromEntries(journal.entries.map(({ tag }) => [`${tag}.sql`, read(`${tag}.sql`)]));
writeFileSync(new URL("../src/db/migrations.json", import.meta.url), `${JSON.stringify({ journal, files }, null, 2)}\n`);
