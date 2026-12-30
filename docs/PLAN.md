# Flashpile — build plan

**Status:** spec'd · **Date:** 2026-12-30 · **Repo:** `mkokes/flashpile` · **Owner:** rubber-ducky
**Inputs:** `docs/discovery-answers.md` (decisions) and `docs/research/question-bank-research.md` (facts, ledger). Where this plan and those two differ, those two win and this plan gets a new Decisions row.

---

## 0. Summary

Flashpile is an installable, offline-capable PWA for studying for the Minnesota Class D knowledge test (and, later, other subjects). It has a free-recall flip-card study mode with Know it / Don't know sorting, a 40-question practice quiz in the real test's mixed multiple-choice / true-or-false format, and browser-local progress. The first deck is ~495 original cards written from the June 2026 *Minnesota Driver's Manual*, each with an explanation, a page citation and a topic tag, including 42 sign cards with our own SVG artwork.

Four milestones: M1 scaffold + kernel, M2 study mode, M3 quiz mode, M4 full deck + signs + PWA polish + deploy to `https://flashpile.martykokes.com`.

---

## 1. Architecture at a glance

```
src/
  main.tsx                 entry: mounts <App/>, registers the service worker
  App.tsx                  hash router + routes + theme layer + error boundary
  router.ts                ~40-line hash router (useRoute(), <Link>)
  styles/
    tokens.css             ALL design tokens as CSS custom properties (see §9)
    base.css               reset + element styles that consume the tokens only
  data/
    types.ts               DeckIndex, Deck, Card, QuizItem (§2)
    decks/index.json       subject index (one live entry)
    decks/mn-class-d.json  the Minnesota Class D deck
    decks.ts               loadDeck(id) — typed, synchronous, bundled at build
    validateDeck.ts        pure validator, shared by the CLI and Vitest
    quizItem.ts            card → QuizItem (shuffle, option order)
  kernel/                  pure TypeScript, no DOM, no React — 100% unit-tested
    progress.ts            card state machine + storage shape (§4)
    session.ts             study queue building, Still-learning pass, undo
    quiz.ts                draw, stratify, score, timer ticks (§5)
    storage.ts             localStorage adapter, versioned keys, safe parse
  components/
    Card.tsx               flip card (front/back), keyboard + swipe handlers
    ProgressBar.tsx        "N of M known"
    PileButtons.tsx        Don't know / Know it
    SignArt.tsx            <img src=/signs/…> with alt, lazy
    IconButton.tsx         lucide icon + label
    Toast.tsx              aria-live announcements, "new version available"
  routes/
    DeckPicker.tsx         /
    DeckHome.tsx           /decks/:deckId
    Study.tsx              /study/:deckId
    Quiz.tsx               /quiz/:deckId  (setup → running → feedback → results)
    About.tsx               /about
    NotFound.tsx
public/
  CNAME                    flashpile.martykokes.com
  signs/*.svg              42 originals, named in the deck JSON
scripts/
  validate-deck.mts        npm run validate:deck
  check-overlap.mjs        npm run check:overlap (6-word manual-overlap gate)
.github/workflows/
  ci.yml                   format:check + check + build on PRs and pushes to main
  deploy.yml               build + Pages deploy on push to main
```

**Layering rule:** `kernel/` never imports React, the DOM or the deck JSON (it receives data). `routes/` and `components/` never touch `localStorage` directly — they go through `kernel/storage.ts`. Components never hard-code a colour, size, radius, shadow, font or duration; they use the CSS variables from `tokens.css`.

---

## 2. Data model

### 2.1 Deck index — `src/data/decks/index.json`

```json
{
  "schemaVersion": 1,
  "manual": {
    "id": "mn-drivers-manual",
    "title": "Minnesota Driver's Manual",
    "publisher": "Minnesota Department of Public Safety, Driver and Vehicle Services",
    "edition": "2026-06",
    "editionLabel": "June 2026",
    "url": "https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf"
  },
  "decks": [
    {
      "id": "mn-class-d",
      "title": "Minnesota Class D knowledge test",
      "shortTitle": "Minnesota Class D",
      "subject": "Driver's license — Minnesota",
      "manualId": "mn-drivers-manual",
      "file": "mn-class-d.json",
      "quiz": { "questionCount": 40, "passPercent": 80, "timedMinutes": 20 },
      "live": true,
      "cardCount": 495,
      "topics": [
        { "id": "signs", "name": "Signs, signals & pavement markings", "pages": "56–71", "cards": 85 }
      ]
    }
  ]
}
```

