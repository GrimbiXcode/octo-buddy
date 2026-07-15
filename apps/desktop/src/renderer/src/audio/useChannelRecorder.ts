import { useCallback, useRef, useState } from "react";
import type { AudioChannel } from "@octo-buddy/shared";
import type { ChunkIndexTracker } from "./chunkIndexTracker";

const CHUNK_TIMESLICE_MS = 20_000;

export interface ChannelRecorderState {
  isRecording: boolean;
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
}

/**
 * Records a MediaStream (mic or system-loopback) in rolling chunks and
 * forwards each chunk to the main process via window.api.audioSpike.chunk.
 * Chunk cadence matches the 15-30s window the M4 transcription pipeline will
 * later use for near-live Voxtral calls.
 */
export function useChannelRecorder(
  channel: AudioChannel,
  getStream: () => Promise<MediaStream>,
  chunkIndexTracker: ChunkIndexTracker,
): ChannelRecorderState {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await getStream();
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      recorder.ondataavailable = async (event: BlobEvent) => {
        if (event.data.size === 0) return;
        const data = await event.data.arrayBuffer();
        chunkIndexTracker.next(channel);
        await window.api.audioSpike.chunk(channel, data);
      };
      recorder.start(CHUNK_TIMESLICE_MS);
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [channel, getStream, chunkIndexTracker]);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsRecording(false);
  }, []);

  return { isRecording, error, start, stop };
}
