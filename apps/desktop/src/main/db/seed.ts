import type Database from "better-sqlite3";
import { BUILTIN_SKILLS } from "@octo-buddy/shared";

// Re-run on every startup so edits to BUILTIN_SKILLS in code (e.g. a
// reworded prompt template) propagate to existing installs.
export function seedBuiltinSkills(db: Database.Database): void {
  const now = new Date().toISOString();
  const upsert = db.prepare(`
    INSERT INTO skills (id, name, description, prompt_template, is_builtin, created_at, updated_at)
    VALUES (@id, @name, @description, @promptTemplate, 1, @now, @now)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      prompt_template = excluded.prompt_template,
      updated_at = excluded.updated_at
  `);
  const seedAll = db.transaction(() => {
    for (const skill of BUILTIN_SKILLS) {
      upsert.run({
        id: skill.id,
        name: skill.name,
        description: skill.description,
        promptTemplate: skill.promptTemplate,
        now,
      });
    }
  });
  seedAll();
}

export function ensureDefaultSettings(db: Database.Database): void {
  db.prepare(`
    INSERT OR IGNORE INTO settings
      (id, mistral_api_key, default_target_language, translation_enabled, default_skill_id, screenshot_shortcut)
    VALUES (1, NULL, 'en', 0, NULL, 'CommandOrControl+Shift+O')
  `).run();
}
