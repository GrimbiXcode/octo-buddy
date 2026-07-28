import type { ElectronAPI } from "@electron-toolkit/preload";
import type { AudioChannel, Project, Settings, Skill } from "@octo-buddy/shared";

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
      project: {
        create: (input: { name: string; color: string | null }) => Promise<Project>;
        list: () => Promise<Project[]>;
      };
      skill: {
        list: () => Promise<Skill[]>;
        create: (input: {
          name: string;
          description: string | null;
          promptTemplate: string;
        }) => Promise<Skill>;
        update: (input: {
          id: string;
          name: string;
          description: string | null;
          promptTemplate: string;
        }) => Promise<Skill>;
        delete: (id: string) => Promise<{ deleted: true }>;
      };
      settings: {
        get: () => Promise<Settings>;
        update: (patch: Partial<Settings>) => Promise<Settings>;
      };
    };
  }
}
