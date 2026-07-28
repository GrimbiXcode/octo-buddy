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
- **M1 (Audio-Capture-Spike):** Mikrofon + System-Audio werden wieder getrennt aufgenommen; auf macOS läuft System-Audio jetzt über **BlackHole** statt `getDisplayMedia` (siehe unten). **Noch nicht auf echter Hardware verifiziert** (diese Änderung entstand in einer Sandbox ohne Audio-Hardware/Electron-Binary) — vor dem nächsten Schritt bitte real testen: BlackHole installieren (`brew install blackhole-2ch`), Multi-Output-Device in "Audio-MIDI-Konfiguration" anlegen, Systemausgabe darauf umstellen, dann im "Live-Meeting"-Screen auf "Erneut prüfen" klicken und eine Testaufnahme mit Hintergrundton machen.
  - **Mikrofon-Aufnahme: empirisch verifiziert** auf echter Hardware (macOS 26.5.2, Apple Silicon, Electron 33.4.11, Dev-Modus) — sowohl mit einer langen (60s) als auch einer kurzen (2-3s) Aufnahme. `mic.webm` enthält jeweils reales, hörbares Audio (Opus/48kHz/mono, kein Silence-File laut `ffmpeg volumedetect`).
  - Dabei gefundener und behobener Bug in `useChannelRecorder.ts`: bei kurzen Aufnahmen (unter der 20s-Chunk-Schwelle) rief `handleStop` `window.api.audioSpike.stop()` (schließt die Datei im Main-Prozess) auf, bevor der finale, asynchron per IPC verschickte Audio-Chunk tatsächlich angekommen war — das Ergebnis war eine leere `mic.webm`. `stop()` ist jetzt async und wartet auf das `MediaRecorder`-`stop`-Event sowie den letzten ausstehenden Chunk-Versand, bevor die Datei geschlossen wird.
  - **System-Audio auf macOS: BlackHole statt getDisplayMedia.** Grund: `getDisplayMedia({audio: 'loopback'})` schlug auf der Testmaschine reproduzierbar fehl — `desktopCapturer.getSources()` brach ab, *bevor* überhaupt eine `kTCCServiceScreenCapture`-Anfrage bei `tccd` ankam, `systemPreferences.getMediaAccessStatus('screen')` meldete dauerhaft `denied` (auch nach TCC-Reset, Ad-hoc-Neusignierung, anderer Electron-Major-Version). Deutet auf eine Developer-ID-Signaturpflicht für das Bildschirmaufnahme-Entitlement auf dieser macOS-Version hin. Statt ein Zertifikat zu besorgen, nutzt `getSystemLoopbackStreamViaBlackHole()` in `streamFactories.ts` jetzt ein virtuelles BlackHole-Audiogerät per `getUserMedia` — kein Screen-Recording-Entitlement, keine Code-Signing-Abhängigkeit. `findBlackHoleInputDevice()` erkennt per `enumerateDevices()`, ob BlackHole installiert ist; `AudioSpikeTest.tsx` zeigt bei Bedarf eine Installations-/Einrichtungsanleitung (BlackHole installieren + Multi-Output-Device in "Audio-MIDI-Konfiguration" anlegen, da der Nutzer sonst nichts mehr selbst hört). Der alte `getDisplayMedia`-Pfad (`loopback-session-handler.ts`, `getSystemLoopbackStream()`) bleibt für Windows/Linux erhalten, dort noch ungetestet.
  - Kleinerer Fix bereits eingebracht: `electron-builder.yml` enthielt den ungültigen Info.plist-Key `NSScreenCaptureDescription` statt des tatsächlich von Chromium erwarteten `NSAudioCaptureUsageDescription`.
  - **Packaging-Bug behoben:** `pnpm --filter @octo-buddy/desktop build:mac`/`build:unpack` brach mit `packages/shared/package.json must be under apps/desktop/` ab, weil electron-builders asar-Packager pnpm-Workspace-Symlinks auf ihren realen (außerhalb von `apps/desktop` liegenden) Pfad auflöst und das ablehnt. `apps/desktop/scripts/package.mjs` baut die App jetzt zunächst regulär, deployt sie per `pnpm deploy --legacy` in ein temporäres `apps/desktop/.deploy/` (echte Kopien statt Symlinks, inklusive der Workspace-Abhängigkeit `@octo-buddy/shared`), führt `electron-builder` von dort aus aus und verschiebt danach nur das Ergebnis nach `apps/desktop/dist/`. `build:mac`/`build:win`/`build:linux`/`build:unpack` nutzen dieses Script jetzt automatisch. Getestet: die gebaute "Octo Buddy.app" startet.

