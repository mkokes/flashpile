# Card review — impaired-driving topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 10 `impaired-driving-*` cards flagged by `scripts/check-overlap.mjs` at a
>= 6-word verbatim run against the June 2026 manual (`.manual/manual-en.md`, 106
`---`-separated segments, git-ignored), plus the audit's content fix for `-004` (cite page).

## Method

1. Ran `node scripts/check-overlap.mjs --json` on `main` before any edit: deck **29** flagged,
   `impaired-driving` **10**.
2. Field-level reporter (same tokenizer / threshold as the checker, manual 6-gram set) listed
   the offending run per field (question, answer, explanation, each MC option, TF statement) and
   for the concatenated card text, so boundary-only runs were caught (`-017`).
3. Rewrote only the fields that carried a run, in my own wording, each checked against the
   cited page. Facts, page cite, `quiz.correct`, option count, TF truth values, `id`, `topic`,
   `kind`, `tags` and `quiz.type` left alone. Overlapping option strings were reworded in the
   same pass so the correct option still restates the answer.
4. First pass left one run (`-001` explanation "who is in control of a"); `-017` was then
   reworded a second time so the answer can say "temporary license" without recreating the
   question-to-answer run. Re-ran the checker: **0 `impaired-driving-*` cards**.
5. Verifier diffed the deck against `470caf9`: every changed field is in this topic, 4 distinct
   options on every MC card, questions unique deck-wide, caps OK (deck maxima 142 / 156 / 313),
   no markup. Re-checked the sample below against the cited page text.

## Count table

| Run length | `impaired-driving` before | after |
|---|---|---|
| 7 words | 2 (`-001`, `-002`) | 0 |
| 6 words | 8 (`-003`, `-008`, `-009`, `-010`, `-017`, `-021`, `-028`, `-038`) | 0 |
| **topic total** | **10** | **0** |

Deck-wide (`check-overlap.mjs`, default `--min 6`): **29 → 0** flagged cards (this branch closes
the last six topics).

Cards edited in this topic: **11** (the 10 flagged plus `-004`).

## Audit content fix — `impaired-driving-004`

- **Was:** cite p.95 for "0.16 percent = aggravated DWI". p.95 only mentions 0.16 as the
  ignition-interlock option for first-time offenders ("First-time alcohol offenders with an
  alcohol concentration of 0.16 or above have the option to regain their driving privileges by
  participating in the Ignition Interlock Device Program"). It does not state an enhanced
  penalty threshold.
- **Manual:** p.94, "Penalties" list — "Penalties will be more severe if you: … Have an alcohol
  concentration of 0.16 percent or above." Also p.94, first offense: "A work permit is not an
  option if you had an alcohol concentration of 0.16 percent or greater."
- **Fix:** `cite.page` 95 → **94**; question reworded to "At what BAC does Minnesota treat DWI
  penalties as more severe?" (the manual never uses the label "aggravated DWI"); explanation
  rewritten to the p.94 facts (more severe penalties; no work permit at that level). Answer
  "0.16 percent, which is twice the legal limit" kept — 0.16 is twice the 0.08 limit stated on
  p.93. `tags` still carries `aggravated` (unchanged per the contract).

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-001` | 93 | explanation "Anyone at 0.08 percent BAC or above who controls a car — rolling or parked — can face a DWI arrest. Commercial vehicle drivers have a 0.04 percent threshold." | agrees — p.93 "0.08 percent or higher (0.04 percent if driving a commercial vehicle) who is in control of a moving or parked vehicle can be arrested" |
| `-002` | 93 | statement "A commercial driver whose BAC reaches 0.04 percent may be arrested for DWI." | agrees — same sentence, commercial parenthetical |
| `-003` | 95 | "The driver gets a 24-hour out-of-service order."; opt0 "A 24-hour out-of-service order" | agrees — p.95 "less than 0.04 but detectable … put out of service for 24 hours" |
| `-008` | 93 | "Down to 0.04 percent."; opt0 "Down to 0.04 percent" | agrees — p.93 "arrested for DWI with an alcohol concentration as low as 0.04 percent" |
| `-009` | 93 | "Yes. Motorboats and off-road recreational vehicles are covered too." | agrees — p.93 "This law also applies to the operation of off-road recreational vehicles and motorboats" |
| `-010` | 93 | opt0 "One to six years, based on how many priors you have" | agrees — p.93 "revocation of driving privileges for one to six years, depending on the number of offenses on record" |
| `-017` | 94 | Q "…what short-term document do you get?"; A "A seven-day temporary license, after which the revocation starts." | agrees — p.94 "you may receive a seven-day temporary license. At the end of the seven-day period, your driver's license will be revoked." |
| `-021` | 94 | "A $1,000 fine, 90 days in jail, or both." | agrees — p.94 first offense "90 days in jail, a $1,000 fine or both" |
| `-028` | 95 | explanation "A reading of 0.02 percent or more keeps the car from starting." | agrees — p.95 "detects an alcohol concentration at or above 0.02 percent, it prevents the vehicle from starting" |
| `-038` | 95 | "One refusal in any vehicle — even your own car — costs the commercial license for at least a year." | agrees — p.95 CDL loss list ("Refuse a blood, breath or urine test while driving any motor vehicle") + the at-least-one-year introduction |

No number, distance, fine, duration or truth value changed in any rewrite.

## Allow-list

**None.** Zero runs were kept. Terms left in place below the threshold and unavoidable:
`Minnesota`, `DWI`, `BAC`, `0.08 percent`, `0.04 percent`, `0.16 percent`, `0.02 percent`,
`Ignition Interlock Device Program`, `out of service`.

## Open issues

1. **Page-index formula in the brief is inverted.** Printed page = segment index − 2, i.e.
   segment = page + 2 (p.93 = seg 95), same finding as the school-bus review. Page text for this
   review was read with segment = page + 2.
2. **`-004` question term.** The word "aggravated" is a common name for the 0.16 tier but is not
   in the manual's wording; the question now follows the page ("penalties more severe"). The
   `aggravated` tag is unchanged by contract — edit the tag only if the deck owner agrees.
3. **`-003` distractor "Out of service for 8 hours"** remains plausible-sounding by design; p.95
   gives 24 hours.
4. **`validate:deck` still does not enforce the 6-gram rule** (needs the git-ignored manual or a
   committed hash list); `check-overlap.mjs` remains a local gate.
5. **`npm run format` still rewrites `scripts/check-overlap.mjs`**; that hunk was reverted so this
   branch touches only the deck and the six review files.

## Gates on this branch

`npm run format` (deck only; see open issue 5) · `npm run check` — oxlint clean, tsc clean, vitest
**103 passed** (9 files, 98.48% lines), `validate:deck` "mn-class-d": valid (495 cards),
check-colors ok · `npm run build` — built, PWA precache 98 entries (696.80 KiB) ·
`node scripts/check-overlap.mjs` — 0 cards.
