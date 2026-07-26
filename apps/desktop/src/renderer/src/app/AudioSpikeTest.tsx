import { useRef, useState } from "react";
import { ChunkIndexTracker } from "../audio/chunkIndexTracker";
import { useChannelRecorder } from "../audio/useChannelRecorder";
import { getMicStream } from "../audio/streamFactories";

/**
 * M1 manual test harness: records mic audio to a file under the app's
 * userData/spikes folder, so a human can play it back and confirm it
 * contains the right audio. This is throwaway scaffolding for the
 * audio-capture de-risking spike, not the final recording UI (that comes
 * with the SQLite-backed lifecycle in M3).
 *
 * System-audio-loopback capture was de-scoped from this spike for now (see
 * README.md M1 status: blocked by a macOS TCC/code-signing issue) -- the
 * implementation is kept in streamFactories.ts/loopback-session-handler.ts,
 * just not wired up here.
 */
export function AudioSpikeTest(): JSX.Element {
  const [sessionActive, setSessionActive] = useState(false);
  const [result, setResult] = useState<{ folderPath: string; micPath: string } | null>(null);
  const chunkIndexTracker = useRef(new ChunkIndexTracker()).current;

  const mic = useChannelRecorder("mic", getMicStream, chunkIndexTracker);

  async function handleStart(): Promise<void> {
    setResult(null);
    chunkIndexTracker.reset();
    await window.api.audioSpike.start();
    await mic.start();
    setSessionActive(true);
  }

  async function handleStop(): Promise<void> {
    await mic.stop();
    const stopped = await window.api.audioSpike.stop();
    setResult(stopped);
    setSessionActive(false);
  }

  return (
    <div>
      <h2 style={{ fontSize: 14, marginBottom: 8 }}>Audio-Capture-Spike (M1, Mikrofon)</h2>
      <p style={{ color: "#888", marginBottom: 12 }}>
        Nimmt das Mikrofon auf. Manuelles Testprotokoll: ein paar Sekunden sprechen, Aufnahme
        stoppen, mic.webm abspielen und pruefen, dass die eigene Stimme hoerbar ist.
      </p>
      <button onClick={sessionActive ? handleStop : handleStart}>
        {sessionActive ? "Aufnahme stoppen" : "Test-Aufnahme starten"}
      </button>
      {mic.error && <p style={{ color: "crimson" }}>Mic-Fehler: {mic.error}</p>}
      {result && (
        <div style={{ marginTop: 12 }}>
          <p>Aufnahme gespeichert unter:</p>
          <code>{result.folderPath}</code>
        </div>
      )}
    </div>
  );
}