A second subject is one new JSON file plus one entry in `decks`. `cardCount` and `topics[].cards` are the *contract* the validator enforces against the file.

### 2.2 Deck file — `src/data/decks/mn-class-d.json`

```ts
// src/data/types.ts
export type CardKind = 'recall' | 'sign';

export interface Citation { edition: string; page: number; pages?: number } // printed page(s)

export type QuizSpec =
  | { type: 'mc'; options: [string, string, string, string]; correct: 0 | 1 | 2 | 3 }
  | { type: 'tf'; statement: string; answer: true | false };

export interface Card {
  id: string;            // "signs-041", "<topic>-<nnn>"
  topic: string;         // topic id from the index
  kind: CardKind;
  question: string;     // front, plain text, <= 200 chars
  answer: string;        // back, plain text, <= 160 chars
  explanation: string;   // back, plain text, <= 400 chars, adds the "why"
  cite: Citation;       // rendered as "Minnesota Driver's Manual, June 2026, p. N"
  tags: string[];        // free tags, lower-kebab, 0–4, e.g. ["school-bus", "distance"]
  quiz: QuizSpec | null; // null = study-only card (validator caps these at 10%)
  sign?: { file: string; alt: string; name: string }; // required iff kind === 'sign'
}

export interface Deck {
  schemaVersion: 1;
  id: string;
  manual: { edition: string };   // must match the index's manual edition
  cards: Card[];
}
```

### 2.3 How quiz items are derived from cards

Every quiz-eligible card **authors its own quiz item** in `quiz`. Nothing is generated at runtime except the option order.

| Card | Quiz item | Why |
|---|---|---|
| `quiz.type === 'mc'` | The four authored options, shuffled by `shuffleQuizItem()` so the correct position is not stored. | The correct option should read as a restatement of `answer`. |
| `quiz.type === 'tf'` | The authored statement with its authored truth value; the UI renders True / False buttons. | Authored so the negation is deliberate and the fact is unchanged. |
| `quiz === null` | Not drawn. | For facts that cannot be made into a fair item (for example "what does this sign mean" where the sign image is the only fair prompt is still allowed via the sign card path). |

