# Flashpile

Flashcards and practice tests for real-world exams. A study deck you can flip through,
sort into **Know it** / **Don't know** piles, and drill with a multiple-choice quiz — starting
with the **Minnesota Class D driver's license** written test, and built so another subject is
just another deck.

Live (when deployed): **https://flashpile.martykokes.com**

## Status

🚧 **Planning stage** — discovery answers and the question-bank research spike are in `docs/`.
The build plan lands in `docs/PLAN.md`; the app scaffold comes next.

## Docs

- [`docs/discovery-answers.md`](docs/discovery-answers.md) — every product decision (what the
  app does, the card shape, study modes, hosting, hosting implications of the custom domain).
- [`docs/research/question-bank-research.md`](docs/research/question-bank-research.md) — the
  sourced research spike: the real Minnesota Class D written test, the official manual's
  structure with a proposed 495-card deck outline, existing question banks and their licences,
  road-sign artwork rules, study-design evidence, and an accuracy spot-check of the reference
  site (with an orchestrator verification note appended).

## Stack (planned)

React + TypeScript + Vite + `vite-plugin-pwa` + `lucide-react`, Vitest, `oxlint`/`oxfmt`,
GPL-3.0-or-later, deployed to GitHub Pages on the custom domain `flashpile.martykokes.com`.

## Source material and permissions

Questions are **original**, written from the official
[Minnesota Driver's Manual](https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf)
(June 2026), each card citing its manual page. No content is copied from the manual or from
any third-party question bank. Road-sign artwork is drawn by this project from the federal
MUTCD public-domain designs (MUTCD 11th ed. §1D.06), excluding FHWA-owned marks.

## License

GPL-3.0-or-later — see [`LICENSE`](LICENSE).
