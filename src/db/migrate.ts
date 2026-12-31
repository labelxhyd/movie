import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2/promise";
import packed from "./migrations.json";

/** Drizzle only reads table definitions from a folder, so the packed copy is written to a temporary one. */
async function unpack() {
  const folder = await mkdtemp(path.join(tmpdir(), "app-migrations-"));
  await mkdir(path.join(folder, "meta"));
  await writeFile(path.join(folder, "meta", "_journal.json"), JSON.stringify(packed.journal));
  for (const [name, sql] of Object.entries(packed.files)) await writeFile(path.join(folder, name), sql);
  return folder;
}

/** Brings the tables up to date. The lock stops two app processes doing it together. */
export async function runMigrations(uri: string) {
  const folder = await unpack();
  try {
    const connection = await mysql.createConnection({ uri, timezone: "Z" });
    try {
      const [rows] = await connection.query("SELECT GET_LOCK('app_migrations', 60) AS locked");
      if ((rows as { locked: number }[])[0]?.locked !== 1) {
        throw new Error("Another process is still updating the database.");
      }
      await migrate(drizzle(connection), { migrationsFolder: folder });
    } finally {
      await connection.end();
    }
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
