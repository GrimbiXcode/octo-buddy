import type { ElectronAPI } from "@electron-toolkit/preload";

declare global {
  interface Window {
    electron: ElectronAPI;
    api: {
      appVersion: string;
      audioSpike: {
        start: () => Promise<{ folderPath: string }>;
        chunk: (data: ArrayBuffer) => Promise<void>;
        stop: () => Promise<{ folderPath: string; micPath: string }>;
      };
    };
  }
}
