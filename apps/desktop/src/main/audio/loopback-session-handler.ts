import { desktopCapturer, session } from "electron";

/**
 * Registers the display-media handler that lets the renderer request
 * system-audio loopback via navigator.mediaDevices.getDisplayMedia(). Electron
 * routes getDisplayMedia calls through this handler; returning
 * audio: 'loopback' is what makes the resulting stream carry system audio
 * instead of silence. A video track is still required by the getDisplayMedia
 * spec, so the renderer requests the primary screen and immediately discards
 * the video track, keeping only the loopback audio track.
 *
 * Electron/macOS version compatibility for system-audio loopback has shifted
 * across Electron releases (Core Audio process taps on macOS 15+ vs. a
 * ScreenCaptureKit-based fallback on macOS 14.2+) and is exactly what M1's
 * manual per-platform test protocol needs to confirm against the Electron
 * version actually pinned in package.json.
 */
export function registerLoopbackSessionHandler(): void {
  session.defaultSession.setDisplayMediaRequestHandler((_request, callback) => {
    desktopCapturer
      .getSources({ types: ["screen"] })
      .then((sources) => {
        // eslint-disable-next-line no-console -- temporary M1 spike diagnostics
        console.log(
          "[spike] desktopCapturer.getSources() resolved:",
          sources.map((s) => ({ id: s.id, name: s.name })),
        );
        if (sources.length === 0) {
          callback({ audio: "loopback" });
          return;
        }
        callback({ video: sources[0], audio: "loopback" });
      })
      .catch((err) => {
        // eslint-disable-next-line no-console -- temporary M1 spike diagnostics
        console.error("[spike] desktopCapturer.getSources() rejected:", err);
        callback({ audio: "loopback" });
      });
  });
}
