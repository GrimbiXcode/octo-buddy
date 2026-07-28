import { resolve } from "node:path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  main: {
    // @octo-buddy/shared has no build output of its own (its "main" points
    // straight at src/index.ts, ESM); externalizing it would make the built
    // main bundle require() an .ts file at runtime and crash, so it must be
    // bundled here instead.
    plugins: [externalizeDepsPlugin({ exclude: ["@octo-buddy/shared"] })],
  },
  preload: {
    // sandboxed preload scripts (webPreferences.sandbox: true, see main/window.ts)
    // run in a restricted context that can't require() externalized node_modules,
    // so @electron-toolkit/preload and @octo-buddy/shared must be bundled into
    // the preload output instead.
    plugins: [
      externalizeDepsPlugin({ exclude: ["@electron-toolkit/preload", "@octo-buddy/shared"] }),
    ],
  },
  renderer: {
    resolve: {
      alias: {
        "@renderer": resolve("src/renderer/src"),
      },
    },
    plugins: [react()],
  },
});