**Distractors are authored, not generated.** Generated distractors from sibling cards (other cards' answers as wrong options) look cheap and are a correctness bug waiting to happen: two cards can carry the same number with different units or contexts, and a "wrong" option can end up also being true. Authoring rules for the three wrong options (enforced by review, checked where possible by the validator):

1. Same grammatical form and unit as the correct option (a distance gets three other distances).
2. Plausible on their face: use numbers and terms that appear elsewhere in the manual or are common misconceptions.
3. Exactly one option is true; no "all/none of the above", no "both A and B".
4. Numeric options are distinct and are not trivially eliminated by being an order of magnitude off (validator: for numeric-only options, the ratio between any two is < 20).
5. Never copy a sentence from the manual or from any third-party bank.

Sign cards in the quiz: the item shows the sign image as the prompt with the card's `quiz.mc` options (meanings). `tf` is not allowed on sign cards (validator rule).

### 2.4 Sign artwork

- Files: `public/signs/<slug>.svg`, one SVG per sign, slug = the card's `sign.file` (for example `stop.svg`, `merge.svg`). Path is resolved as `/signs/<file>` — served as a static asset, not imported, so it is addressable by the service worker precache list and by the `<img>` alt.
- Drawn from the federal MUTCD designs only (public domain, 11th ed. §1D.06). **Excluded:** Interstate shield, 511 pictograph, National Scenic Byway graphic, any MnDOT-specific design. A route-marker card uses a generic state/US route shield.
- Each SVG: `viewBox="0 0 200 200"`; legend text as SVG `<text>` in a sans-serif stack approximating the MUTCD series letters is fine; no scripts, no external references, no `<image>`.
- `sign.alt` describes the sign for screen readers ("Eight-sided red sign with white letters: STOP") and is also shown as a caption under reduced-motion/failed-image conditions.
- `sign.name` is the short back-face name ("Stop").

---

## 3. Deck storage, loading and validation

**Decision: bundled at build, typed, validated in CI.** `src/data/decks.ts` uses `import.meta.glob('./decks/*.json', { eager: true })` and exposes `loadDeck(id): Deck` plus `DECK_INDEX`. The ~495-card file (~150 KB minified) ships inside the app bundle and therefore inside the service-worker precache: one request fewer, no fetch race, no runtime parse failure mode on a flaky connection. (Trade-off: every deck edit is a deploy. Fine for a docs-speed content cadence.)

**Validator:** `src/data/validateDeck.ts` exports `validateDeck(index, deck, signExists: (file) => boolean): Issue[]` where `Issue = { cardId?: string; code: string; message: string }`. It is pure so the file-existence check is injected. `scripts/validate-deck.mts` runs it over every `live` deck and exits non-zero on any issue. `npm run validate:deck` is part of `npm run check`.

Rules (`code` in brackets):

| Rule | Code |
|---|---|
| Unique card ids; id matches `^[a-z]+-\d{3}$`; topic prefix matches `card.topic` | `id-duplicate`, `id-format`, `id-topic-mismatch` |
| Every card has `cite.edition` equal to the deck's manual edition and an integer `cite.page` in 1..102 | `cite-missing`, `cite-edition`, `cite-page-range` |
| Topic ids all exist in the index; per-topic counts equal `topics[].cards`; total equals `cardCount` | `topic-unknown`, `topic-count`, `total-count` |
| No duplicate questions or explanations after normalising case/whitespace/punctuation | `question-duplicate`, `explanation-duplicate` |
| No HTML or markdown in any text field: reject `<`, `>`, `&`, `` ` ``, `**`, `__`, `[`, `]`, `#` at line start, `http` | `markup-in-text` |
| Length caps: question ≤ 200, answer ≤ 160, explanation ≤ 400, tags ≤ 4 | `too-long` |
| `quiz` present on ≥ 90% of cards; `mc` has 4 distinct options; `tf` has a statement; sign cards are `mc` only | `quiz-coverage`, `mc-options`, `tf-shape`, `sign-quiz-type` |
| Sign cards have `sign`, the file exists in `public/signs/`, file is `.svg`; non-sign cards have no `sign` | `sign-missing`, `sign-file-missing`, `sign-unexpected` |
| At least 40 `mc` and 40 `tf` cards across the deck so a quiz can always be mixed | `quiz-pool-too-small` |
| No forbidden artwork slugs: file name must not contain `interstate`, `511`, `byway`, `mndot` | `sign-forbidden` |

Text is rendered with React's default escaping, never `dangerouslySetInnerHTML`; the markup rule is a second line of defence.

**Extra Vitest test** (`src/data/__tests__/deck.test.ts`): loads the real deck and asserts `validateDeck(...)` returns `[]`, so `npm run check` cannot pass with a broken deck. The validator itself is tested with small synthetic decks in `kernel/__tests__/validateDeck.test.ts`.

---

## 4. Study-mode state machine

### 4.1 Card states (per deck, per device)

| State | Meaning | Shown in a normal study pass? | In "Still learning"? |
|---|---|---|---|
| `unseen` | Never answered | yes | no |
| `learning` | In the Don't know pile (last sort was Don't know, or a quiz miss) | yes — first in the queue | yes |
| `know` | In the Know it pile; 1–2 correct recalls so far | yes | no |
| `retired` | 3 correct recalls, at least one in a later session | no | yes (only via Still learning) |

### 4.2 Stored record — `kernel/progress.ts`

```ts
export type CardStatus = 'unseen' | 'learning' | 'know' | 'retired';
export interface CardProgress {
  status: CardStatus;
  correctRecalls: number;     // consecutive correct recalls (study Know it OR quiz correct)
  sessionCount: number;        // distinct study sessions in which a recall happened
  lastResult: 'know' | 'dontknow' | null;
  lastSeenAt: number | null;   // epoch ms
}
export function applyKnow(p: CardProgress, today: number, sessionIsNew: boolean): CardProgress;
export function applyDontKnow(p: CardProgress): CardProgress;      // correctRecalls → 0, status → learning
export function knownCount(cards: CardProgress[]): number;           // status know + retired
export function nextStudyQueue(cards: CardProgress[], rng): string[]; // learning first, then unseen+know shuffled
```

