import { ipcMain } from "electron";
import { SpikeRecorder } from "../audio/spike-recorder.js";

const recorder = new SpikeRecorder();

export function registerAudioSpikeIpc(): void {
  ipcMain.handle("audio-spike:start", () => recorder.start());

  ipcMain.handle("audio-spike:chunk", (_event, args: { data: ArrayBuffer }) => {
    recorder.writeChunk(args.data);
  });

  ipcMain.handle("audio-spike:stop", () => recorder.stop());
}
