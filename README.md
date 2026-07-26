# Octo Buddy

Digitaler Meeting-Assistent (Desktop-App für macOS, Linux, Windows): transkribiert Meetings live, übersetzt optional, erstellt laufend Skill-basierte Notizen und lässt Screenshots per OCR einfließen. Audio, Screenshots und Notizen werden lokal gespeichert.

Architektur und Meilenstein-Plan: siehe `/root/.claude/plans/plane-folgende-desktop-app-jaunty-trinket.md` (Projekt-internes Architekturdokument).

## Entwicklung

```bash
pnpm install
pnpm dev      # startet die Desktop-App im Dev-Modus
pnpm build    # baut die App für die aktuelle Plattform
pnpm lint
pnpm typecheck
pnpm test
```

## Struktur

- `apps/desktop` — Electron + React/TS Desktop-App
- `packages/shared` — geteilte Domain-Typen, IPC-Vertrag, eingebaute Notiz-Skills

## Status

- **M0 (Projekt-Scaffold):** abgeschlossen.
- **M1 (Audio-Capture-Spike):** aktuell bewusst auf **Mikrofon-Aufnahme** reduziert; System-Audio-Loopback ist zurückgestellt (siehe unten) und der Test-Screen unter "Live-Meeting" nimmt nur noch `mic.webm` auf.
  - **Mikrofon-Aufnahme: empirisch verifiziert** auf echter Hardware (macOS 26.5.2, Apple Silicon, Electron 33.4.11, Dev-Modus) — sowohl mit einer langen (60s) als auch einer kurzen (2-3s) Aufnahme. `mic.webm` enthält jeweils reales, hörbares Audio (Opus/48kHz/mono, kein Silence-File laut `ffmpeg volumedetect`).
  - Dabei gefundener und behobener Bug in `useChannelRecorder.ts`: bei kurzen Aufnahmen (unter der 20s-Chunk-Schwelle) rief `handleStop` `window.api.audioSpike.stop()` (schließt die Datei im Main-Prozess) auf, bevor der finale, asynchron per IPC verschickte Audio-Chunk tatsächlich angekommen war — das Ergebnis war eine leere `mic.webm`. `stop()` ist jetzt async und wartet auf das `MediaRecorder`-`stop`-Event sowie den letzten ausstehenden Chunk-Versand, bevor die Datei geschlossen wird.
  - **System-Audio-Loopback: zurückgestellt, Code bleibt erhalten** (`loopback-session-handler.ts`, `getSystemLoopbackStream` in `streamFactories.ts`), aber nicht mehr in `main/index.ts`/`AudioSpikeTest.tsx` eingebunden. Grund: `getDisplayMedia({audio: 'loopback'})` schlägt auf dieser Maschine reproduzierbar mit "Error starting capture" fehl. Root-Cause-Analyse (TCC-Live-Log via `log stream --predicate 'subsystem == "com.apple.TCC"'`) zeigt: `desktopCapturer.getSources()` bricht ab, *bevor* überhaupt eine `kTCCServiceScreenCapture`-Anfrage bei `tccd` ankommt — `systemPreferences.getMediaAccessStatus('screen')` meldet dauerhaft `denied`, unabhängig davon, ob die App in den Systemeinstellungen aktiviert ist, nach TCC-Reset, nach Ad-hoc-Neusignierung des Electron-Binaries und nach Test mit einer komplett anderen Electron-Major-Version (43.2.0). Selbst das systemeigene `screencapture`-CLI schlägt für unsignierte/ad-hoc-signierte Prozesse fehl. Das deutet stark darauf hin, dass diese macOS-Version für "Bildschirmaufnahme & Systemaudio" eine gültige Code-Signatur (Developer ID/Notarisierung) voraussetzt und Ad-hoc-Signaturen grundsätzlich nicht akzeptiert — unabhängig vom UI-Toggle. **Vor Wiederaufnahme zu klären:** ob ein mit echtem Developer-ID-Zertifikat signierter Build das Problem löst (auf dieser Maschine ist kein solches Zertifikat installiert, daher noch nicht getestet).
  - Kleinerer Fix bereits eingebracht: `electron-builder.yml` enthielt den ungültigen Info.plist-Key `NSScreenCaptureDescription` statt des tatsächlich von Chromium erwarteten `NSAudioCaptureUsageDescription`.
  - **Packaging-Bug behoben:** `pnpm --filter @octo-buddy/desktop build:mac`/`build:unpack` brach mit `packages/shared/package.json must be under apps/desktop/` ab, weil electron-builders asar-Packager pnpm-Workspace-Symlinks auf ihren realen (außerhalb von `apps/desktop` liegenden) Pfad auflöst und das ablehnt. `apps/desktop/scripts/package.mjs` baut die App jetzt zunächst regulär, deployt sie per `pnpm deploy --legacy` in ein temporäres `apps/desktop/.deploy/` (echte Kopien statt Symlinks, inklusive der Workspace-Abhängigkeit `@octo-buddy/shared`), führt `electron-builder` von dort aus aus und verschiebt danach nur das Ergebnis nach `apps/desktop/dist/`. `build:mac`/`build:win`/`build:linux`/`build:unpack` nutzen dieses Script jetzt automatisch. Getestet: die gebaute "Octo Buddy.app" startet.

Siehe Meilenstein-Plan für die weitere Roadmap (Storage/Settings, Recording-Lifecycle, Transkription, Notizen, Screenshots/OCR, Übersetzung, Packaging).
