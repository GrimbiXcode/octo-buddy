import type {
  AudioChannel,
  Notes,
  ProcessingJob,
  Project,
  Recording,
  Screenshot,
  Settings,
  Skill,
  Speaker,
  TranscriptSegment,
} from "./types/domain.js";

/** Renderer -> Main invoke channels: name -> [request, response] */
export interface IpcInvokeContract {
  "recording:start": [{ projectId: string | null; skillId: string | null }, Recording];
  "recording:stop": [{ recordingId: string }, Recording];
  "recording:list": [{ projectId?: string }, Recording[]];
  "recording:get": [{ recordingId: string }, Recording];
  "recording:updateTitle": [{ recordingId: string; title: string }, Recording];
  "recording:assignProject": [{ recordingId: string; projectId: string | null }, Recording];

  "audio:chunk": [
    { recordingId: string; channel: AudioChannel; chunkIndex: number; data: ArrayBuffer },
    { accepted: true },
  ];

  "screenshot:capture": [{ recordingId: string }, Screenshot];

  "project:create": [{ name: string; color: string | null }, Project];
  "project:list": [Record<string, never>, Project[]];

  "speaker:rename": [{ speakerId: string; displayName: string }, Speaker];

  "notes:manualEdit": [{ recordingId: string; contentMarkdown: string }, Notes];
  "notes:get": [{ recordingId: string }, Notes];

  "transcript:list": [{ recordingId: string }, TranscriptSegment[]];

  "skill:list": [Record<string, never>, Skill[]];
  "skill:create": [{ name: string; description: string | null; promptTemplate: string }, Skill];
  "skill:update": [{ id: string; name: string; description: string | null; promptTemplate: string }, Skill];
  "skill:delete": [{ id: string }, { deleted: true }];

  "settings:get": [Record<string, never>, Settings];
  "settings:update": [Partial<Settings>, Settings];
}

/** Main -> Renderer push events: name -> payload */
export interface IpcEventContract {
  "transcript:segmentAdded": TranscriptSegment;
  "notes:updated": Notes;
  "recording:statusChanged": Recording;
  "job:progress": ProcessingJob;
  "screenshot:ocrResult": Screenshot;
}

export type IpcInvokeChannel = keyof IpcInvokeContract;
export type IpcEventChannel = keyof IpcEventContract;

export type IpcInvokeRequest<C extends IpcInvokeChannel> = IpcInvokeContract[C][0];
export type IpcInvokeResponse<C extends IpcInvokeChannel> = IpcInvokeContract[C][1];