**Retirement rule (Kornell & Bjork; Marty has been told, no objection):** `applyKnow` moves `learning → know` and `know → retired` when `correctRecalls >= 3` **and** `sessionCount >= 2`. One "Know it" never removes a card; it takes three correct recalls spread over at least two sessions. The third recall in the same session does not retire the card.

**Coming back from retirement:** a card returns to `unseen` (recall counters kept in history but status reset) when the user taps **Resurface retired cards** on the deck page, or automatically when every card in the deck is retired (the deck starts a new cycle). No time-based spacing in v1.

### 4.3 What each control does

| Control (keys) | On the front | On the back |
|---|---|---|
| **Space** / tap card / swipe up | Flip to back | Flip to front |
| **Know it** (→ / K / swipe right) | flips to back first (no blind sorting) | `applyKnow`; advance |
| **Don't know** (← / D / swipe left) | flips to back first | `applyDontKnow`; advance |
| **Undo** (↑ / U, button on the back of the next card) | — | Reverses the previous sort (restores the prior record and puts that card back at the front of the queue) |
| **Esc** | Leave session → deck page (progress already saved) | same |

The **front** never shows a sort control on a touch layout without a flip first; the back is where the answer, explanation, cite and the two buttons live.

**Queue for a normal pass** (`nextStudyQueue`): cards with status `learning` first (the Still-learning set), then the rest (`unseen` + `know`) shuffled with a seeded RNG so a reload of an in-progress session shows the same order. A session ends when the queue is empty → **Session summary**: cards seen, Know it count, Don't know count, "N of M known" bar, buttons **Still learning (k cards)**, **Study again**, **Back to deck**.

**Still learning pass** = a session whose queue is exactly the `learning` cards, shuffled. Same controls. When the last card is sorted and the pile is empty the summary shows "Don't know pile cleared" with the normal bar.

**Quiz correctness feeds the same record:** a correct quiz answer calls `applyKnow`; a miss calls `applyDontKnow` (this is the "wrong answers drop into the Don't know pile automatically" requirement).

### 4.4 What persists

Keys (all under the `flashpile:v1` namespace, written through `kernel/storage.ts` with a safe JSON parse that returns defaults on corruption rather than throwing):

| Key | Shape | Written |
|---|---|---|
| `flashpile:v1:<deckId>:progress` | `{ [cardId]: CardProgress }` (only cards that are not `unseen`) | after every sort and quiz answer |
| `flashpile:v1:<deckId>:meta` | `{ sessionId: string; sessionStartedAt: number; lastSessionAt: number; queue?: string[]; cursor?: number }` | session start/end; `queue`+`cursor` support resuming an interrupted pass |
| `flashpile:v1:prefs` | `{ quizTimer: 'timed' \| 'untimed'; reducedMotion?: boolean }` | on toggle |

A new `sessionId` is minted when a study session starts more than 60 minutes after the previous one ended; `sessionCount` increments only then, which is what "a later session" means for retirement. Progress is namespaced by `deckId` and card id, so adding cards in a later deck version never collides; removed cards' records are pruned on load. **Reset progress** on the deck page (with a confirm dialog) deletes the deck's two keys. Storage write failures (private mode, quota) are caught and surface a non-blocking toast once: "Progress can't be saved in this browser."

---

## 5. Quiz engine — `kernel/quiz.ts`

```ts
export interface QuizConfig { questionCount: number; passPercent: number; timedMinutes: number }
export interface DrawedItem { cardId: string; item: QuizSpec; topic: string }
export function drawQuiz(cards: Card[], cfg: QuizConfig, rng): DrawedItem[];
export function scoreQuiz(answers: Answer[]): { correct: number; total: number; percent: number; passed: boolean };
export function tick(state: TimerState, now: number): TimerState;  // countdown or count-up
```

**Drawing 40** (`drawQuiz`, pure, seeded for tests):

1. Pool = cards with `quiz !== null`.
2. Allocate per topic by largest-remainder proportion of the topic's eligible cards, floor 1 per topic with an eligible card (so no topic is absent).
3. Within each topic pick cards at random, preferring status `learning` and `unseen` over `retired` (weighted 3 : 2 : 1) so the quiz revisits weak cards without becoming a Don't-know drill.
4. Guarantee the mix: at least **12 true/false and at least 12 multiple-choice** when the pool allows it (both pools are ≥ 40 by the validator), the remainder proportional to the pool sizes. Signs count as multiple choice.
5. Shuffle the final order. No two consecutive items from the same topic where avoidable.

