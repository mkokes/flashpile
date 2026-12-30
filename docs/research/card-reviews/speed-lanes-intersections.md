# Card review — speed-lanes-intersections topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-speed` (cut from `main` @ `a0866d6`)
**Scope:** the 46 `speed-lanes-intersections-*` cards flagged by `scripts/check-overlap.mjs` at a
>= 6-word verbatim run against the June 2026 manual (`.manual/manual-en.md`, git-ignored).

## Method

1. Ran `node scripts/check-overlap.mjs --json` on `main` before any edit. Deck total: **114**
   cards flagged. `speed-lanes-intersections`: **46** of 55.
2. Wrote a field-level reporter with the script's own tokenizer and threshold
   (lowercase, apostrophes kept, everything else split; manual 6-gram set) that reports the run for
   each field (question, answer, explanation, each MC option index, TF statement) **and** for the
   joined card text the script checks, because the script concatenates fields and runs can span a
   boundary (TF statement into answer, question tail into answer). 14 of the 46 runs were
   boundary-only or boundary-extended, so the field list was needed to avoid guessing.
3. Rewrote the overlapping fields in my own wording, longest run first (23 words down to 6). Only
   fields that carried a run (or the adjoining field in a boundary run) were touched; each rewrite
   was checked against the cited page text. Facts, `cite.page`, `quiz.correct`, option count, TF
   truth values, `id`, `topic`, `kind`, `cite`, `tags` and `quiz.type` were left unchanged.
