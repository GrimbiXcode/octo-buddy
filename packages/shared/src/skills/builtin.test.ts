import { describe, expect, it } from "vitest";
import { BUILTIN_SKILLS } from "./builtin.js";

describe("BUILTIN_SKILLS", () => {
  it("contains the generic skill with previous_notes and transcript_delta placeholders", () => {
    const generic = BUILTIN_SKILLS.find((skill) => skill.id === "generic");
    expect(generic).toBeDefined();
    expect(generic?.promptTemplate).toContain("{{previous_notes}}");
    expect(generic?.promptTemplate).toContain("{{transcript_delta}}");
  });

  it("has unique ids", () => {
    const ids = BUILTIN_SKILLS.map((skill) => skill.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