**Running the quiz** (`/quiz/:deckId`, single component with a `phase` state: `setup | running | feedback | results`):

- **Setup:** "Practice format: 40 questions, 80% to pass (32 correct)." A short footnote names the source of each number: 80% is the manual's rule (p. 10); the 40-question length follows a 2021 state audit, not a DVS publication. Timer control: **Timed — 20:00 countdown** (default) or **Untimed — clock counts up**, with the copy "The timer is practice realism. Exam stations do not time the knowledge test." Preference saved in `prefs`.
- **Running:** question n of 40, progress dots, prompt (text or sign image), options as buttons (radio group semantics for `mc`, two buttons for `tf`). One selection locks the answer (no changing after submit); **Submit** shows feedback. The countdown hitting 0:00 ends the quiz immediately; unanswered items are scored wrong.
- **Feedback:** correct/incorrect banner (`role=status`), the correct answer, the card's explanation and the page citation, **Next**. On a miss the card's record gets `applyDontKnow`. Showing the explanation after every item (not only misses) is deliberate — Kang et al.: feedback is what makes recognition practice useful.
- **Results:** big score "32 / 40 — 80% — Pass" (pass threshold `Math.ceil(0.8 × total)` = 32), the label "practice format" on the score line, time used, per-topic table (correct / asked), the list of missed cards with their answers, and buttons **Study missed cards** (starts a Still-learning pass restricted to those ids) / **Retake** / **Back to deck**. Last 10 results are kept in `flashpile:v1:<deckId>:quizHistory` and shown on the deck page as a small sparkline-free list (score + date).

Timer expiry, tab-hidden: the countdown uses `Date.now()` deltas rather than a tick count, so background throttling cannot stretch it.

---

## 6. Screens, routes, input, accessibility

Hash routes (`/#/…`) — no server rewrite file needed on Pages, and the app opens from the service-worker cache offline at any route. `router.ts` exposes `useRoute()` returning `{ path, params }` and `<Link to>`.

| Route | Screen | Empty / edge state |
|---|---|---|
| `/#/` | **Deck picker**: title, one-line pitch, the live deck card (title, 495 cards, 11 topics, "N of M known" bar, Continue). | "More subjects coming" placeholder under the list (no fake decks). |
| `/#/decks/:deckId` | **Deck home**: progress bar, **Study** (or **Continue session** if `queue` is saved), **Still learning (k)** (disabled with "Nothing in your Don't know pile" when k = 0), **Practice quiz**, topic list with per-topic known counts, last quiz scores, Reset progress, Resurface retired cards, link to About. | Unknown deck id → NotFound. |
| `/#/study/:deckId` | **Study**: card counter "12 of 210", the flip card, pile buttons, Undo, Exit. Query `?pile=learning` or `?ids=a,b,c` selects the queue. | Queue empty on entry → straight to the session summary. |
| `/#/quiz/:deckId` | **Quiz**: phases described in §5. | Fewer than 40 eligible cards → quiz disabled with an explanation (cannot happen on a validated deck). |
| `/#/about` | **About**: sources (manual edition + link), the practice-format disclaimer, card licence (GPL-3.0-or-later like the code), sign artwork note (MUTCD public domain), no-account/no-tracking statement. | — |
| any other | **NotFound** with a link home. | — |

**Keyboard map:** Space flip · → / K Know it · ← / D Don't know · ↑ / U undo · Esc leave · Enter submit (quiz) · 1–4 choose an option (quiz). Keys are ignored while focus is in a button (Space would otherwise double-activate it).

**Swipe:** horizontal left = Don't know, right = Know it, vertical = flip; threshold 60 px or 30% of velocity; `touch-action: pan-y` on the card so page scroll still works.

