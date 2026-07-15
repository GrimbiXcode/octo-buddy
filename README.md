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

Aktueller Stand: M0 (Projekt-Scaffold). Siehe Meilenstein-Plan für die weitere Roadmap (Audio-Capture, Transkription, Notizen, Screenshots/OCR, Übersetzung, Packaging).
