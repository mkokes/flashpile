# Flashpile — final audit 3 (FP-10, targeted re-audit)

**Date:** 2026-12-30 · **Auditor:** Rev (profile `rev`) · **Scope:** local `main` @ `762da72` (branch `fix/audit2`, 5 commits on top of `67ed008`)
**Previous round:** `docs/reviews/2026-12-30-final-audit-2.md` (verdict CHANGES REQUESTED: A1 + a2–a6, a8, n1, n6)
**Mode:** review only — no app code was changed. One temporary jsdom probe test was written, run and deleted (`git status` clean afterwards).

## Verdict: **APPROVED WITH NITS**

The Major is closed and every minor and nit named in round 2 is fixed in code and, where it is behaviour, covered by a test. No Blocker, no Major, no security finding. What remains are five nits, listed in §3; none changes behaviour or blocks a release.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 0 |
| Minor | 0 |
| Nit | 5 |

---

## 1. Item table

| Item | Status | Evidence |
|---|---|---|
| **A1** quiz keyboard access | **PASS** | `src/routes/Quiz.tsx:678` — roving tabindex falls back to index 0 when `selected === null` (`:708`, `:724` for True/False). `:410` computes `isRadio` from the target's role; the old blanket `HTMLButtonElement` return is gone. `:416` handles `1`–`4` before any target check, so it works while a button holds focus. `:433` / `:464` — `Enter` submits when the target is a radio and a selection exists, defers to native buttons otherwise, and submits on a non-button, non-input target. `:421` — ←/↑/→/↓ move selection and focus (clamped at both ends). Test: `src/routes/__tests__/Quiz.test.tsx` "lets the keyboard enter the group and answer 1-4 + Enter" presses `2`, then `ArrowRight`, then `Enter` and reaches "See results". See §2 for my own reproduction. |
| **a2** queue leak in `restart()` / `init()` | **PASS** | `src/routes/Study.tsx:257-258` — `restart()` persists `queue` / `cursor` only when `mode === "normal"`. `:133-134` — `init()` keeps the stored normal `meta.queue` / `meta.cursor` for a learning or ids pass instead of clearing them. `persistCursor` still returns for non-normal modes (`:154`). The M2 leak is closed on all three paths. See nit N3 for one asymmetry. |
| **a3** `tú` in `es.ts`, glossary scope | **PASS** | `src/i18n/es.ts:21` — "Su mazo está listo cuando usted lo esté." Zero occurrences of `tú` in `es.ts` (grep). `scripts/check-glossary.mts:9` imports `es`; `:109-119` runs every `BANNED` pattern over each catalog value. Gate passes. See nit N2 for informal verb forms the glossary has no rule for. |
| **a4** PLAN §11 / D13 / i18n link / phantom files / FREEZE_SHA | **PASS** | `docs/PLAN.md:412` — "languages other than English" removed from out-of-scope, Spanish stated as in scope with a link to `docs/plans/i18n.md`. `:432` — D13 row added. `Timer.tsx` and `extract-manual.mjs` removed from the file tree (`:43`, `:57`). `docs/i18n/README.md:11-13` — "Freeze rule" / `FREEZE_SHA` placeholder replaced by a "Staleness gate" note naming `sourceHash` / `overlay-stale`. One stale mention remains — nit N1. |
| **a5** page formula in two review files | **PASS** | `docs/research/card-reviews/cyclists-motorcycles-trucks-rails.md:5` and `parking-passengers.md:5` — now "printed page p = 0-based segment index − 2; segment = p + 2", matching the other ten. Both carry a note at `:9` that they are a 4-card orchestrator spot-check, not a card-by-card read. Formula re-derived here: `.manual/manual-en.md` split on `---` puts "Chapter 4: Sharing the road" at segment 43 and "Flashing red lights" at segment 44, i.e. p.42 — the same anchor round 2 used. |
| **a6** `check:overlap` enforcement | **PASS** | `package.json:21` — `check:overlap` runs `scripts/run-overlap.mjs`; `:22` appends it to `check`. Wrapper maps exit 2 (manual text missing) to exit 0 with a notice, passes 0 and 1 through, and fails on a spawn error. Verified: `MANUAL_TEXT=/nonexistent` → script exit 2, wrapper exit 0 + skip notice; normal run → exit 0. `README.md:39-40` lists both commands. CI runs `npm run check`, so it is wired in. See nit N4 for what that means in CI. |
| **a8** history `topicId` + full-phase Quiz test | **PASS** | `src/routes/Quiz.tsx:49` — `perTopic: { topicId: string; … }[]`; written at `:242` and `:371` from `r.topic`, the kernel's topic id. Test "stores per-topic ids (locale-independent), not display names" asserts `topicId === "licensing"`. Test "drives answer → feedback → results without a hook-order crash" renders setup → running → feedback → results with a mocked one-item `drawn`, replacing the setup-only test; the inaccurate "ESLint enforces hooks" comment is gone. |
| **n1** dead message keys | **PASS** | `study.cardsReviewed` and `study.stillLearningWithCount` removed from both `src/i18n/en.ts` and `es.ts`; no references remain in `src/`, `scripts/` or docs outside the two review reports. `i18n.test.ts` key parity and `tsc` both pass. |
| **n6** Citation ES wording | **PASS** | `src/i18n/es.ts:157-158` — "{manual} ({edition}), pág. {page} (numeración del manual en inglés)". `Citation.test.tsx` updated in three places; link target stays the Spanish PDF. |