**Accessibility:**
- The flip is a real state change, not just a rotation: the hidden face has `aria-hidden` and is not focusable (`inert`), the visible face receives focus after the flip; the back announces "Answer: …" through a visually hidden `aria-live="polite"` region.
- Every pile control is a labelled `<button>`; the card itself is a `<button aria-pressed>` for flipping.
- `prefers-reduced-motion: reduce` (and the prefs flag) disables the 3D flip, the swipe animations and the timer pulse; the face swap is instant.
- Focus management on phase changes: the first control of the new phase receives focus; `Esc` is a documented exit.
- Colour is never the only signal: Know / Don't know use icon + text + colour; the progress bar has a text label "N of M known".
- Minimum target 44 px, contrast checked against the token values once they land.

---

## 7. Design-token layer (values land after the pick)

`src/styles/tokens.css` is the only place values live; picasso's chosen direction replaces this one file.

```css
:root {
  --color-bg: ; --color-surface: ; --color-text: ; --color-text-muted: ;
  --color-accent: ; --color-accent-contrast: ; --color-good: ; --color-bad: ;
  --border: ; --radius: ; --shadow: ;
  --font-body: ; --font-display: ;
  --space-1: ; … --space-6: ;
  --duration-fast: ; --duration-flip: ;
}
```

Components use `var(--…)` only. Semantic names (`good`, `bad`, `surface`) rather than literal names (`green`, `gray`) so a second palette can be dropped in. The token values are **not chosen in this plan**; until picasso's direction is picked the build runs with placeholder values and M2's "done" includes a check that no component hard-codes a style value (`oxlint` rule plus a grep gate in CI: no `#hex` or `rgb(` in `src/components` or `src/routes`).

---

## 8. Milestones

| Milestone | Contents | Done means |
|---|---|---|
| **M1 — Scaffold + kernel** | Vite React-TS project, `oxlint`/`oxfmt`, Vitest, GPL headers; `data/types.ts`, `decks.ts`, `validateDeck.ts`; `kernel/*` (progress, session, quiz, storage, rng) with unit tests; `router.ts`; `tokens.css` skeleton; `App` shell with placeholder routes; CI workflow; ~30-card seed deck covering every card shape (recall, sign, mc, tf, study-only) and 3 sample SVGs; `validate:deck` script. | `npm run format`, `npm run check`, `npm run build` all green locally and in CI. Kernel coverage ≥ 90% lines. Every rule in §3 has a failing-case test. A 30-card seed deck validates. |
| **M2 — Study mode** | Deck picker, deck home, study session, flip card, piles, Still learning, undo, session summary, progress bar, persistence, resume-after-reload; swipe and keyboard; a11y list in §6. | Manual walk-through on desktop and a phone-sized viewport: flip, sort, refresh mid-pass and resume, retire a card after 3 recalls across 2 sessions, reset. No hard-coded style values. Picasso's token values merged. |
| **M3 — Quiz mode** | `drawQuiz` wired, setup screen with timer toggle, running/feedback/results phases, timer, quiz → Don't know, per-topic results, quiz history. | A 40-item draw is mixed (≥ 12 of each type), stratified, and seeded-reproducible in tests; the 80% threshold and the 32-correct number are asserted; timer expiry is tested with a fake clock; labels say "practice format" and never call 40 or the timer a DPS rule. |
| **M4 — Deck + signs + PWA + deploy** | All 495 cards across 11 topics; 42 sign SVGs; manifest, icons, `registerType: 'prompt'` service-worker update toast; offline audit; `public/CNAME`; deploy workflow; README updated with layout and commands; About page. | `validate:deck` passes on the full deck with topic counts equal to the outline; every topic passed the review gate (§10); Lighthouse PWA installable + offline: studying and a quiz run with the network disabled on a fresh install; `https://flashpile.martykokes.com` serves the built app (curl + browser check); HTTPS enforced once the certificate issues. |

**Branching:** one branch per milestone task (`feat/m2-study-session`), PR, CI green, squash-merge. Content lands per topic as its own PR (`deck/signs`) so a reviewer can review one topic at a time.

---

## 9. Quality gates, CI and deploy

**Scripts (package.json):** `format` (oxfmt write), `format:check`, `lint` (oxlint), `typecheck` (tsc --noEmit), `test` (vitest run), `validate:deck` (tsx scripts/validate-deck.mts), `check` (lint + typecheck + test + validate:deck), `build` (vite build).

**`.github/workflows/ci.yml`** — on `pull_request` and on push to `main`: Node 22, `npm ci`, `npm run format:check`, `npm run check`, `npm run build`, upload `dist` as an artifact (short retention).

