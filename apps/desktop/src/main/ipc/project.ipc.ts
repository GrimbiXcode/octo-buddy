import { ipcMain } from "electron";
import type Database from "better-sqlite3";
import { createProject, listProjects } from "../db/repositories/projects.repo.js";

export function registerProjectIpc(db: Database.Database): void {
  ipcMain.handle("project:create", (_event, args: { name: string; color: string | null }) =>
    createProject(db, args),
  );
  ipcMain.handle("project:list", () => listProjects(db));
}
