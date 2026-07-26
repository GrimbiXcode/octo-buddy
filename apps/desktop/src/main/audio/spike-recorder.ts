import { createWriteStream, WriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { app } from "electron";

/**
 * Minimal, DB-free recorder used only for the M1 audio-capture spike: proves
 * mic audio can be captured to a file on a given OS. The real recording
 * lifecycle (SQLite-backed, per-project) is built in M2/M3 and replaces this.
 *
 * System-audio-loopback recording was de-scoped from the active spike (see
 * loopback-session-handler.ts and streamFactories.ts, kept but unwired --
 * loopback capture is blocked by a macOS TCC/code-signing issue documented
 * in README.md and needs revisiting once that's resolved).
 */
export class SpikeRecorder {
  private stream: WriteStream | null = null;
  private folderPath: string | null = null;

  async start(): Promise<{ folderPath: string }> {
    if (this.folderPath) {
      throw new Error("Spike recording already in progress");
    }
    const folderPath = join(app.getPath("userData"), "spikes", `${Date.now()}`);
    await mkdir(folderPath, { recursive: true });
    this.folderPath = folderPath;
    this.stream = createWriteStream(join(folderPath, "mic.webm"));
    return { folderPath };
  }

  writeChunk(data: ArrayBuffer): void {
    if (!this.stream) {
      throw new Error("Spike recording not started");
    }
    this.stream.write(Buffer.from(data));
  }

  async stop(): Promise<{ folderPath: string; micPath: string }> {
    if (!this.folderPath || !this.stream) {
      throw new Error("Spike recording not started");
    }
    const folderPath = this.folderPath;
    await new Promise<void>((resolve) => this.stream?.end(() => resolve()));
    this.stream = null;
    this.folderPath = null;
    return { folderPath, micPath: join(folderPath, "mic.webm") };
  }
}
