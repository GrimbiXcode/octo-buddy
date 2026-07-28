import type Database from "better-sqlite3";
import type { Settings } from "@octo-buddy/shared";

interface SettingsRow {
  mistral_api_key: string | null;
  default_target_language: string;
  translation_enabled: number;
  default_skill_id: string | null;
  screenshot_shortcut: string;
}

function toSettings(row: SettingsRow): Settings {
  return {
    mistralApiKey: row.mistral_api_key,
    defaultTargetLanguage: row.default_target_language,
    translationEnabled: row.translation_enabled === 1,
    defaultSkillId: row.default_skill_id,
    screenshotShortcut: row.screenshot_shortcut,
  };
}

// The settings table only ever holds the single row with id = 1
// (see the CHECK constraint in schema.ts); ensureDefaultSettings() creates
// it at startup, so callers can assume it's always present.
export function getSettings(db: Database.Database): Settings {
  const row = db.prepare(`SELECT * FROM settings WHERE id = 1`).get() as SettingsRow;
  return toSettings(row);
}

export function updateSettings(db: Database.Database, patch: Partial<Settings>): Settings {
  const next: Settings = { ...getSettings(db), ...patch };
  db.prepare(
    `UPDATE settings SET
       mistral_api_key = @mistralApiKey,
       default_target_language = @defaultTargetLanguage,
       translation_enabled = @translationEnabled,
       default_skill_id = @defaultSkillId,
       screenshot_shortcut = @screenshotShortcut
     WHERE id = 1`,
  ).run({
    mistralApiKey: next.mistralApiKey,
    defaultTargetLanguage: next.defaultTargetLanguage,
    translationEnabled: next.translationEnabled ? 1 : 0,
    defaultSkillId: next.defaultSkillId,
    screenshotShortcut: next.screenshotShortcut,
  });
  return next;
}
