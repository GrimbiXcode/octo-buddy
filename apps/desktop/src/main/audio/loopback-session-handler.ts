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
        if (sources.length === 0) {
          callback({});
          return;
        }
        callback({ video: sources[0], audio: "loopback" });
      })
      .catch(() => callback({}));
  });
}
