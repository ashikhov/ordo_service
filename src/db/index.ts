import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { ensureTechnologiesTable } from "./ensureTechnologies";
import { ensureLeadsTable } from "./ensureLeads";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

function defaultDbPath(): string {
  return process.env.DATABASE_URL?.replace(/^file:/, "") ?? "./data/site.sqlite";
}

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;
let sqliteRaw: Database.Database | null = null;

export function getDbPath(): string {
  const p = defaultDbPath();
  mkdirSync(dirname(p), { recursive: true });
  return p;
}

export function getDb() {
  if (!dbInstance) {
    const path = getDbPath();
    sqliteRaw = new Database(path);
    sqliteRaw.pragma("journal_mode = WAL");
    ensureTechnologiesTable(sqliteRaw);
    ensureLeadsTable(sqliteRaw);
    dbInstance = drizzle(sqliteRaw, { schema });
  }
  return dbInstance;
}

export function closeDb() {
  sqliteRaw?.close();
  sqliteRaw = null;
  dbInstance = null;
}

export type Db = ReturnType<typeof getDb>;
export { schema };
