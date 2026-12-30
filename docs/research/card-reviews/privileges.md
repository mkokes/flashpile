# Card review — privileges topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 1 `privileges-*` card flagged by `scripts/check-overlap.mjs` at a >= 6-word
verbatim run against the June 2026 manual (`.manual/manual-en.md`).

## Method

1. `node scripts/check-overlap.mjs --json` on `main`: deck **29**, `privileges` **1**
   (`privileges-018`, 8 words).
2. Field-level reporter on the checker's tokenizer: the run was **boundary-only** across the
   answer ("…from Minnesota and other states.") and the explanation ("Serious or repeated
   violations on that record…"), so the per-field pass showed nothing.
3. Rewrote the explanation so the answer could stay unchanged, and checked it against p.88.
   Answer, options, `quiz.correct`, TF truth value, cite, id, tags and `quiz.type` unchanged.
4. Re-ran the checker: **0 `privileges-*` cards**. Verifier: 1 changed card, caps and
   uniqueness clean.
5. Sample re-checked against the page text below.

## Count table

| Run length | `privileges` before | after |
|---|---|---|
| 8 words (boundary) | 1 (`-018`) | 0 |
| **topic total** | **1** | **0** |

Deck-wide: **29 → 0** flagged cards. Cards edited: **1**.

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-018` | 88 | explanation "A serious violation, or several of them, can cost you your privilege or limit where, when and what kinds of vehicles you may drive." (answer "Yes. The record includes violations from Minnesota and other states." unchanged) | agrees — p.88 "DVS keeps a record of your driving, which includes information about violations in Minnesota and other states. Serious or repeated violations can lead to losing your driving privilege or having restrictions on where, when and what types of vehicles you can drive." |

No fact, number or truth value changed.

## Allow-list

**None.** Zero runs kept. Terms left below threshold: `Minnesota`, `DVS`, `driving record`,
`driving privilege`.

## Open issues

1. **Page-index formula:** printed page = segment index − 2 (segment = page + 2). p.88 = seg 90.
2. **`-018` is the only flagged card in this topic**; the other 19 `privileges` cards were already
   at zero runs and were not touched.
3. **`validate:deck` still does not enforce the 6-gram rule**; `check-overlap.mjs` is local.
4. **`npm run format` still reformats `scripts/check-overlap.mjs`**; reverted.

## Gates on this branch

`npm run format` (deck only) · `npm run check` — 103 tests, 98.48% lines, deck valid (495), colors
ok · `npm run build` ok · `node scripts/check-overlap.mjs` — 0 cards.