4. Re-ran the field reporter after two edit batches; three cards still had a 6-word run
   (`-036` answer "into the left turn lane in", `-043` question-to-answer boundary "drive in the
   right-hand lane", `-046` statement "move back into the right lane") and were reworded again.
5. Re-ran `node scripts/check-overlap.mjs --json`: **0 `speed-lanes-intersections-*` cards**.
6. Ran a verifier diffing the deck against `HEAD` card by card: exactly 46 changed, all in the
   topic; id/topic/kind/cite/tags/sign/quiz.type/`quiz.correct`/TF `answer` identical; 4 distinct
   options on every MC card; question <= 200, answer <= 160, explanation <= 400; deck questions
   unique after normalising; no markup characters.
7. Re-checked the sample below against the cited page text.

## Count table

| Run length | `speed-lanes-intersections` before | after |
|---|---|---|
| 18+ words | 3 | 0 |
| 14–17 | 7 | 0 |
| 12–13 | 0 | 0 |
| 10–11 | 5 | 0 |
| 8–9 | 13 | 0 |
| 6–7 | 18 | 0 |
| **topic total** | **46** | **0** |

Deck-wide (`check-overlap.mjs`, default `--min 6`): **114 → 68** flagged cards.
By topic after this branch: `school-bus-emergency-pedestrians` 39, `impaired-driving` 10,
`conditions-freeways` 7, `licensing` 6, `vehicle-equipment` 3, `emergencies` 2, `privileges` 1,
`speed-lanes-intersections` **0**, `signs` **0**. (The other topics are out of scope for this run.)

Cards edited: **46**, all `speed-lanes-intersections-*`; nothing else in the deck changed.

**Commits (chunks):** `b191fed` cards 001–026 (21) · `c4b173d` cards 028–043 (14) ·
`c949963` cards 045–055 (11).

## Sample re-checked against the cited page (16 cards)

Longest-run cards and every sample with a digit, checked against the manual page that supports the
card's cite.

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-005` | 33 | "off limits near hilltops and on bends where a driver 1,000 feet off cannot spot you" | agrees — p.33 "illegal near the tops of hills and on curves where other drivers cannot see you from 1,000 feet away" |
| `-007` | 26 | "30 mph inside cities and towns, and 55 mph anywhere the list does not name" | agrees — p.26 default list (10 alleys, 30 urban/town, 55 everything not listed) |
| `-011` | 27 | "Going 20 mph or more above the limit brings surcharges"; "Above 100 mph, the state takes your license away for a minimum of six months" | agrees — p.27 "Additional fines apply if you drive 20 mph or more over the limit"; "revoked for at least six months" |
| `-012` | 27 | "You lose your license for a minimum of six months" + TF true | agrees — p.27 over-100-mph revocation |
| `-013` | 27 | "slow down as you go by an emergency vehicle stopped with its lights flashing"; "$25 or more" surcharge | agrees — p.27 stopped emergency vehicle and "at least $25" surcharge |
| `-014` | 26 | Q "enter an intersection too fast", A "You forfeit the right-of-way" | agrees — p.26 unlawful speed loses the right-of-way privilege |
| `-018` | 27 | "signaling at least 100 feet before making a turn or lane change. Keep your blinker going for the whole turn or lane change." | agrees — p.27 "at least 100 feet before turning… until you have completed the turn or lane change" |
| `-024` | 28 | "Pull into the junction until you line up with the curb of the cross street. The light may go yellow before you can finish." | agrees — p.28 position in the intersection, "body is even with the curb line", turn may only be possible on yellow |
| `-032` | 30 | "a rig over 40 feet long or more than 10 feet wide"; TF true | agrees — p.30 large-vehicle lane deviation, "longer than 40 feet or wider than 10 feet" |
| `-033` | 30 | "The one on the right gives way to the one on the left, slowing or halting if needed" | agrees — p.30 second bullet under "For large vehicles" |
| `-036` | 32 | "grab the left-turn lane in a single move if the way is clear"; "Coming out of the U-turn, give way to oncoming traffic" | agrees — p.32 J-turn steps 2–3 and "yield to oncoming traffic" at the U-turn |
| `-042` | 33 | Q "moving so slowly on a one-lane road that you become a hazard"; A "Hug the right curb or the right edge of the pavement" | agrees — p.33 right-hand lane travel paragraph |
| `-045` | 34 | "Once the whole car you overtook is visible in your center mirror"; "finish moving back right before an oncoming car gets within 100 feet" | agrees — p.34 passing return rules |
| `-046` | 34 | "Get back onto the right side before any vehicle coming the other way is within 100 feet" | agrees — p.34 same rule |
| `-049` | 34 | "Closer than 100 feet from a junction, underpass, tunnel, or set of tracks" | agrees — p.34 "Do not pass" list |
| `-055` | 35 | "Walk around the car first to look for obstacles, then keep watching through the back window as you reverse" | agrees — p.35 "Before you back up" checklist |

No number, distance, fine, duration or truth value changed in any rewrite.

## Allow-list

**None.** Zero runs were kept: every flagged card reached zero >= 6-word runs, so no proper noun or
legal term of art had to be preserved at that length. Terms that remain in the topic's text but sit
below the threshold and are unavoidable: `Minnesota`, `U-turn`, `J-turn`, `roundabout`, `No Turn on
Red`, `No U-Turn`, `Move Over Law`, `reckless or careless driving` (the last is a statutory phrase
but appears only 4 words long here).

## Open issues

1. **Page-index formula in the audit brief is offset.** The brief says printed page = 0-based
   segment index + 2; in `.manual/manual-en.md` the mapping that matches both the visible page
   footers and every card's cite is **segment index = printed page + 2** (seg 33 carries the footer
   "31"; p.26 is seg 28, "Chapter 3… Speed limits"). Page text for this review was taken with the
   verified segment = page + 2 mapping. Worth correcting in the next B1 brief.
2. **`-002` omits the 55 mph condition (pre-existing, not an overlap issue).** p.26 grants the +10
   mph passing allowance only on two-lane highways posted 55 mph or higher; the answer ("Up to 10
   miles per hour over the posted limit") and the true/false statement state it unconditionally.
   The rewrite kept the existing fact and cite; a follow-up should add the condition or narrow the
   answer.
3. **`-014` explanation adds an at-fault claim (pre-existing).** p.26 says an unlawful-speed
   approach loses the right-of-way privilege; "can be held at fault even if the other driver was
   technically required to yield" is an inference the page does not state. Left as written because
   the explanation carried no overlap and the task was a wording fix; flag for a cite/fact pass.
4. **Two cards cite pages outside the topic range (pre-existing).** `-004` cites p.43 (right-of-way
   and yielding, where the uncontrolled-intersection rule actually is) and one unflagged card cites
   p.54; the index lists the topic as pages 26–34. Cites were kept unchanged as instructed.
5. **`scripts/check-overlap.mjs` is still not `oxfmt write` clean on `main`.** `npm run format`
   wraps one long `findings.push(...)` line in it (same as noted on the signs branch); reverted so
   this branch touches only the deck JSON and this review. `format:check` exits 0.
6. **Other topics still overlap:** 68 cards across 7 topics remain at >= 6 words; they are the next
   B1 runs. `validate:deck` still does not enforce the 6-gram rule.

## Gates on this branch

`npm run format` (deck only; see open issue 5) · `npm run check` — oxlint clean, tsc clean, vitest
**103 passed** (9 files, 98.48% lines), `validate:deck` "mn-class-d": valid (495 cards),
check-colors ok · `npm run build` — built, PWA precache 98 entries (697.25 KiB).