**`.github/workflows/deploy.yml`** — on push to `main` only (and `workflow_dispatch`):

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:  # npm ci → npm run check → npm run build (dist/ contains CNAME from public/)
  deploy:
    needs: build
    environment: github-pages
    steps:
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3   # path: dist
      - uses: actions/deploy-pages@v4
```

Pages setup (one-time, Marty or the orchestrator with `gh`): `build_type=workflow`, `cname=flashpile.martykokes.com`; after the first deploy, poll `gh api repos/mkokes/flashpile/pages` for `https_certificate.state === "approved"` then set `https_enforced=true`. Deploy verification curls `https://flashpile.martykokes.com` and expects 200 + the app title.

**PWA:** `vite-plugin-pwa` with `base: '/'`, manifest `start_url: '/'`, icons 192/512 + maskable, `registerType: 'prompt'` — an `autoUpdate` reload would wipe a running quiz; a "New version available — Refresh" toast appears only on the deck picker so it never interrupts a session. Precache glob: the app chunks plus `signs/*.svg` and the manifest icons. Deck JSON is inside the app chunk.

---

## 10. Content pipeline — the 495 cards

**Who:** a card-writing subagent, one run per topic, fed the manual page text for that topic's page range and the outline row (facts to cover) from the research report §2. A separate reviewer subagent (different context) runs the review gate. The orchestrator merges a topic only after the gate passes.

**Manual text:** `scripts/extract-manual.mjs` downloads the official PDF into `.manual/` (git-ignored — the manual is all rights reserved and the repo is public) and writes one text file per printed page (`.manual/pages/p042.txt`) using page footers as the printed-page anchor. The writer reads only the pages for its topic.

**Writing rules (in every writer prompt):**

1. Paraphrase only. Zero wording from the manual, the DPS practice test, qualityspace or any other bank. No quotation marks around manual text.
2. One fact per card. The `answer` is the fact in ≤ 160 chars; the `explanation` says why or what follows, ≤ 400 chars.
3. No citation in prose: no "on page 42" or "the manual says". The cite is rendered from `cite.edition` + `cite.page`.
4. Numbers checked twice: every age, distance, duration, fine, percentage and count is re-read on the cited page before the card is written and again in review.
5. Each card cites the page where the fact is stated in full (the fuller citation, as in p. 42 rather than p. 1 for the school-bus rule).
6. `quiz.mc`: the correct option restates the answer; three authored distractors per the rules in §2.3. `quiz.tf`: flat statements, no double negatives, and roughly 45% of them false so "True" is not a winning strategy.
7. IDs follow `<topic>-<nnn>` and are never renumbered once merged (progress is keyed on them).
8. Tags: 0–4 lower-kebab tags from the topic's fact list.

