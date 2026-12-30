# Card review — signs topic, part B (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-signs` (cut from `main` @ `785579c`)
**Scope:** the 55 `signs-*` cards flagged by `scripts/check-overlap.mjs` at a >= 6-word verbatim run
against the June 2026 manual (`.manual/manual-en.md`, printed page = segment index + 2).

## Method

1. Ran `node scripts/check-overlap.mjs --json` on `main` before any edit. Deck total: **169**
   cards flagged. `signs`: **55** of 85.
2. For every flagged card, computed the offending runs field by field (question, answer,
   explanation, each MC option, TF statement) and on the field-joined string, to see which fields
   carried the overlap — including runs that span a field boundary (e.g. the end of one option into
   the next, or answer into explanation — those still count because the checker concatenates).
3. Rewrote the overlapping text in my own wording, longest run first (21 words down to 6). Facts,
   `cite.page`, `quiz.correct`, option count, TF truth values and all `sign` objects were left
   unchanged; each rewrite was checked against the cited page text.
4. Re-ran the checker after each pass until only boundary artifacts were left, then fixed those by
   rewording the adjoining field.
5. Re-ran `node scripts/check-overlap.mjs` (default `--min 6`) and confirmed **0 `signs-*` cards**.
6. Re-checked the rewritten cards listed below against the cited manual page text.

## Count table

| Run length | `signs` cards before | after |
|---|---|---|
| 18+ words | 1 | 0 |
| 14–17 | 4 | 0 |
| 12–13 | 7 | 0 |
| 10–11 | 10 | 0 |
| 8–9 | 10 | 0 |
| 6–7 | 23 | 0 |
| **signs total** | **55** | **0** |

Deck-wide (`check-overlap.mjs`, `--min 6`): **169 → 114** flagged cards.
By topic after this branch: `speed-lanes-intersections` 46, `school-bus-emergency-pedestrians` 39,
`impaired-driving` 10, `conditions-freeways` 7, `licensing` 6, `vehicle-equipment` 3,
`emergencies` 2, `privileges` 1, `signs` **0**. (The other topics are out of scope for this run.)

Cards edited: **55**, all `signs-*`; no card outside the topic was touched (verified by diffing the
deck against `HEAD`: id/topic/kind/cite/tags/sign/quiz type/`quiz.correct`/TF `answer` all
unchanged, 4 distinct options on every MC card, all lengths under the 200/160/400 caps, deck
questions unique).

## Sample re-checked against the cited page (13 cards)

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `signs-087` | 71 | "officer raises an open palm toward the car and sounds one long whistle blast" | agrees — p.71 "holding up one hand with the palm facing the vehicle and giving a long blast on the whistle" |
| `signs-030` | 62 | "moving off a one-way street onto a road with two-way traffic. Keep right." | agrees — p.62 Two-way Traffic Ahead |
| `signs-067` | 66 | "respond the same way you would to a STOP sign … let those who arrived first go" | agrees — p.66 flashing red = stop sign; TF statement still true |
| `signs-073` | 67 | "Do not start out … halfway through should keep going at a normal pace" | agrees — p.67 flashing Don't Walk; removed the unsupported "light is about to change" claim |
| `signs-044` | 58 | "Give way to cars that are already circling, then travel counterclockwise" | wording fine; yield rule rests on the roundabout figure/standard practice, not p.58 body text (see open issues) |
| `signs-036` | 63 | "significant downhill grade … check that your brakes work properly" | agrees — p.63 Steep Hill; dropped the extra "lower gears" advice |
| `signs-060` | 56 | explanation now names the shapes-chart figure: round yellow advance-warning sign with black X and RR | agrees with the p.56 shape chart (figure caption lost in extraction — stated in the card, see below) |
| `signs-084` | 69 | "When your edge of the center pair is solid yellow, you cannot pass …" | agrees — p.69 yellow-line rules |
| `signs-051` | 56 | "Orange and black signs mark construction and maintenance work zones" | agrees — p.56 "Orange: Warns and controls in construction zones"; the $300 fine sentence was removed (it lives on p.64, not p.56) |
| `signs-014` | 58 | "Cars in this lane may move only the way the arrow points" | agrees — p.58 One Way |
| `signs-022` | 60 | "Give them priority at intersections and crosswalks" | agrees — p.60 Pedestrian Crossing; dropped "marked or unmarked" which the page does not state |
| `signs-078` | 68 | "Lights on highway on-ramps that regulate the pace of merging" | agrees — p.68 freeway ramp meters |
| `signs-032` | 62 | "opposing lanes share one road without a median separating them" | agrees — p.62 Divided Highway Ends |

Facts unchanged in each case; no number, threshold, distance or fine was altered by the rewrite.

## Allow-list

**None.** No run was kept: every flagged `signs-*` card was rewritten to zero runs, so no proper
noun, statute name or legal term of art needed to stay. (The 5-word phrase "come to a complete stop"
survives in several places but is below the 6-word threshold.)

## Open issues

1. **`signs-060` (circle = railroad crossing) rests on a figure.** The p.56 shapes chart lists the
   circle shape but the caption identifying it as the round advance-warning sign was lost in text
   extraction; the body text only says the X-shaped crossbuck marks a crossing (p.59–60). Per the
   audit instruction the explanation now states the fact comes from the round yellow
   advance-warning sign with a black X and RR shown in the shapes chart on that page. A human
   should confirm against the printed p.56 figure if figure-resting facts are to be allowed at all.
2. **`signs-044` cite support (pre-existing, not an overlap issue).** The answer's yield-to-circulating
   rule is not stated in the p.58 Roundabout body text (which covers lane selection); it comes from
   the roundabout figure/standard practice. Rewrite kept the fact and the cite as instructed; flagging
   for a cite change or card retirement outside this blocker.
3. **`signs-051` cite narrowing (pre-existing).** Card cites p.56, which supports "orange =
   construction", not the 300-dollar work-zone fine (p.64). The fine sentence was removed from the
   explanation so the card is fully supported by its cite; `signs-042` and `signs-043` on p.64 keep
   the fine.
4. **`scripts/check-overlap.mjs` is not `oxfmt write` clean on `main`.** `npm run format` wraps one
   long line in it (3-line diff); that change was reverted so this branch touches only the deck JSON
   and this review. (`oxfmt check` / `npm run format:check` still exits 0 on it.) Fix it in a
   separate formatting commit.
5. **Other topics still overlap:** 114 cards across 8 topics remain at >= 6 words; they are the next
   B1 runs. `validate:deck` does not yet enforce the 6-gram rule (needs a committed n-gram hash
   list).

## Gates on this branch

`npm run format` (deck only; see open issue 4) · `npm run check` — lint, typecheck, vitest
(103 tests passed, 98.48% lines), `validate:deck` ("mn-class-d": valid, 495 cards), check-colors ok
· `npm run build` — built, PWA precache 98 entries.
