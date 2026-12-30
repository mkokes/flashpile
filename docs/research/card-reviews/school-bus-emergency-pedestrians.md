# Card review — school-bus-emergency-pedestrians topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-schoolbus` (cut from `main` @ `ef6c772`)
**Scope:** the 39 `school-bus-emergency-pedestrians-*` cards flagged by `scripts/check-overlap.mjs`
at a >= 6-word verbatim run against the June 2026 manual (`.manual/manual-en.md`, 106
`---`-separated segments, git-ignored).

## Method

1. Ran `node scripts/check-overlap.mjs --json` on `main` before any edit. Deck total: **68**
   cards flagged. `school-bus-emergency-pedestrians`: **39** of 45.
2. Ran `--min 10` first to take the long runs: 15 of the 39 are 10 words or longer (2 at 18
   words, 4 at 14–17, 4 at 12–13, 5 at 10–11).
3. Wrote a field-level reporter using the checker's own tokenizer and threshold (lowercase,
   apostrophes kept, everything else split; manual 6-gram set) that reports the offending run
   for each field (question, answer, explanation, each MC option index, TF statement) **and**
   for the joined card text the checker tests, because the script concatenates fields and runs
   can span a boundary (answer–explanation, question tail–answer). Several flagged cards were
   boundary-only runs (`-014`, `-021`, `-042`, `-045`).
4. Rewrote the overlapping fields in my own wording, longest run first (18 words down to 6).
   Only fields that carried a run (or the adjoining field in a boundary run) were touched; each
   rewrite was checked against the cited page text. Facts, `cite.page`, `quiz.correct`, option
   count, TF truth values, `id`, `topic`, `kind`, `cite`, `tags` and `quiz.type` were left
   unchanged.
