import { describe, expect, it } from "vitest";
import { ChunkIndexTracker } from "./chunkIndexTracker";

describe("ChunkIndexTracker", () => {
  it("assigns sequential indices per channel independently", () => {
    const tracker = new ChunkIndexTracker();
    expect(tracker.next("mic")).toBe(0);
    expect(tracker.next("mic")).toBe(1);
    expect(tracker.next("system")).toBe(0);
    expect(tracker.next("mic")).toBe(2);
    expect(tracker.next("system")).toBe(1);
  });

  it("resets a single channel without affecting others", () => {
    const tracker = new ChunkIndexTracker();
    tracker.next("mic");
    tracker.next("mic");
    tracker.next("system");
    tracker.reset("mic");
    expect(tracker.next("mic")).toBe(0);
    expect(tracker.next("system")).toBe(1);
  });

  it("resets all channels when called without an argument", () => {
    const tracker = new ChunkIndexTracker();
    tracker.next("mic");
    tracker.next("system");
    tracker.reset();
    expect(tracker.next("mic")).toBe(0);
    expect(tracker.next("system")).toBe(0);
  });
});
