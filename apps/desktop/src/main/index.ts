import { app, BrowserWindow } from "electron";
import { electronApp, optimizer } from "@electron-toolkit/utils";
import { createMainWindow } from "./window.js";
import { registerAudioSpikeIpc } from "./ipc/audio-spike.ipc.js";

// System-audio-loopback capture (registerLoopbackSessionHandler in
// audio/loopback-session-handler.ts, plus the MacLoopbackAudioForScreenShare/
// MacSckSystemAudioLoopbackOverride Chromium flags) is de-scoped for now --
// blocked by a macOS TCC/code-signing issue, see README.md M1 status. The
// implementation is kept for when that's revisited; M1 currently only
// exercises mic capture.

app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.octobuddy.app");

  app.on("browser-window-created", (_event, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  registerAudioSpikeIpc();

  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
