import { describe, expect, it } from "vitest";
import { openDatabase } from "../connection.js";
import { createProject, listProjects } from "./projects.repo.js";

describe("projects.repo", () => {
  it("creates a project and lists it back", () => {
    const db = openDatabase(":memory:");
    const created = createProject(db, { name: "Kickoff", color: "#ff0000" });

    expect(created.name).toBe("Kickoff");
    expect(created.color).toBe("#ff0000");
    expect(created.archivedAt).toBeNull();
    expect(listProjects(db)).toEqual([created]);
  });

  it("lists all created projects", () => {
    const db = openDatabase(":memory:");
    const first = createProject(db, { name: "First", color: null });
    const second = createProject(db, { name: "Second", color: null });

    const ids = listProjects(db).map((p) => p.id);
    expect(ids).toHaveLength(2);
    expect(ids).toEqual(expect.arrayContaining([first.id, second.id]));
  });
});
