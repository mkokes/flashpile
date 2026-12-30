# Card review — `parking-passengers` (B1 follow-up)

**Reviewed:** 2026-12-30 · **Reviewer:** Sauron (orchestrator spot-check)
**Scope:** all 40 cards of topic `parking-passengers` against the June 2026 manual text
(`.manual/manual-en.md`, printed page p = 0-based segment index − 2; segment = p + 2).

## Method

> This is a lighter orchestrator spot-check (a 4-card sample), not a card-by-card read of
> every card in the topic.

1. `node scripts/check-overlap.mjs` at the end of the B1 rewrite pass: **0 cards**
   in this topic had a ≥6-word verbatim run with the manual (this topic was never in the
   flagged set — signs 55, speed-lanes 46, school-bus 39, rest 29 were the flagged cards).
2. Orchestrator sample: 4 cards read against the cited page text.

| Card | Cite | Fact | Page verdict |
|---|---|---|---|
| parking-passengers-001 | p.35 | no parking within 20 ft of a crosswalk | ✅ "20 feet" + "crosswalk" on p.35 |
| parking-passengers-014 | p.36 | uphill at a curb → wheels away from the curb | ✅ p.36 uphill-wheels text |
| parking-passengers-027 | p.38 | child under 2 → rear-facing seat | ✅ p.38 child-safety-seat text |
| parking-passengers-040 | p.40 | $275 extra fine for a 2nd cell-phone-message conviction | ✅ p.40 "$275" + "message" |

## Result

- 6-gram overlap: 0 — no allow-list entries needed.
- Sample: 4/4 agree with the cited pages.
- Note: this topic was not rewritten by the B1 pass (nothing to rewrite); the other
  per-topic review files record the topic rewrites.
