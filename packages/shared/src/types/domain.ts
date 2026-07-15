export type RecordingStatus = "recording" | "processing" | "completed" | "error";

export type AudioChannel = "mic" | "system";

export interface Project {
  id: string;
  name: string;
  color: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface Recording {
  id: string;
  projectId: string | null;
  title: string;
  titleIsManual: boolean;
  skillId: string | null;
  status: RecordingStatus;
  startedAt: string;
  endedAt: string | null;
  durationMs: number | null;
  folderPath: string;
  micAudioPath: string | null;
  systemAudioPath: string | null;
  translationEnabled: boolean;
  translationTargetLang: string | null;
  finalDiarizationDone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Speaker {
  id: string;
  recordingId: string;
  channel: AudioChannel;
  label: string;
  displayName: string | null;
  color: string | null;
}

export interface TranscriptSegment {
  id: string;
  recordingId: string;
  speakerId: string | null;
  channel: AudioChannel;
  chunkIndex: number;
  startMs: number;
  endMs: number;
  text: string;
  translatedText: string | null;
  isFinal: boolean;
}

export interface Notes {
  recordingId: string;
  skillId: string | null;
  contentMarkdown: string;
  translatedContentMarkdown: string | null;
  lastGeneratedAt: string | null;
  manuallyEdited: boolean;
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string | null;
  promptTemplate: string;
  isBuiltin: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ScreenshotOcrStatus = "pending" | "done" | "failed";

export interface Screenshot {
  id: string;
  recordingId: string;
  capturedAt: string;
  filePath: string;
  ocrText: string | null;
  ocrStatus: ScreenshotOcrStatus;
  incorporatedIntoNotes: boolean;
}

export type ProcessingJobType =
  | "transcribe_chunk"
  | "generate_notes"
  | "ocr_screenshot"
  | "translate"
  | "generate_title"
  | "final_diarization";

export type ProcessingJobStatus = "pending" | "in_progress" | "done" | "failed";

export interface ProcessingJob {
  id: string;
  recordingId: string | null;
  jobType: ProcessingJobType;
  payload: Record<string, unknown>;
  status: ProcessingJobStatus;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  mistralApiKey: string | null;
  defaultTargetLanguage: string;
  translationEnabled: boolean;
  defaultSkillId: string | null;
  screenshotShortcut: string;
}
