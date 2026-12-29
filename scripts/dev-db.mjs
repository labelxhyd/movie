// A private MySQL for development. Data is kept in .dev-db (ignored by Git).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createDB } from "mysql-memory-server";

const dbPath = path.resolve(".dev-db");
mkdirSync(dbPath, { recursive: true });
const db = await createDB({ dbName: "app", port: 3511, version: "8.4.x" });
console.log(`DATABASE_URL=mysql://${db.username}@127.0.0.1:${db.port}/${db.dbName}`);
process.on("SIGINT", async () => {
  await db.stop();
  process.exit(0);
});
