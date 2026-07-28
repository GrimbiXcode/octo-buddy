import { describe, expect, it } from "vitest";
import { openDatabase } from "../connection.js";
import { ensureDefaultSettings } from "../seed.js";
import { getSettings, updateSettings } from "./settings.repo.js";

describe("settings.repo", () => {
  it("returns the seeded default settings", () => {
    const db = openDatabase(":memory:");
    ensureDefaultSettings(db);

    expect(getSettings(db)).toEqual({
      mistralApiKey: null,
      defaultTargetLanguage: "en",
      translationEnabled: false,
      defaultSkillId: null,
      screenshotShortcut: "CommandOrControl+Shift+O",
    });
  });

  it("applies a partial update and persists it", () => {
    const db = openDatabase(":memory:");
    ensureDefaultSettings(db);

    const updated = updateSettings(db, { mistralApiKey: "key-123", translationEnabled: true });
    expect(updated.mistralApiKey).toBe("key-123");
    expect(updated.translationEnabled).toBe(true);
    expect(updated.defaultTargetLanguage).toBe("en");

    expect(getSettings(db)).toEqual(updated);
  });
});
