import { app, BrowserWindow } from "electron";
import { electronApp, optimizer } from "@electron-toolkit/utils";
import { createMainWindow } from "./window.js";
import { registerLoopbackSessionHandler } from "./audio/loopback-session-handler.js";
import { registerAudioSpikeIpc } from "./ipc/audio-spike.ipc.js";

// Must run before app.whenReady(): enables macOS system-audio loopback via
// setDisplayMediaRequestHandler. Flag names have moved across Electron/macOS
// releases (Core Audio process taps on macOS 15+, ScreenCaptureKit fallback
// on macOS 14.2+) -- verify against the pinned Electron version during the
// M1 manual per-platform test before relying on this in production.
if (process.platform === "darwin") {
  app.commandLine.appendSwitch("enable-features", "MacLoopbackAudioForScreenShare");
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId("com.octobuddy.app");

  app.on("browser-window-created", (_event, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  registerLoopbackSessionHandler();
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
