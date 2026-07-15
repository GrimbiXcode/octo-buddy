import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";
import type { AudioChannel } from "@octo-buddy/shared";

const api = {
  appVersion: process.env.npm_package_version ?? "0.1.0",
  audioSpike: {
    start: (): Promise<{ folderPath: string }> => ipcRenderer.invoke("audio-spike:start"),
    chunk: (channel: AudioChannel, data: ArrayBuffer): Promise<void> =>
      ipcRenderer.invoke("audio-spike:chunk", { channel, data }),
    stop: (): Promise<{ folderPath: string; micPath: string; systemPath: string }> =>
      ipcRenderer.invoke("audio-spike:stop"),
  },
};

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld("electron", electronAPI);
  contextBridge.exposeInMainWorld("api", api);
} else {
  // @ts-expect-error contextIsolation disabled fallback, not used in production
  window.electron = electronAPI;
  // @ts-expect-error contextIsolation disabled fallback, not used in production
  window.api = api;
}
