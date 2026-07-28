import { createWriteStream, WriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { app } from "electron";
import type { AudioChannel } from "@octo-buddy/shared";

/**
 * Minimal, DB-free recorder used only for the M1 audio-capture spike: proves
 * mic and system-loopback audio can be captured as two separate files on a
 * given OS. The real recording lifecycle (SQLite-backed, per-project) is
 * built in M2/M3 and replaces this.
 *
 * System-audio capture on macOS goes through a BlackHole input device now
 * (see streamFactories.ts) rather than getDisplayMedia -- from this
 * recorder's point of view it's just another channel's chunks, the source
 * doesn't matter.
 */
export class SpikeRecorder {
  private streams: Partial<Record<AudioChannel, WriteStream>> = {};
  private folderPath: string | null = null;

  async start(): Promise<{ folderPath: string }> {
    if (this.folderPath) {
      throw new Error("Spike recording already in progress");
    }
    const folderPath = join(app.getPath("userData"), "spikes", `${Date.now()}`);
    await mkdir(folderPath, { recursive: true });
    this.folderPath = folderPath;
    this.streams.mic = createWriteStream(join(folderPath, "mic.webm"));
    this.streams.system = createWriteStream(join(folderPath, "system.webm"));
    return { folderPath };
  }

  writeChunk(channel: AudioChannel, data: ArrayBuffer): void {
    const stream = this.streams[channel];
    if (!stream) {
      throw new Error("Spike recording not started");
    }
    stream.write(Buffer.from(data));
  }

  async stop(): Promise<{ folderPath: string; micPath: string; systemPath: string }> {
    if (!this.folderPath) {
      throw new Error("Spike recording not started");
    }
    const folderPath = this.folderPath;
    await Promise.all(
      Object.values(this.streams).map(
        (stream) => new Promise<void>((resolve) => stream?.end(() => resolve())),
      ),
    );
    this.streams = {};
    this.folderPath = null;
    return {
      folderPath,
      micPath: join(folderPath, "mic.webm"),
      systemPath: join(folderPath, "system.webm"),
    };
  }
}
