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
- **M1 (Audio-Capture-Spike):** Code implementiert (Loopback-Session-Handler im Main-Prozess, Mic-/System-Capture-Hooks im Renderer, manuelle Test-UI unter "Live-Meeting" → nimmt zwei Dateien `mic.webm`/`system.webm` unter `<userData>/spikes/<timestamp>/` auf). **Noch offen:** das im Plan geforderte empirische Testprotokoll auf echtem macOS/Windows/Linux mit Audio-Hardware und Berechtigungsdialogen — das lässt sich in einer headless Entwicklungs-Sandbox ohne Audiogeräte, Display-Server und (durch Netzwerk-Policy blockierten) Electron-Binary-Download nicht durchführen. Vor M2 sollte dieses Testprotokoll auf realer Hardware nachgeholt werden, insbesondere um die macOS-Feature-Flags für System-Audio-Loopback gegen die gepinnte Electron-Version zu verifizieren.

Siehe Meilenstein-Plan für die weitere Roadmap (Storage/Settings, Recording-Lifecycle, Transkription, Notizen, Screenshots/OCR, Übersetzung, Packaging).
