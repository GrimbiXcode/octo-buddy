import type { AudioChannel } from "@octo-buddy/shared";

/** Pure per-channel sequential chunk counter, used to tag outgoing audio chunks. */
export class ChunkIndexTracker {
  private counters = new Map<AudioChannel, number>();

  next(channel: AudioChannel): number {
    const current = this.counters.get(channel) ?? 0;
    this.counters.set(channel, current + 1);
    return current;
  }

  reset(channel?: AudioChannel): void {
    if (channel) {
      this.counters.delete(channel);
    } else {
      this.counters.clear();
    }
  }
}
