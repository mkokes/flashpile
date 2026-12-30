# Card review — signs topic, part A (sign identification cards)

**Reviewed:** 2026-12-30 · **Reviewer:** Sauron (orchestrator spot-check) · **Branch:** `feat/deck-signs-a` @ `c119f02`
**Scope:** `signs-001` … `signs-048` (48 cards, 45 SVG files) against the June 2026 manual text
(`assets.dps.mn.gov-a7dc483eaa.md`, printed page = segment index + 2).

## Method

1. Every card printed with id / page / sign name / alt; duplicate alts and near-duplicate
   answers flagged by script.
2. Eight cards read in full against the cited page text (signs-007, 013, 023, 024, 033, 046,
   047, 048).
3. Every SVG parsed as XML and grepped for forbidden refs (`<script`, `<image`,
   `href="http`, `@import`, `url(`).

## Result

- **SVGs:** 45/45 well-formed, none with forbidden references; forbidden-artwork slugs absent.
- **Fact accuracy:** spot-checked answers agree with the manual page cited (e.g. p57 "Do Not
  Pass — Marks the beginning of a no-passing zone"; p60 No Passing Zone left side of a
  two-way highway; p61 slow-moving emblem at 30 mph or less).
- **Blocking finding — near-duplicate cards** (the validator only catches identical
  question/explanation strings, so it passed them):

| Pair | Problem | Action |
|---|---|---|
| `signs-013` (Do Not Pass, p57) and `signs-023` (No Passing Zone, p60) | Same yellow pennant art (`NO PASSING ZONE`), same answer ("start of a no-passing zone") | keep **one** (prefer `signs-023`, p60 describes the pennant's placement); retire the other and its SVG |
| `signs-033` (Traffic Signal Ahead) and `signs-046` (Signal Ahead) | Both a yellow diamond with a traffic signal and the word AHEAD | keep **one**; retire the other + SVG |
| `signs-022` (Pedestrian Crossing) and `signs-048` (Yield to Pedestrians) | Both a yellow diamond with a walking figure; same rule | keep **one** (prefer `signs-022`); retire the other + SVG |
| `signs-026` (Side Road) and `signs-027` (T-Intersection Ahead) | Both alts describe a "black T" — check the art is two different MUTCD figures (side road: traffic joins from your right; T-intersection: your road ends) | fix the drawing/alt so they differ, or retire one |
| `signs-016` (No Turn on Red) | alt says "Red circular sign with white text" — MUTCD R10-11 is a white rectangle with red text | align art + alt |

- **Design note:** "Do Not Pass" (p57) in the manual is a text heading; it does not show a
  distinct sign description beyond the same no-passing-zone meaning, so no separate card.
- **Style/voice:** questions are varied and unique, answers are short, explanations carry one
  fact, citations carry edition + page, 4 authored MC options with plausible distractors.

## Follow-ups owned by `@cody`

1. Retire the duplicate cards listed above (ids are never renumbered — just remove the card and
   its unused SVG; if the SVG is kept by the surviving card, keep the file).
2. Fix `signs-026`/`signs-027` art/alt (or retire one) and `signs-016` alt/art.
3. Update `index.json` counts (`signs.cards`, `cardCount`) to match.
4. Part B: add the remaining **text cards** (sign colours, shapes, sign categories, traffic
   signals, lane controls, pavement markings — Chapter 5 pp. 56–71) so the `signs` topic ends at
   **85** cards total, keeping id continuity (`signs-049` …).
   Note: the part-B cards must NOT be sign-image cards; `signs-001..048` (after retirement) are
   the image set.
