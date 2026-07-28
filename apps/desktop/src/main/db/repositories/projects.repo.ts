import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type { Project } from "@octo-buddy/shared";

interface ProjectRow {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    archivedAt: row.archived_at,
  };
}

export function createProject(
  db: Database.Database,
  input: { name: string; color: string | null },
): Project {
  const now = new Date().toISOString();
  const row: ProjectRow = {
    id: randomUUID(),
    name: input.name,
    color: input.color,
    created_at: now,
    updated_at: now,
    archived_at: null,
  };
  db.prepare(
    `INSERT INTO projects (id, name, color, created_at, updated_at, archived_at)
     VALUES (@id, @name, @color, @created_at, @updated_at, @archived_at)`,
  ).run(row);
  return toProject(row);
}

export function listProjects(db: Database.Database): Project[] {
  const rows = db.prepare(`SELECT * FROM projects ORDER BY created_at DESC`).all() as ProjectRow[];
  return rows.map(toProject);
}
