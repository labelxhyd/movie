import path from "node:path";
import { createDB } from "mysql-memory-server";
import type { TestProject } from "vitest/node";

export default async function setup(project: TestProject) {
  const server = await createDB({ dbName: "test", version: "8.4.x" });
  const uri = `mysql://${server.username}@127.0.0.1:${server.port}/${server.dbName}`;
  const { runMigrations } = await import("../src/db/migrate");
  const folder = path.resolve("drizzle");
  await runMigrations(uri, folder);
  await runMigrations(uri, folder); // A second run must change nothing.
  project.provide("dbUri", uri);
  return () => server.stop();
}

declare module "vitest" {
  export interface ProvidedContext {
    dbUri: string;
  }
}
