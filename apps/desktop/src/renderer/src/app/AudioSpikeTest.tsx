import { useEffect, useRef, useState } from "react";
import { ChunkIndexTracker } from "../audio/chunkIndexTracker";
import { useChannelRecorder } from "../audio/useChannelRecorder";
import {
  findBlackHoleInputDevice,
  getMicStream,
  getSystemLoopbackStream,
  getSystemLoopbackStreamViaBlackHole,
} from "../audio/streamFactories";

const BLACKHOLE_PROJECT_URL = "https://github.com/ExistentialAudio/BlackHole";

type BlackHoleStatus = "checking" | "not-installed" | "found";

/**
 * M1 manual test harness: records mic + system audio as two separate files
 * under the app's userData/spikes folder, so a human can play both back and
 * confirm they contain the right audio. Throwaway scaffolding for the
 * audio-capture de-risking spike, not the final recording UI (that comes
 * with the SQLite-backed lifecycle in M3).
 *
 * getDisplayMedia({audio:'loopback'}) turned out to be blocked on macOS by a
 * TCC/code-signing issue (see the architecture plan's "Update nach
 * M1-Hardwaretest"), so macOS system-audio capture goes through a BlackHole
 * virtual input device instead -- getUserMedia against it, no Screen
 * Recording entitlement involved. Windows/Linux keep using the original
 * getDisplayMedia loopback path, still untested on real hardware.
 */
export function AudioSpikeTest(): JSX.Element {
  const isMac = window.electron.process.platform === "darwin";

  const [sessionActive, setSessionActive] = useState(false);
  const [result, setResult] = useState<
    { folderPath: string; micPath: string; systemPath: string } | null
  >(null);
  const [blackHoleStatus, setBlackHoleStatus] = useState<BlackHoleStatus>(
    isMac ? "checking" : "found",
  );
  const [blackHoleDeviceId, setBlackHoleDeviceId] = useState<string | null>(null);
  const chunkIndexTracker = useRef(new ChunkIndexTracker()).current;

  async function checkBlackHole(): Promise<void> {
    if (!isMac) return;
    setBlackHoleStatus("checking");
    const device = await findBlackHoleInputDevice();
    setBlackHoleDeviceId(device?.deviceId ?? null);
    setBlackHoleStatus(device ? "found" : "not-installed");
  }

  useEffect(() => {
    checkBlackHole();
  }, []);

  const canRecordSystem = !isMac || blackHoleStatus === "found";

  function getSystemStream(): Promise<MediaStream> {
    if (isMac) {
      if (!blackHoleDeviceId) {
        return Promise.reject(new Error("BlackHole-Geraet nicht gefunden"));
      }
      return getSystemLoopbackStreamViaBlackHole(blackHoleDeviceId);
    }
    return getSystemLoopbackStream();
  }

  const mic = useChannelRecorder("mic", getMicStream, chunkIndexTracker);
  const system = useChannelRecorder("system", getSystemStream, chunkIndexTracker);

  async function handleStart(): Promise<void> {
    setResult(null);
    chunkIndexTracker.reset();
    await window.api.audioSpike.start();
    await Promise.all([mic.start(), canRecordSystem ? system.start() : Promise.resolve()]);
    setSessionActive(true);
  }

  async function handleStop(): Promise<void> {
    await Promise.all([mic.stop(), canRecordSystem ? system.stop() : Promise.resolve()]);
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

      {isMac && blackHoleStatus !== "found" && (
        <div style={{ background: "#fff4e5", padding: 12, borderRadius: 6, marginBottom: 12 }}>
          <p style={{ fontWeight: 600, marginBottom: 8 }}>
            {blackHoleStatus === "checking"
              ? "Pruefe auf BlackHole-Audiogeraet..."
              : "System-Audio braucht BlackHole (virtuelles Loopback-Geraet)"}
          </p>
          {blackHoleStatus === "not-installed" && (
            <>
              <ol style={{ paddingLeft: 20, lineHeight: 1.6, margin: 0 }}>
                <li>
                  BlackHole installieren: <code>brew install blackhole-2ch</code> (oder Installer
                  von {BLACKHOLE_PROJECT_URL}).
                </li>
                <li>
                  In "Audio-MIDI-Konfiguration" ein Multi-Output-Geraet anlegen, das "BlackHole
                  2ch" und die eigenen Lautsprecher/Kopfhoerer kombiniert (so hoerst du weiterhin
                  alles selbst).
                </li>
                <li>Systemausgabe in den Ton-Einstellungen auf dieses Multi-Output-Geraet stellen.</li>
                <li>Danach unten auf "Erneut pruefen" klicken.</li>
              </ol>
              <button onClick={checkBlackHole} style={{ marginTop: 8 }}>
                Erneut pruefen
              </button>
            </>
          )}
        </div>
      )}

      <button onClick={sessionActive ? handleStop : handleStart}>
        {sessionActive ? "Aufnahme stoppen" : "Test-Aufnahme starten"}
      </button>
      {!canRecordSystem && (
        <p style={{ color: "#888" }}>
          System-Audio wird noch nicht mitgeschnitten, bis BlackHole eingerichtet ist (mic.webm
          wird trotzdem aufgenommen).
        </p>
      )}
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
