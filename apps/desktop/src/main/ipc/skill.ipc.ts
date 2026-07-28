import { ipcMain } from "electron";
import type Database from "better-sqlite3";
import { createSkill, deleteSkill, listSkills, updateSkill } from "../db/repositories/skills.repo.js";

export function registerSkillIpc(db: Database.Database): void {
  ipcMain.handle("skill:list", () => listSkills(db));

  ipcMain.handle(
    "skill:create",
    (_event, args: { name: string; description: string | null; promptTemplate: string }) =>
      createSkill(db, args),
  );

  ipcMain.handle(
    "skill:update",
    (
      _event,
      args: { id: string; name: string; description: string | null; promptTemplate: string },
    ) => updateSkill(db, args),
  );

  ipcMain.handle("skill:delete", (_event, args: { id: string }) => {
    deleteSkill(db, args.id);
    return { deleted: true as const };
  });
}
