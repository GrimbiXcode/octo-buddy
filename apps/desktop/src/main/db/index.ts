import { join } from "node:path";
import { app } from "electron";
import type Database from "better-sqlite3";
import { openDatabase } from "./connection.js";
import { ensureDefaultSettings, seedBuiltinSkills } from "./seed.js";

export function createAppDatabase(): Database.Database {
  const dbPath = join(app.getPath("userData"), "octo-buddy.sqlite3");
  const db = openDatabase(dbPath);
  seedBuiltinSkills(db);
  ensureDefaultSettings(db);
  return db;
}
