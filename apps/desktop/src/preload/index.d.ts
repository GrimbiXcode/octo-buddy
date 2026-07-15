import type { ElectronAPI } from "@electron-toolkit/preload";
import type { AudioChannel } from "@octo-buddy/shared";

declare global {
  interface Window {
    electron: ElectronAPI;
    api: {
      appVersion: string;
      audioSpike: {
        start: () => Promise<{ folderPath: string }>;
        chunk: (channel: AudioChannel, data: ArrayBuffer) => Promise<void>;
        stop: () => Promise<{ folderPath: string; micPath: string; systemPath: string }>;
      };
    };
  }
}
