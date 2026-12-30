# Card review — vehicle-equipment topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 3 `vehicle-equipment-*` cards flagged by `scripts/check-overlap.mjs` at a
>= 6-word verbatim run against the June 2026 manual (`.manual/manual-en.md`).

## Method

1. `node scripts/check-overlap.mjs --json` on `main`: deck **29**, `vehicle-equipment` **3**.
2. Field-level reporter on the checker's tokenizer; two of the three were boundary-only runs
   (`-004` question→answer, `-014` question→answer), `-020` carried a 14-word answer run.
3. Rewrote the adjoining field in the boundary runs (the answer) and the `-020` answer, plus
   `-014`'s option 0 so the correct option still restates the answer. Checked each against
   p.22, 23, 24. `quiz.correct`, TF truth value, cite, id, tags and `quiz.type` unchanged.
4. Re-ran the checker: **0 `vehicle-equipment-*` cards**. Verifier: 3 changed cards, options
   distinct, caps and uniqueness clean.
5. Sample re-checked against the page text below (all three cards).

## Count table

| Run length | `vehicle-equipment` before | after |
|---|---|---|
| 14 words | 1 (`-020`) | 0 |
| 6 words | 2 (`-004`, `-014`) | 0 |
| **topic total** | **3** | **0** |

Deck-wide: **29 → 0** flagged cards. Cards edited: **3**.

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-004` | 22 | A "Using it to prevent a collision — not to announce that you have arrived." | agrees — p.22 "Use your horn to avoid a crash. Do not honk unnecessarily or to announce your arrival." |
| `-014` | 23 | A / opt0 "School buses, authorized emergency vehicles, tow trucks, service vehicles, farm equipment and road maintenance crews." | agrees in substance — p.23 "Authorized emergency vehicles, school buses, road maintenance equipment, tow trucks, service vehicles and farm equipment can use flashing lights." The list order was changed to break the question-to-answer run; "road maintenance crews" vs the page's "road maintenance equipment" is pre-existing (see open issues) |
| `-020` | 24 | A "The figure on the driver's door sticker or in the owner's manual, rather than the one molded into the tire sidewall." | agrees — p.24 "Find your vehicle's recommended tire pressure on a sticker inside the driver's door or in the owner's manual" and "…not the PSI on the tire's sidewall" |

No number or truth value changed.

## Allow-list

**None.** Zero runs kept. Terms left below threshold: `owner's manual`, `driver's door`, `PSI`,
`authorized emergency vehicles`, `school buses`.

## Open issues

1. **Page-index formula:** printed page = segment index − 2 (segment = page + 2). p.22 = seg 24.
2. **`-014` wording "road maintenance crews"** vs p.23 "road maintenance equipment" (pre-existing;
   the rewrite kept the card's list membership and only reordered it). A fact pass could align
   the term.
3. **`-014` explanation** contrasts the flashing-light list with the shorter blue-light list —
   p.23 supports both lists (blue: snowplows, road maintenance equipment, authorized emergency
   vehicles). Unchanged.
4. **`validate:deck` still does not enforce the 6-gram rule**; `check-overlap.mjs` is local.
5. **`npm run format` still reformats `scripts/check-overlap.mjs`**; reverted.

## Gates on this branch

`npm run format` (deck only) · `npm run check` — 103 tests, 98.48% lines, deck valid (495), colors
ok · `npm run build` ok · `node scripts/check-overlap.mjs` — 0 cards.