5. Re-ran the checker and the field reporter after the first pass: 5 cards still had a 6–7-word
   run (`-003` statement "flashing red lights on a school bus", `-022` "to transit and metro
   mobility buses", `-026` statement "stay at least 500 feet back", `-031` answer "the right
   shoulder as soon as", `-045` question-to-answer boundary "in a no passing zone when"); each
   adjoining field was reworded again.
6. Re-ran `node scripts/check-overlap.mjs --json`: **0 `school-bus-emergency-pedestrians-*`
   cards**; deck total **29** (other topics only).
7. Ran a verifier diffing the deck against `ef6c772` card by card: exactly **39** changed, all in
   the topic; id/topic/kind/cite/tags/quiz.type/`quiz.correct`/TF `answer` identical; 4 distinct
   options on every MC card; question <= 200, answer <= 160, explanation <= 400 (deck maxima
   142 / 156 / 313); deck questions unique after normalising; no markup characters; 495 cards.
8. Re-checked the sample below against the cited page text.

## Count table

| Run length | `school-bus-emergency-pedestrians` before | after |
|---|---|---|
| 18+ words | 2 | 0 |
| 14–17 | 4 | 0 |
| 12–13 | 4 | 0 |
| 10–11 | 5 | 0 |
| 8–9 | 6 | 0 |
| 6–7 | 18 | 0 |
| **topic total** | **39** | **0** |

Deck-wide (`check-overlap.mjs`, default `--min 6`): **68 → 29** flagged cards.
By topic after this branch: `impaired-driving` 10, `conditions-freeways` 7, `licensing` 6,
`vehicle-equipment` 3, `emergencies` 2, `privileges` 1, `school-bus-emergency-pedestrians`
**0**, `speed-lanes-intersections` **0**, `signs` **0**. (The other topics are out of scope for
this run.)

Cards edited: **39**, all `school-bus-emergency-pedestrians-*`; 75 fields in total; nothing else
in the deck changed.

**Commits (chunks):** `e8eb028` cards 002–017 (13) · `9fcfdc9` cards 018–032 (15) ·
`5279647` cards 033–045 (11) · `634e89a` `-026` explanation wording (emergency units, not
vehicles).

## Sample re-checked against the cited page (15 cards, every >= 10-word run)

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-017` | 43 | "That you know the rule about halting for a school bus and understand what happens if you break it"; explanation adds that signing the application certifies the school bus stop law | agrees — p.43 "must certify, by signing the application, that you understand the requirement to stop for a school bus and are aware of the penalties" |
| `-028` | 44 | "Operating or halting a car in a manner that puts people's lives, safety, or property at risk" | agrees — p.44 careless driving definition (endangers lives/safety of people or property) |
| `-044` | 48 | "A gap of 3 feet or more from your car's side to the rider"; "You may cross the center line… even where passing is otherwise barred, provided conditions are safe" | agrees — p.48 "at least 3 feet between the side of your car and the bicyclist", "even in a no passing zone, when it is safe to do so" |
| `-022` | 43 | "drivers in the right lane have to give way when transit and Metro Mobility buses pull out from a stop or shoulder"; school bus signaling left after loading or unloading | agrees — p.43 transit/metro mobility bullet + "must use the left turn signal to indicate intent" |
| `-019` | 43 | Q "You are turning left at a junction. Whose vehicle must you yield to?"; A "already in the junction or near enough to be a crash risk"; statement "give way to approaching vehicles that are near enough to be a danger" | agrees — p.43 left-turn bullet (in the intersection or close enough to pose a risk of a crash) |
| `-033` | 45 | "mention the gun and where it sits"; "the officer is allowed to hold onto it until the stop ends"; "Never reach toward the gun" | agrees — p.45 firearm bullets (inform them… where it is located; officer may take possession until the interaction is complete; do not reach for the firearm) |
| `-014` | 43 | "halt for student safety patrol members, and for adult crossing guards holding a stop sign or flag"; "Driving past a column of children in the roadway is a misdemeanor, even when no patrol is present"; "A repeat offense in twelve months is a gross misdemeanor" | agrees — p.43 school safety patrol paragraph |
| `-023` | 44 | "On a two-way street, haul over to the right and halt. On a one-way street, pick the closer edge"; "clear the junction before stopping"; "Stay put until every emergency vehicle has gone by"; opt0 "Move to the closer edge, then halt" | agrees — p.44 yield-to-emergency-vehicles paragraph |
| `-038` | 47 | A "Passing a car that stopped to let someone on foot cross is against the law"; explanation "Its driver may see someone on foot that you cannot" | agrees — p.47 "It is illegal to pass a vehicle that has stopped for a pedestrian" |
| `-043` | 48 | A "parking where allowed, going onto or coming off the road, or getting ready to turn after giving way to cyclists"; explanation "check that it is safe, signal, yield to any approaching cyclists, then slide into the lane ahead of the turn" | agrees — p.48 bicycle-lanes paragraph |
| `-026` | 44 | "Only emergency units on official business may trail a fire engine within 500 feet while it responds to a call"; "never drive across an unprotected fire hose unless a police officer or fire official tells you to"; statement "keep at least 500 feet behind it" | agrees — p.44 following firefighting vehicles (500 feet; hose only when directed by an officer or fire department official) |
| `-032` | 45 | A "Rest them on the wheel where the officer can see them"; explanation "If your documents are out of reach, say where they are before you move to get them" | agrees — p.45 "Keep your hands on the steering wheel so they are easily visible"; "tell the officer where they are located before reaching for them" |
| `-003` | 42 | statement "A bus with red lights flashing means you must stop, even when the stop arm does not extend" | agrees in substance — p.42 makes flashing red lights the trigger; the stop-arm wording is not in the page text (see open issues) |
| `-021` | 43 | Q "leaving a private driveway or alley to go onto a public street"; explanation "Stop short of any sidewalk or crosswalk"; statement "halt and give way to people on foot and to traffic" | agrees — p.41 "Before entering a road from an alley, private driveway, parking lot or parking ramp. Always stop before crossing a sidewalk or crosswalk"; p.43 private road/driveway bullet |
| `-031` | 45 | A "switch on your turn signal, and move onto the right shoulder at the first safe chance"; explanation "On a multi-lane road where you are nearer the left shoulder and a whole lane is free, you may go left instead" | agrees — p.45 "Slow down and activate your turn signal"; "if on a multi-lane road and closer to the left shoulder, move to the left shoulder if there is a full lane to park" |

Facts unchanged in each case; no number, distance, fine, duration or truth value was altered by
the rewrite.

## Allow-list

**None.** Zero runs were kept: every flagged card was rewritten to zero >= 6-word runs, so no
proper noun or legal term of art had to be preserved at that length. Terms that remain in the
topic's text but sit below the threshold and are unavoidable: `Minnesota`, `Metro Mobility`,
`Move Over Law`, `school safety patrol`, `school bus flagger`, `gross misdemeanor`, `BOTH`
(emphasis kept from the original card).

## Open issues

1. **Page-index formula in the audit brief is offset.** The brief says printed page = 0-based
   segment index + 2; the mapping that matches the page text and every card's cite in
   `.manual/manual-en.md` is **segment index = printed page + 2** (e.g. p.41 Chapter 4 is seg 43).
   Page text for this review was taken with segment = page + 2.
2. **`-003` stop-arm detail is an inference (pre-existing, not an overlap issue).** p.42 makes the
   flashing red lights the trigger and never mentions the stop arm; the card's question and
   statement assume the arm can fail while the lights still flash. The rewrite kept the fact; a
   fact pass should confirm it is supportable or drop the arm clause.
3. **`-007` says "amber lights" while p.41 calls them "flashing yellow lights" (pre-existing).**
   Same signal, kept as written; not an overlap issue.
4. **`-011` undivided multilane fact rests on the p.42 figure (pre-existing).** The "Multilane
   non-divided" 20 FT diagram carries the all-lanes-stop rule; body text only states the divided
   exception. Unchanged by this run.
5. **`-009` explanation says "your license is suspended" for "lose your driving privileges"
   (pre-existing).** Slightly narrower wording than p.42; kept.
6. **`scripts/check-overlap.mjs` is still not `oxfmt write` clean on `main`.** `npm run format`
   wraps one long line in it; reverted each time so this branch touches only the deck JSON and
   this review (`format:check` exits 0).
7. **Other topics still overlap:** 29 cards across 6 topics remain at >= 6 words; they are the
   next B1 runs. `validate:deck` still does not enforce the 6-gram rule.

## Gates on this branch

`npm run format` (deck only; see open issue 6) · `npm run check` — oxlint clean, tsc clean, vitest
**103 passed** (9 files, 98.48% lines), `validate:deck` "mn-class-d": valid (495 cards),
check-colors ok · `npm run build` — built, PWA precache 98 entries (696.98 KiB).
