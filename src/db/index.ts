import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "@/lib/env";
import * as schema from "./schema";

export type Db = MySql2Database<typeof schema>;

export class DatabaseNotConfigured extends Error {
  constructor() {
    super("DATABASE_URL is not set.");
  }
}

/** Dates are stored and read as UTC everywhere. */
export function connect(uri: string, connectionLimit = 5) {
  const pool = mysql.createPool({ uri, connectionLimit, timezone: "Z", enableKeepAlive: true });
  return { pool, db: drizzle(pool, { schema, mode: "default" }) as unknown as Db };
}

const store = globalThis as unknown as { __db?: Db };

export function getDb(): Db {
  if (!store.__db) {
    if (!env.databaseUrl) throw new DatabaseNotConfigured();
    store.__db = connect(env.databaseUrl).db;
  }
  return store.__db;
}
