# Flashpile

Flashcards and practice tests for real-world exams. Flip through a deck,
sort into **Know it** / **Don't know** piles, and drill with a multiple-choice
practice quiz — starting with the **Minnesota Class D driver's license**
written test, and built so another subject is just another deck file.

Live (when deployed): **https://flashpile.martykokes.com**

## Status

🚧 **M1 — Scaffold & kernel** (in progress). The Vite + React + TypeScript
project is scaffolded, the pure-TypeScript kernel (progress state machine,
study queue, quiz engine, seeded RNG, localStorage adapter) is built with
≥90% line coverage, and a 30-card seed deck passes validation in CI.

## Commands

| Command                 | What it does                            |
| ----------------------- | --------------------------------------- |
| `npm run dev`           | Start the Vite dev server               |
| `npm run build`         | Production build → `dist/`              |
| `npm run preview`       | Preview the production build            |
| `npm run format`        | Format with oxfmt                       |
| `npm run format:check`  | Check formatting (CI)                   |
| `npm run lint`          | Lint with oxlint                        |
| `npm run typecheck`     | TypeScript check (`tsc --noEmit`)       |
| `npm run test`          | Run Vitest with coverage                |
| `npm run validate:deck` | Validate every live deck                |
| `npm run check`         | lint + typecheck + test + validate:deck |

## File layout

```
src/
  data/               Types, deck loader, validator, quiz-item shuffler
    decks/            Deck JSON files (index.json + per-deck)
  kernel/             Pure TS: progress, session, quiz, storage, RNG
  routes/             Screen components (placeholder in M1)
  styles/             Design tokens (tokens.css) + base element styles
  router.ts           Hash router (useRoute, Link)
  App.tsx             Shell: error boundary, theme, routes
  main.tsx            Entry point
scripts/
  validate-deck.mts   Validates every deck; npm run validate:deck
public/
  CNAME               flashpile.martykokes.com
  signs/*.svg         Sign artwork (MUTCD public-domain designs)
```

## Design tokens

All visual values live in `src/styles/tokens.css` (Direction C "Quiet Focus").
Components use `var(--…)` only — no hard-coded `#hex` or `rgb()` in
`src/components/` or `src/routes/` (enforced by CI grep gate).

## Source material and permissions

Questions are **original**, written from the official
[Minnesota Driver's Manual](https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf)
(June 2026), each card citing its manual page. No content is copied from the
manual or from any third-party question bank. Road-sign artwork is drawn by
this project from the federal MUTCD public-domain designs (MUTCD 11th ed.
§1D.06), excluding FHWA-owned marks.

## License

GPL-3.0-or-later — see [`LICENSE`](LICENSE).
