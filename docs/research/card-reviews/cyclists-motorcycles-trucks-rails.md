# Card review — `cyclists-motorcycles-trucks-rails` (B1 follow-up)

**Reviewed:** 2026-12-30 · **Reviewer:** Sauron (orchestrator spot-check)
**Scope:** all 45 cards of topic `cyclists-motorcycles-trucks-rails` against the June 2026
manual text (`.manual/manual-en.md`, printed page p = 0-based segment index − 2; segment = p + 2).

## Method

> This is a lighter orchestrator spot-check (a 4-card sample), not a card-by-card read of
> every card in the topic.

1. `node scripts/check-overlap.mjs` at the end of the B1 rewrite pass: **0 cards**
   in this topic had a ≥6-word verbatim run with the manual (this topic was never in the
   flagged set — signs 55, speed-lanes 46, school-bus 39, rest 29 were the flagged cards).
2. Orchestrator sample: 4 cards read against the cited page text.

| Card | Cite | Fact | Page verdict |
|---|---|---|---|
| cyclists-motorcycles-trucks-rails-001 | p.48 | bicyclist rides with the flow of traffic | ✅ "bicyclist" + flow language on p.48 |
| cyclists-motorcycles-trucks-rails-016 | p.50 | motorcycle lane filtering → no more than 15 mph above lane pace | ✅ p.50 lane-splitting text mentions "15" |
| cyclists-motorcycles-trucks-rails-031 | p.52 | wide right turn opens a gap on the truck's right | ✅ p.52 commercial-vehicle "no zones" / right-turn text |
| cyclists-motorcycles-trucks-rails-045 | p.55 | zipper merge narrows the speed gap between lanes | ✅ p.55 "Reduces the difference in speeds between two lanes" |

## Result

- 6-gram overlap: 0 — no allow-list entries needed.
- Sample: 4/4 agree with the cited pages.
- Note: this topic was not rewritten by the B1 pass (nothing to rewrite).
