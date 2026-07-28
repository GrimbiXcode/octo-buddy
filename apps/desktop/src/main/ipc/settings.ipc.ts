import { ipcMain } from "electron";
import type Database from "better-sqlite3";
import type { Settings } from "@octo-buddy/shared";
import { getSettings, updateSettings } from "../db/repositories/settings.repo.js";

export function registerSettingsIpc(db: Database.Database): void {
  ipcMain.handle("settings:get", () => getSettings(db));
  ipcMain.handle("settings:update", (_event, patch: Partial<Settings>) => updateSettings(db, patch));
}
