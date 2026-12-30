# Flashpile

Flashcards and practice tests for real-world exams. Flip through a deck,
sort into **Know it** / **Don't know** piles, and drill with a multiple-choice
practice quiz — starting with the **Minnesota Class D driver's license**
written test, and built so another subject is just another deck file.

[:arrow_upper_right: **flashpile.martykokes.com**](https://flashpile.martykokes.com)

## Install

Flashpile is a **Progressive Web App** — install it on your phone or desktop
for offline study. Open the live URL in Chrome or Safari and tap **Add to Home
Screen** (or **Install** in the browser menu). Once installed, the app and
all cards work without a connection.

## Status

✅ **M1–M4 complete; EN + ES.** Scaffold, kernel, study mode, quiz mode, PWA shell,
the full deck, and the Spanish localization (UI catalog + all 495 card overlays)
all built. 298 tests, ~98 % line coverage on kernel + validator + data.
The full 495-card, 11-topic deck validates in CI (incl. the Spanish coverage gate).

## Commands

| Command                 | What it does                                                                     |
| ----------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                                                        |
| `npm run build`         | Production build → `dist/`                                                       |
| `npm run preview`       | Preview the production build                                                     |
| `npm run format`        | Format with oxfmt                                                                |
| `npm run format:check`  | Check formatting (CI)                                                            |
| `npm run lint`          | Lint with oxlint                                                                 |
| `npm run typecheck`     | TypeScript check (`tsc --noEmit`)                                                |
| `npm run test`          | Run Vitest with coverage                                                         |
| `npm run validate:deck` | Validate every live deck                                                         |
| `npm run check:colors`  | Gate: no hard-coded colours                                                      |
| `npm run i18n:qa`       | Spanish overlay + glossary banned-variant scan                                   |
| `npm run check:overlap` | Gate: no ≥6-word verbatim manual runs (skips if manual text is absent)           |
| `npm run check`         | lint + typecheck + test + validate:deck + check:colors + i18n:qa + check:overlap |

## File layout

```
src/
  data/               Types, deck loader, validator, quiz-item shuffler
    decks/            Deck JSON files (index.json + per-deck)
  kernel/             Pure TS: progress, session, quiz, storage, RNG
  components/         React components (Card, ProgressBar, Toast, …)
  routes/             Screen components (DeckPicker, DeckHome, Study, Quiz, About)
  styles/             Design tokens (tokens.css) + base + component styles
  router.tsx          Hash router (useRoute, Link)
  App.tsx             Shell: error boundary, theme, toasts, routes
  main.tsx            Entry point
scripts/
  validate-deck.mts   Validates every deck; npm run validate:deck
  check-colors.mjs    CI colour gate
  generate-icons.mjs  PWA icon generator (one-shot; requires sharp)
public/
  CNAME               flashpile.martykokes.com
  signs/*.svg         Sign artwork (MUTCD public-domain designs)
  icons/*.png         PWA app icons
.github/workflows/
  ci.yml              PR + push to main: format, check, build
  deploy.yml          Push to main: build + deploy to GitHub Pages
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
