import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type { Skill } from "@octo-buddy/shared";

interface SkillRow {
  id: string;
  name: string;
  description: string | null;
  prompt_template: string;
  is_builtin: number;
  created_at: string;
  updated_at: string;
}

export class SkillNotFoundError extends Error {
  constructor(id: string) {
    super(`Skill not found: ${id}`);
  }
}

export class BuiltinSkillImmutableError extends Error {
  constructor(id: string) {
    super(`Builtin skill cannot be modified: ${id}`);
  }
}

function toSkill(row: SkillRow): Skill {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    promptTemplate: row.prompt_template,
    isBuiltin: row.is_builtin === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getSkillRow(db: Database.Database, id: string): SkillRow {
  const row = db.prepare(`SELECT * FROM skills WHERE id = ?`).get(id) as SkillRow | undefined;
  if (!row) throw new SkillNotFoundError(id);
  return row;
}

export function listSkills(db: Database.Database): Skill[] {
  const rows = db
    .prepare(`SELECT * FROM skills ORDER BY is_builtin DESC, name ASC`)
    .all() as SkillRow[];
  return rows.map(toSkill);
}

export function createSkill(
  db: Database.Database,
  input: { name: string; description: string | null; promptTemplate: string },
): Skill {
  const now = new Date().toISOString();
  const row: SkillRow = {
    id: randomUUID(),
    name: input.name,
    description: input.description,
    prompt_template: input.promptTemplate,
    is_builtin: 0,
    created_at: now,
    updated_at: now,
  };
  db.prepare(
    `INSERT INTO skills (id, name, description, prompt_template, is_builtin, created_at, updated_at)
     VALUES (@id, @name, @description, @prompt_template, @is_builtin, @created_at, @updated_at)`,
  ).run(row);
  return toSkill(row);
}

export function updateSkill(
  db: Database.Database,
  input: { id: string; name: string; description: string | null; promptTemplate: string },
): Skill {
  const existing = getSkillRow(db, input.id);
  if (existing.is_builtin === 1) throw new BuiltinSkillImmutableError(input.id);
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE skills SET name = @name, description = @description, prompt_template = @prompt_template, updated_at = @updated_at
     WHERE id = @id`,
  ).run({
    id: input.id,
    name: input.name,
    description: input.description,
    prompt_template: input.promptTemplate,
    updated_at: now,
  });
  return toSkill({
    ...existing,
    name: input.name,
    description: input.description,
    prompt_template: input.promptTemplate,
    updated_at: now,
  });
}

export function deleteSkill(db: Database.Database, id: string): void {
  const existing = getSkillRow(db, id);
  if (existing.is_builtin === 1) throw new BuiltinSkillImmutableError(id);
  db.prepare(`DELETE FROM skills WHERE id = ?`).run(id);
}
