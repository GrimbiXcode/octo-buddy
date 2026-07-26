import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";

const api = {
  appVersion: process.env.npm_package_version ?? "0.1.0",
  audioSpike: {
    start: (): Promise<{ folderPath: string }> => ipcRenderer.invoke("audio-spike:start"),
    chunk: (data: ArrayBuffer): Promise<void> =>
      ipcRenderer.invoke("audio-spike:chunk", { data }),
    stop: (): Promise<{ folderPath: string; micPath: string }> =>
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
