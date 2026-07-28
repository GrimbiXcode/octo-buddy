import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";
import type { AudioChannel, Project, Settings, Skill } from "@octo-buddy/shared";

const api = {
  appVersion: process.env.npm_package_version ?? "0.1.0",
  audioSpike: {
    start: (): Promise<{ folderPath: string }> => ipcRenderer.invoke("audio-spike:start"),
    chunk: (channel: AudioChannel, data: ArrayBuffer): Promise<void> =>
      ipcRenderer.invoke("audio-spike:chunk", { channel, data }),
    stop: (): Promise<{ folderPath: string; micPath: string; systemPath: string }> =>
      ipcRenderer.invoke("audio-spike:stop"),
  },
  project: {
    create: (input: { name: string; color: string | null }): Promise<Project> =>
      ipcRenderer.invoke("project:create", input),
    list: (): Promise<Project[]> => ipcRenderer.invoke("project:list"),
  },
  skill: {
    list: (): Promise<Skill[]> => ipcRenderer.invoke("skill:list"),
    create: (input: {
      name: string;
      description: string | null;
      promptTemplate: string;
    }): Promise<Skill> => ipcRenderer.invoke("skill:create", input),
    update: (input: {
      id: string;
      name: string;
      description: string | null;
      promptTemplate: string;
    }): Promise<Skill> => ipcRenderer.invoke("skill:update", input),
    delete: (id: string): Promise<{ deleted: true }> =>
      ipcRenderer.invoke("skill:delete", { id }),
  },
  settings: {
    get: (): Promise<Settings> => ipcRenderer.invoke("settings:get"),
    update: (patch: Partial<Settings>): Promise<Settings> =>
      ipcRenderer.invoke("settings:update", patch),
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
