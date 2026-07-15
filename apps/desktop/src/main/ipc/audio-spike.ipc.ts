import { ipcMain } from "electron";
import type { AudioChannel } from "@octo-buddy/shared";
import { SpikeRecorder } from "../audio/spike-recorder.js";

const recorder = new SpikeRecorder();

export function registerAudioSpikeIpc(): void {
  ipcMain.handle("audio-spike:start", () => recorder.start());

  ipcMain.handle(
    "audio-spike:chunk",
    (_event, args: { channel: AudioChannel; data: ArrayBuffer }) => {
      recorder.writeChunk(args.channel, args.data);
    },
  );

  ipcMain.handle("audio-spike:stop", () => recorder.stop());
}
