import type Database from "better-sqlite3";

interface Migration {
  version: number;
  sql: string;
}

// PRAGMA user_version tracks which migrations have been applied, so future
// milestones (recordings, transcripts, ...) can append further steps here
// without touching what M2 already shipped.
const MIGRATIONS: Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        color TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        archived_at TEXT
      );

      CREATE TABLE skills (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        prompt_template TEXT NOT NULL,
        is_builtin INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        mistral_api_key TEXT,
        default_target_language TEXT NOT NULL,
        translation_enabled INTEGER NOT NULL,
        default_skill_id TEXT REFERENCES skills(id),
        screenshot_shortcut TEXT NOT NULL
      );
    `,
  },
];

export function migrate(db: Database.Database): void {
  const currentVersion = db.pragma("user_version", { simple: true }) as number;
  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      db.exec(migration.sql);
      db.pragma(`user_version = ${migration.version}`);
    }
  }
}
