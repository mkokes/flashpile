# Card review — emergencies topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 2 `emergencies-*` cards flagged by `scripts/check-overlap.mjs` at a >= 6-word
verbatim run against the June 2026 manual (`.manual/manual-en.md`).

## Method

1. `node scripts/check-overlap.mjs --json` on `main`: deck **29**, `emergencies` **2**.
2. Field-level reporter on the checker's tokenizer: both flagged cards were **boundary-only**
   runs that the per-field view does not show (`-014` answer→explanation at 9 words, `-033`
   answer→explanation at 6).
3. Rewrote the explanation that began each run so the answer could keep its exact fact; checked
   both against p.84 and p.86. Answers, options, `quiz.correct`, cites, ids, tags and
   `quiz.type` unchanged.
4. Re-ran the checker: **0 `emergencies-*` cards**. Verifier: 2 changed cards, options distinct,
   caps and uniqueness clean.
5. Sample re-checked against the page text below (both cards).

## Count table

| Run length | `emergencies` before | after |
|---|---|---|
| 9 words (boundary) | 1 (`-014`) | 0 |
| 6 words (boundary) | 1 (`-033`) | 0 |
| **topic total** | **2** | **0** |

Deck-wide: **29 → 0** flagged cards. Cards edited: **2**.

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-014` | 84 | explanation "Braking is only for a crash that is otherwise unavoidable. As the car slows it may straighten out and track on its own while you work the steering." (answer "Ease up on the accelerator." unchanged) | agrees — p.84 "ease up on the accelerator. Do not brake unless it is necessary to avoid a crash." and "Your vehicle may balance on its own and travel in a straight path as you reduce speed." |
| `-033` | 86 | explanation "Another lamp may still work and give you enough glow to find the shoulder. On a busy or well-lit road, the street lighting alone may be enough to guide you off." (answer unchanged) | agrees — p.86 "try using your parking lights, hazard warning lights or turn signals — one of them may work and give you enough light to guide you off the road. If your headlights fail on a busy or lighted road, you will probably have enough light to guide you." |

No fact, number or truth value changed.

## Allow-list

**None.** Zero runs kept. Terms left below threshold: `parking lights`, `hazard warning lights`,
`steering wheel`, `accelerator`.

## Open issues

1. **Page-index formula:** printed page = segment index − 2 (segment = page + 2). p.84 = seg 86.
2. **`-033` explanation says "find the shoulder"** while p.86 says "guide you off the road";
   the card's answer lists the lamps, so this is a cosmetic difference (pre-existing wording
   intent, kept).
3. **`validate:deck` still does not enforce the 6-gram rule**; `check-overlap.mjs` is local.
4. **`npm run format` still reformats `scripts/check-overlap.mjs`**; reverted.

## Gates on this branch

`npm run format` (deck only) · `npm run check` — 103 tests, 98.48% lines, deck valid (495), colors
ok · `npm run build` ok · `node scripts/check-overlap.mjs` — 0 cards.
