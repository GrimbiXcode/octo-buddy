import { useRef, useState } from "react";
import { ChunkIndexTracker } from "../audio/chunkIndexTracker";
import { useChannelRecorder } from "../audio/useChannelRecorder";
import { getMicStream, getSystemLoopbackStream } from "../audio/streamFactories";

/**
 * M1 manual test harness: records mic + system-loopback audio as two
 * separate files under the app's userData/spikes folder, so a human can play
 * both back and confirm they contain the right audio. This is throwaway
 * scaffolding for the audio-capture de-risking spike, not the final
 * recording UI (that comes with the SQLite-backed lifecycle in M3).
 */
export function AudioSpikeTest(): JSX.Element {
  const [sessionActive, setSessionActive] = useState(false);
  const [result, setResult] = useState<{ folderPath: string; micPath: string; systemPath: string } | null>(
    null,
  );
  const chunkIndexTracker = useRef(new ChunkIndexTracker()).current;

  const mic = useChannelRecorder("mic", getMicStream, chunkIndexTracker);
  const system = useChannelRecorder("system", getSystemLoopbackStream, chunkIndexTracker);

  async function handleStart(): Promise<void> {
    setResult(null);
    chunkIndexTracker.reset();
    await window.api.audioSpike.start();
    await Promise.all([mic.start(), system.start()]);
    setSessionActive(true);
  }

  async function handleStop(): Promise<void> {
    mic.stop();
    system.stop();
    const stopped = await window.api.audioSpike.stop();
    setResult(stopped);
    setSessionActive(false);
  }

  return (
    <div>
      <h2 style={{ fontSize: 14, marginBottom: 8 }}>Audio-Capture-Spike (M1)</h2>
      <p style={{ color: "#888", marginBottom: 12 }}>
        Nimmt Mikrofon und System-Audio getrennt auf. Manuelles Testprotokoll: 60s sprechen,
        dabei Ton im Hintergrund abspielen (z.B. YouTube), danach beide Dateien abspielen und
        pruefen, dass mic.webm nur die eigene Stimme und system.webm nur den Hintergrundton
        enthaelt.
      </p>
      <button onClick={sessionActive ? handleStop : handleStart}>
        {sessionActive ? "Aufnahme stoppen" : "Test-Aufnahme starten"}
      </button>
      {mic.error && <p style={{ color: "crimson" }}>Mic-Fehler: {mic.error}</p>}
      {system.error && <p style={{ color: "crimson" }}>System-Audio-Fehler: {system.error}</p>}
      {result && (
        <div style={{ marginTop: 12 }}>
          <p>Aufnahme gespeichert unter:</p>
          <code>{result.folderPath}</code>
        </div>
      )}
    </div>
  );
}