## 2. A1 reproduction (jsdom, temporary probe, deleted)

Same harness as the new route test (mocked `drawQuiz`, one item). Results:

| Step | Result |
|---|---|
| MC, nothing selected — `tabIndex` of the 4 radios | `[0, -1, -1, -1]` — one tab stop, Tab can enter the group |
| `ArrowDown` from unselected, focus on radio 1 | selects option 1; `activeElement` follows |
| `ArrowLeft` at option 1 | stays on 1 (clamped) |
| `ArrowRight` ×3 | selects option 4; `tabIndex` becomes `[-1, -1, -1, 0]` |
| `4`, then `3` with focus on the **Submit button** | both select; focus moves to the radio |
| `Enter` with focus on the native Submit button | no feedback rendered — handler defers, no double submit |
| `Enter` with no button focused | feedback phase ("See results") |
| True/False, nothing selected — `tabIndex` | `[0, -1]`; `2` selects False (`[-1, 0]`, focus follows); `ArrowUp` toggles back to True; `Enter` reaches feedback |
| Spanish locale, full run | stored `perTopic[0].topicId === "licensing"`; no display name in the JSON |

Compare round 2: `aria-checked` all false, `tabIndex` `-1` ×4, `2` / arrows / `Enter` all dead.

## 3. Leftovers (nits, none blocking)

| ID | Where | What |
|---|---|---|
| N1 | `docs/PLAN.md:379` | The file tree no longer lists `scripts/extract-manual.mjs`, but §"Manual text" still says it "downloads the official PDF". The script does not exist in the repo. `docs/plans/i18n.md:235` also refers to it. |
| N2 | `src/i18n/es.ts:41`, `:118` | The word `tú` is gone, but informal verb forms remain: "Haz un examen", "tus resultados", "Puedes leer". `check-glossary.mts` now scans `es.ts` but has no rule for second-person informal forms, so it would not catch a new one. Add `\bhaz\b`, `\btus\b`, `\bpuedes\b` (etc.) to `BANNED` or leave as-is. |
| N3 | `src/routes/Study.tsx:257-258` vs `:133-134` | `init()` now preserves the stored normal queue when a learning / ids pass is opened, but `restart()` in that same pass writes `queue: undefined`, discarding it. No leak — the M2 direction stays closed — only the "silently discards a half-finished queue" half of a2 is still reachable, via "Study again" rather than via opening the pass. `queue: mode === "normal" ? q : meta.queue` would need `meta` in `restart`'s scope. This is the fix round 2 recommended, so it is not counted against a2. |
| N4 | `.github/workflows/ci.yml` → `npm run check` | In CI the manual text is absent, so `check:overlap` prints the skip notice and exits 0: the B1 gate runs locally only. Acceptable and now documented (`README.md:39`); a hash list of manual 6-grams in the repo would make it enforceable in CI. |
| N5 | `src/routes/__tests__/Quiz.test.tsx` | The line "Tab can enter the group" is followed by a programmatic `focus()`, which asserts nothing about Tab order; the `tabIndex` assertions just above it are what actually carry the guarantee. jsdom cannot press a real Tab. |

Not re-verified this round: a7 (idiom pass, deferred by design) and the round-1 items that round 2 left open.

## 4. Gates (run locally on `762da72`)

| Command | Result |
|---|---|
| `npm run check` | exit 0 — lint, `tsc`, **299 tests / 14 files** (298 at round 2; the expected count for this commit), deck valid, colours ok, glossary ok, overlap 0 |
| `npm run build` | exit 0 — 98 precache entries |
| `node scripts/check-overlap.mjs` | exit 0 — `0 card(s) with a >=6-word verbatim run` |
| `node scripts/run-overlap.mjs` | exit 0 |
| `MANUAL_TEXT=/nonexistent node scripts/run-overlap.mjs` | exit 0 with skip notice (inner script exit 2) |

No secrets, `eval`, `innerHTML` sinks or `any` in the 5-commit diff (301 insertions, 14 files).
