# Card review — conditions-freeways topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 7 `conditions-freeways-*` cards flagged by `scripts/check-overlap.mjs` at a
>= 6-word verbatim run against the June 2026 manual (`.manual/manual-en.md`, 106 `---` segments).

## Method

1. `node scripts/check-overlap.mjs --json` on `main`: deck **29**, `conditions-freeways` **7**.
2. Field-level reporter (checker's own tokenizer, manual 6-gram set) to find which field held
   each run, including the concatenated-text pass for boundary runs (`-044`).
3. Rewrote only the fields carrying a run, longest first (`-037` at 12 words down to the 6-word
   ones), each checked against the cited page. Facts, cites, `quiz.correct`, option count, TF
   truth values, `id`, `topic`, `kind`, `tags`, `quiz.type` unchanged.
4. Re-ran the checker: **0 `conditions-freeways-*` cards**. Verifier: 7 changed cards, all in
   this topic; caps, uniqueness, option distinctness clean.
5. Sample re-checked against the page text below.

## Count table

| Run length | `conditions-freeways` before | after |
|---|---|---|
| 11–12 words | 1 (`-037`) | 0 |
| 7 words | 3 (`-041`, `-042`, `-045`) | 0 |
| 6 words | 3 (`-010`, `-038`, `-044`) | 0 |
| **topic total** | **7** | **0** |

Deck-wide: **29 → 0** flagged cards. Cards edited: **7**.

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-037` | 80 | A "A trailer rated at 3,000 pounds gross vehicle weight or more needs its own brakes."; stmt "A trailer grossing 3,000 pounds or more has to be equipped with brakes." | agrees — p.80 "All trailers with a gross vehicle weight of 3,000 pounds or more must be equipped with brakes." |
| `-010` | 73 | explanation "Headlights are also required in fog, rain, snow, sleet, hail, or any other weather that keeps you from seeing clearly for 500 feet." | agrees — p.73 "Use them during weather conditions that include rain, snow, hail, sleet or fog, and any time you cannot clearly see the road ahead for at least 500 feet." |
| `-041` | 81 | A "Only once the whole plow is in view." | agrees — p.81 "Pass snowplows only when you can see the entire vehicle." |
| `-042` | 81 | explanation "A heavy snowfall can prompt a city to declare a snow emergency. Following the temporary parking rules keeps plows able to clear the streets and avoids a ticket or a tow." | agrees — p.81 "When a significant amount of snow accumulates, city officials may declare a snow emergency. Certain parking rules may go into effect… Obey snow emergency parking rules to avoid towing and fines." |
| `-044` | 82 | A "Because most deaths involve people who left the car, got lost, and were exposed to cold." | agrees — p.82 "stay with your vehicle. Most deaths in these situations occur when people leave their vehicles, become lost and suffer prolonged exposure to the cold." |
| `-045` | 82 | explanation "Warm the interior with the engine and heater, then switch it off and repeat as long as fuel holds out. Ten minutes an hour is about right… at least one window should stay partly open…" | agrees — p.82 "Run the engine and heater until the vehicle is reasonably warm, then turn it off. Repeat… about 10 minutes each hour… leave at least one window partially open" |
| `-038` | 80 | Q "How old must you be to operate a recreational vehicle combination?" | agrees — p.80 "You must be at least 18 years old to drive a recreational vehicle combination." |

No number, distance or truth value changed.

## Allow-list

**None.** Zero runs kept. Terms remaining below threshold: `Minnesota`, `gross vehicle weight`,
`snow emergency`, `recreational vehicle combination`, `500 feet`.

## Open issues

1. **Page-index formula:** printed page = segment index − 2 (segment = page + 2). p.80 = seg 82.
2. **`-045` answer "About 10 minutes"** is a rounded restatement of p.82's "about 10 minutes each
   hour"; unchanged.
3. **`validate:deck` still does not enforce the 6-gram rule**; `check-overlap.mjs` is a local gate.
4. **`npm run format` still reformats `scripts/check-overlap.mjs`**; reverted to keep the diff
   limited to the deck and the review files.

## Gates on this branch

`npm run format` (deck only) · `npm run check` — 103 tests, 98.48% lines, deck valid (495), colors
ok · `npm run build` ok · `node scripts/check-overlap.mjs` — 0 cards.
