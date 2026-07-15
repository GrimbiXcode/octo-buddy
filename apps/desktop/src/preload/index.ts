import { contextBridge } from "electron";
import { electronAPI } from "@electron-toolkit/preload";

const api = {
  appVersion: process.env.npm_package_version ?? "0.1.0",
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
