import path from "node:path";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import mysql from "mysql2/promise";

/** Brings the tables up to date. The lock stops two app processes doing it together. */
export async function runMigrations(uri: string, folder = path.join(process.cwd(), "drizzle")) {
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
}
