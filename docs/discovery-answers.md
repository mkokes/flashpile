# Flashpile — discovery answers (from Marty, 2026-12-30)

Repo: `mkokes/flashpile` — generic name, reusable for other subjects later.
Location: `Documents/My Projects/flashpile`. Public repo + GitHub Pages.
Default stack: React + TypeScript + Vite + vite-plugin-pwa + lucide-react + Vitest, GPL-3.0-or-later, Dependabot configured.

## Deck & content
- First deck: Minnesota Class D (driver's license) test, mirroring the real test.
- Question bank: ORIGINAL cards written from the official MN Driver's Manual PDF, each with a
  manual page cite. Independent of qualityspace — no reuse of their wording.
- Deck size: full ~500-card bank (Marty skipped the question; default taken; scout's proposed
  outline to confirm the topic split).
- Card back: question + answer + short explanation + manual page cite + topic tag.
- Road signs: yes — sign-image cards with our OWN SVG sign artwork.
- Decks as data from day one: JSON per subject + an index, so subject #2 is a new file.

## Study modes (v1)
- Flip card + sort into Know / Don't Know piles; a "Still learning" retry pass over the Don't Know pile.
- Real-test-style multiple-choice mode: 40 questions, 80% to pass.
  - Clock: both — timed (overall countdown ~20 min) with a toggle to untimed-with-a-clock.
  - Wrong answers drop automatically into the Don't Know pile.

## Hosting
- Custom domain: `https://flashpile.martykokes.com` (Marty added the DNS CNAME
  `flashpile.martykokes.com` → `mkokes.github.io`, verified 2026-12-30: resolves to the four
  GitHub Pages IPs 185.199.108–111.153). Repo: `mkokes/flashpile`, PUBLIC, GitHub Pages
  workflow build.
- Consequences for the build:
  - Vite `base: "/"` (custom domain serves the project site at the subdomain ROOT — not
    `/<repo>/`), PWA manifest/SW paths relative (`./`).
  - Repo needs a `CNAME` file containing `flashpile.martykokes.com` in the deployed output
    (Vite `public/CNAME`), and the Pages site needs its `cname` set
    (`gh api -X PUT repos/mkokes/flashpile/pages -f cname=flashpile.martykokes.com`).
  - HTTPS: after the first deploy + CNAME, check `gh api repos/mkokes/flashpile/pages`
    → `https_certificate` / `https_enforced`; enable `https_enforced` once the cert is issued.
  - Deploy verification curls `https://flashpile.martykokes.com` (not the github.io URL).

## Persistence
- Browser-local only (localStorage), no account — same model as qualityspace.

## UI / shell
- Subject/deck picker page at the root, Minnesota the one live deck for now.
- Installable, offline-capable PWA (deck cached).
- Progress chrome: deck size + "N of M known" progress bar (qualityspace-like).
- Visual direction: picasso to propose 2–3 directions, presented on a switcher page for Marty to pick.
- Clean, content-first; keyboard (space flip, arrows) + swipe supported.

## Research
- Scout spike dispatched 2026-12-30 → `docs/research/question-bank-research.md`
  (real MN test format, manual structure + proposed deck outline, existing banks,
  sign artwork/licence, study-design evidence, accuracy spot-check of the reference site).
- Verified by orchestrator 2026-12-30 (note appended to the report): manual is June 2026
  (TOC page ranges confirmed), p.10 test facts confirmed, $10 retake fee confirmed on the DPS
  fees page; the scout's DPS 18+ page URL is dead (404) though its claims are corroborated.

### What the research changes in the plan
- Manual: *Minnesota Driver's Manual*, June 2026, 107 PDF pages, printed pp. 1–102.
  All rights reserved, paraphrase only — original wording, page cite only.
- Deck: proposed **495 cards** in 11 topics (scout's outline, report §2): signs 85,
  school-bus/move-over/pedestrians 45, speed/lanes/intersections 55, DWI 45, licensing 50,
  parking/seat belts/passengers 40, emergencies 40, cyclists/motorcycles/trucks/rails 45,
  conditions/freeways 45, vehicle equipment 25, privileges 20.
  Suggested start order: signs (topic 7) then school-bus/emergency/pedestrians (topic 5).
- Quiz mode: the **40-question count is audit-sourced (2021), not DVS** — label the mode
  "practice format: 40 questions, 80% to pass". The **timer is practice realism, not a DPS
  rule** (exam stations are untimed; 30 min only at a third-party proctor). Emit both
  multiple-choice and true-or-false items (manual p. 10 says the test mixes both).
- **Know-it pile must not permanently retire a card** (Kornell & Bjork: dropping hurt retention,
  63% vs 59%). Design: piles are a sort/filter state; a card is only "retired" after 2–3
  correct recalls (ideally spaced, next session). No SRS library in v1 — revisit later.
- Sign artwork: draw our own SVGs from the federal MUTCD designs (public domain, §1D.06), but
  **do not draw the Interstate shield / 511 pictograph / Scenic Byway** (expressly excluded),
  and do not lift MnDOT-specific artwork (no licence statement found).
- Editions: every card carries `edition: 2026-06`; the page citation is rendered from the
  edition, not baked into prose.
- Existing banks are reference only — qualityspace (terms grant nothing), DPS 25-question
  sampler (assume copyrighted), driving-tests.org (proprietary). GitHub `license-ready`
  (CC BY 4.0 + MUTCD SVGs) is an architectural precedent, not MN content.

## Design
- **Picked: Direction C — "Quiet Focus"** (Marty, 2026-12-30). Dark-first, near-monochrome,
  colour reserved for grading. Obsidian `#101013`, paper `#FAFAFC`, sage `#7EE3AC`,
  coral `#FF968E`; thin-weight system UI + mono counters.
- Mockups committed for the record in `docs/design/` (mock-index.html + direction-a/b/c.html).
  Direction A = "Margin & Ink" (editorial serif), B = "Road Authority" (highway signage).
- Implementation notes from picasso: `font-weight: 350` needs a 400 fallback on
  non-variable system fonts; all type is system UI + mono (no webfont to load);
  real sign art is a separate SVG library (M4a), not per-sign CSS.
