import { describe, expect, it } from "vitest";
import { BUILTIN_SKILLS } from "@octo-buddy/shared";
import { openDatabase } from "../connection.js";
import { seedBuiltinSkills } from "../seed.js";
import {
  BuiltinSkillImmutableError,
  createSkill,
  deleteSkill,
  listSkills,
  SkillNotFoundError,
  updateSkill,
} from "./skills.repo.js";

describe("skills.repo", () => {
  it("creates a custom skill and lists it alongside seeded builtins", () => {
    const db = openDatabase(":memory:");
    seedBuiltinSkills(db);

    const custom = createSkill(db, {
      name: "Custom",
      description: "desc",
      promptTemplate: "template",
    });
    expect(custom.isBuiltin).toBe(false);

    const listed = listSkills(db);
    expect(listed).toHaveLength(BUILTIN_SKILLS.length + 1);
    expect(listed.find((s) => s.id === custom.id)).toEqual(custom);
  });

  it("updates and deletes a custom skill", () => {
    const db = openDatabase(":memory:");
    const custom = createSkill(db, { name: "Custom", description: null, promptTemplate: "t" });

    const updated = updateSkill(db, {
      id: custom.id,
      name: "Renamed",
      description: "now has one",
      promptTemplate: "t2",
    });
    expect(updated.name).toBe("Renamed");
    expect(updated.description).toBe("now has one");

    deleteSkill(db, custom.id);
    expect(listSkills(db)).toHaveLength(0);
  });

  it("rejects modifying or deleting a builtin skill", () => {
    const db = openDatabase(":memory:");
    seedBuiltinSkills(db);
    const builtinId = BUILTIN_SKILLS[0].id;

    expect(() =>
      updateSkill(db, { id: builtinId, name: "x", description: null, promptTemplate: "y" }),
    ).toThrow(BuiltinSkillImmutableError);
    expect(() => deleteSkill(db, builtinId)).toThrow(BuiltinSkillImmutableError);
  });

  it("throws SkillNotFoundError for an unknown id", () => {
    const db = openDatabase(":memory:");
    expect(() =>
      updateSkill(db, { id: "missing", name: "x", description: null, promptTemplate: "y" }),
    ).toThrow(SkillNotFoundError);
    expect(() => deleteSkill(db, "missing")).toThrow(SkillNotFoundError);
  });
});