**Review gate (per topic, modelled on the report's §6 spot-check):** the reviewer receives the topic's cards and the same page texts and (a) re-checks **every card whose answer or options contain a digit** against the cited page, (b) re-checks a random sample of **at least 10** (or all, if the topic is smaller) of the remaining cards, (c) runs a 6-word phrase search of each card's answer and explanation against the page texts and flags any 6-word overlap with the manual, (d) checks the distractor rules. The result is written to `docs/research/card-reviews/<topic>.md` (cards checked, verdicts table, open issues). **Accepted** = zero factual errors and zero 6-word overlaps. Any error fails the topic: the writer corrects it and the reviewer re-checks the corrected cards plus a fresh sample.

**Order:** `signs` (85, with the SVGs) → `school-bus-emergency-pedestrians` (45) → `speed-lanes-intersections` (55) → `impaired-driving` (45) → the remaining seven. Signs first: largest, most visual, and the SVG set is a separate reviewable artifact (each SVG checked against its MUTCD figure for shape, colour and legend).

**Deck size tolerance:** 495 is the contract in the index. A topic may land ±10% after review; the index counts are updated in the same PR so the validator stays the source of truth.

---

## 11. Risks, out of scope

| Risk | Mitigation |
|---|---|
| Card factual errors | Two-pass number check, per-topic review gate, cite on every card so a reader can verify. |
| Accidental copying of manual text | 6-word overlap search in the gate; manual text never committed. |
| Sign SVG inaccuracy | One reviewer pass against the MUTCD figure; forbidden-artwork slug rule. |
| Retirement feels too slow / too fast | Constant (`correctRecalls ≥ 3`, `sessionCount ≥ 2`) lives in one function with tests; tunable later. |
| Service-worker update interrupts a quiz | `prompt` registration + toast on the picker only. |
| localStorage cleared / device switch | No accounts in v1; the About page says progress lives in this browser. Export/import is out of scope (revisit). |
| Pages HTTPS certificate delay | Deploy verification polls the certificate state; HTTP serves meanwhile. |

**Out of scope for v1:** backend, accounts, sync, SRS scheduling or a Leitner box (revisit after v1), any subject other than Minnesota Class D, audio, export/import of progress, analytics, the real DVS question pool (not public). Spanish localization (EN + ES, UI chrome catalog and all card overlays) **is** in scope — see `docs/plans/i18n.md`.

---

## 12. Decisions (append-only)

| # | Decision | Alternatives considered | Why |
|---|---|---|---|
| D1 | Deck JSON is bundled into the app via static import; no runtime fetch. | `public/` + fetch; separate content API. | Typed, validated at build, inside the precache, one fewer failure mode. |
| D2 | Quiz items are authored per card (`quiz: mc \| tf \| null`); option order is the only generated thing. | Generated distractors from sibling cards. | Generated distractors are a correctness hazard; authored ones are reviewable. |
| D3 | Retirement needs 3 consecutive correct recalls over ≥ 2 sessions; Don't know resets the streak. | Retire on 1 or 2 recalls; never retire. | Kornell & Bjork: dropping after one recall hurt retention; Marty was told and did not object. |
| D4 | Quiz answers update the same card record as study sorting. | Separate quiz statistics. | Requirement: wrong answers drop into Don't know; one source of truth. |
| D5 | Hash routing (`/#/…`). | BrowserRouter + `404.html` copy. | No rewrite file on Pages, offline-safe at any route, no router dependency. |
| D6 | Deck validation is a pure function shared by a CLI and a Vitest test; `validate:deck` is part of `check`. | JSON Schema only. | Schema cannot express cross-card rules (counts, duplicates, pool sizes, file existence). |
| D7 | Sign SVGs are static files in `public/signs/`, precached, referenced by path. | Inline React components; imported assets. | Path-addressable for the precache and `<img alt>`; not inlined as data URLs by Vite. |
| D8 | Manual text is extracted to a git-ignored `.manual/`; card reviews are committed, manual text is not. | Commit page text for reviewers. | Public repo; manual is all rights reserved. |
| D9 | Service-worker updates use `prompt` registration with a toast on the deck picker. | `autoUpdate`. | An auto reload can end a running quiz. |
| D10 | Design tokens live only in `src/styles/tokens.css`; values land after picasso's direction is picked. | Pick a palette now. | Discovery: visual direction not picked; a CI grep blocks hard-coded values meanwhile. |
| D11 | The plan lives at `docs/PLAN.md` in the repo. | Private plans vault only. | Cody, picasso and mantis read it beside the code; the vault can link to it. |
| D12 | Topic order for content: signs, then school-bus/emergency/pedestrians, then speed/lanes, then DWI, then the rest. | Numeric order 1–11. | Research report §7 recommendation: visual differentiator and most-repeated content first. |
| D13 | Localize the app to Spanish (ES) as a second shipped locale — a typed UI chrome catalog plus per-card overlays. | English-only. | `docs/plans/i18n.md` specifies the typed-catalog + overlay approach with a validator/glossary gate; EN + ES both ship at v1. |

## 13. Open questions (with the default the build uses)

| Question | Default until Marty answers |
|---|---|
| Is 3 recalls over 2 sessions the right retirement threshold? | Yes (D3); the constant is one line to change. |
| Should the quiz draw favour Don't know cards? | Mild weighting 3 : 2 : 1 (learning : unseen/know : retired). |
| Should retired cards come back on a schedule (Leitner) later? | Not in v1; manual resurface + full-deck cycle only. |
| Show the explanation after every quiz item, or only after misses? | Every item (feedback helps recognition practice). |
| Keep quiz history? | Last 10 results, deck page. |
| Export/import progress? | No; revisit if people ask. |
| Add a "practice test only on missed cards" quiz length? | No; 40 is the only format in v1. |