- **M2 (Storage/Settings):** abgeschlossen. SQLite-Storage (`better-sqlite3`) im Main-Prozess unter `apps/desktop/src/main/db/`: `connection.ts` oeffnet die DB (WAL, `foreign_keys = ON`), `schema.ts` faehrt versionierte Migrationen ueber `PRAGMA user_version` (aktuell v1: `projects`, `skills`, `settings`), `seed.ts` seedet die eingebauten Skills aus `packages/shared` (idempotent, upsert bei jedem Start) sowie eine Default-`settings`-Zeile. Repositories (`repositories/projects.repo.ts`, `skills.repo.ts`, `settings.repo.ts`) kapseln SQL, IPC-Handler (`ipc/project.ipc.ts`, `skill.ipc.ts`, `settings.ipc.ts`) verdrahten sie auf den bereits in `packages/shared/src/ipc-contract.ts` definierten Vertrag; `preload/index.ts` exponiert `window.api.project/skill/settings`.
  - **Empirisch verifiziert** auf echter Hardware: App gestartet, DB-Datei unter `~/Library/Application Support/@octo-buddy/desktop/octo-buddy.sqlite3` inspiziert (Tabellen `projects`/`skills`/`settings` vorhanden, 4 eingebaute Skills geseedet, Default-Settings-Zeile vorhanden, `user_version = 1`), App neu gestartet und erneut geprueft: Seeding ist idempotent (weiterhin genau 4 Skills, kein Crash, keine doppelte IPC-Registrierung).
  - **Recordings/Speakers/Transcripts/Notes/Screenshots/ProcessingJobs bleiben bewusst aussen vor** (kommen mit Recording-Lifecycle bzw. den jeweiligen Folge-Milestones) — die Migration in `schema.ts` legt nur die fuer M2 tatsaechlich benoetigten Tabellen an; weitere Tabellen werden als zusaetzliche `MIGRATIONS`-Eintraege ergaenzt, sobald sie gebraucht werden.
  - Wichtiger Bugfix dabei gefunden: `electron.vite.config.ts` externalisierte `@octo-buddy/shared` im Main-Bundle (Standardverhalten von `externalizeDepsPlugin()`), was beim ersten echten Runtime-Import (`seed.ts` importiert `BUILTIN_SKILLS`) zu `SyntaxError: Unexpected token 'export'` fuehrte, weil das Paket reines ESM/TS ohne eigenes Build-Output ist (`"main": "./src/index.ts"`). Fix: `@octo-buddy/shared` ist jetzt in Main- und Preload-Build von der Externalisierung ausgenommen und wird mitgebuendelt.
  - `better-sqlite3`-Native-Rebuild-Problem geloest: `pnpm dlx @electron/rebuild -f -w better-sqlite3` schlaegt nicht mehr fehl (der fruehere `climits`-Fehler trat diesmal nicht mehr auf); zusaetzlich automatisiert per `"postinstall": "electron-builder install-app-deps"` in `apps/desktop/package.json`, damit jede `pnpm install` das Modul zuverlaessig gegen die Electron-ABI baut.
  - Da `better-sqlite3` fuer die Electron-ABI (nicht die System-Node-ABI) gebaut ist, kann `vitest` es unter einem normalen `node`-Prozess nicht laden (`NODE_MODULE_VERSION`-Mismatch). Der `test`-Script in `apps/desktop/package.json` laeuft daher ueber Electrons eigene Node-Runtime: `cross-env ELECTRON_RUN_AS_NODE=1 electron node_modules/vitest/vitest.mjs run`.

Siehe Meilenstein-Plan für die weitere Roadmap (Recording-Lifecycle, Transkription, Notizen, Screenshots/OCR, Übersetzung, Packaging).
