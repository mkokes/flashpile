# Flashpile — final audit (FP-10)

**Date:** 2026-12-30 · **Auditor:** Rev (profile `rev`) · **Scope:** local `main` @ `cf62eef` (54 commits since scaffold `34e89b0`)
**Spec:** `docs/PLAN.md` §1–§10, `docs/discovery-answers.md`, `docs/research/question-bank-research.md`
**Mode:** review only — no app code was changed. Re-ran the gates locally before reading: `npm run check` (98 tests / 9 files, 98.38 % lines on kernel + validator, deck valid at 495 cards, colour gate ok) and `npm run build` (98 precache entries, 616 kB app chunk / 166 kB gzip) — all green.

## Verdict: **CHANGES REQUESTED**

No security blocker: the app has no HTML injection surface, no secrets, a clean supply chain for a static Pages site, and a service worker that cannot serve stale HTML indefinitely. What blocks sign-off is **content**: the per-topic review gate that PLAN §10 makes a release condition was only ever run for half of one topic, and a full-deck 6-word overlap scan shows 160 cards share verbatim wording with the all-rights-reserved manual (31 of them in runs of 12+ words), while the README and the About page both state that no text is copied. Six code-level Majors are small, mechanical fixes listed below; none of them is a security or data-loss issue.

| Severity | Count | Meaning |
|---|---|---|
| Blocker | 1 | Release condition in the spec unmet; public claim is false |
| Major | 6 | Spec deviation, logic bug, or a11y failure to fix before FP-1 closes |
| Minor | 13 | Should fix; not release-blocking |
| Nit | 16 | Hygiene, dead code, docs |

---

## 1. Findings

### Blocker

| ID | Severity | Where | What | Fix |
|---|---|---|---|---|
| B1 | **Blocker** | `src/data/decks/mn-class-d.json` (160 cards); `README.md:73-78`; `src/routes/About.tsx:29-31`; `docs/research/card-reviews/` | **Verbatim manual wording + review gate not run.** PLAN §10: "Paraphrase only. Zero wording from the manual"; "Accepted = zero factual errors and zero 6-word overlaps"; M4 done means "every topic passed the review gate". Reality: (a) only `signs-a.md` exists — no review file for the other 10 topics or for the rest of `signs`; (b) a 6-gram scan of every card's answer, explanation, question and quiz text against the full manual text finds **160 / 495 cards with ≥ 1 verbatim 6-word run** (80 cards ≥ 8 words, 47 ≥ 10, **31 ≥ 12**); (c) README and About say "No content is copied from the manual", which is untrue as shipped. Longest runs are whole sentences, e.g. `speed-lanes-intersections-033` (19 words), `school-bus-emergency-pedestrians-028` (18, the careless-driving definition), `signs-030` (17), `signs-087` (17), `signs-020` answer = manual sentence "a school or an approved school crosswalk is ahead". By topic: signs 53, speed/lanes 46, school-bus 39, impaired 9, licensing 6, conditions 6, equipment 1. | 1) Rewrite the 31 cards with ≥ 12-word runs and the 16 in the 10–11 word band first; these are sentence copies, not stock phrases. 2) Triage the remaining ~113 (many are unavoidable legal stock phrases such as "accompanied by a parent or guardian" — record an allow-list in the review file rather than forcing awkward rewordings). 3) Run the §10 gate for the 10 unreviewed topics + `signs` B and commit `docs/research/card-reviews/<topic>.md` for each. 4) Until then soften the README/About claim, or add the 6-gram scan to `validate:deck` so the gate is enforced in CI (the manual text is git-ignored, so this needs a local/git-ignored input or a hash list of manual 6-grams). |

### Major

| ID | Severity | Where | What | Fix |
|---|---|---|---|---|
| M1 | Major | `src/routes/Quiz.tsx:268` | `applyKnow(prev, Date.now(), null)` — a correct quiz answer never passes a session id, so `sessionCount` never increments from the quiz (PLAN §4.3 / D4: quiz correctness feeds the same record). A card answered correctly in quizzes only stays `know` forever; only study sessions can retire. | Pass the deck's current session id (`loadMeta(storage, deckId).sessionId`, minting one with `isNewSession` as `Study.tsx:101-102` does) into `applyKnow`. |
| M2 | Major | `src/routes/Study.tsx:106-108`, `145-156` | `persistCursor` saves `queue` for **every** mode, but init resumes `meta.queue` whenever mode is `normal`. Exit a "Still learning" or "Study missed cards" (`?ids=`) pass midway and the next normal study silently resumes that partial pile instead of building a full queue. | Either don't persist `queue`/`cursor` for `learning`/`ids` modes, or store the mode in `SessionMeta` and only resume when it matches. |
| M3 | Major | `src/kernel/session.ts:25-31`; `src/routes/Study.tsx:266` | PLAN §4.2: a new cycle starts "automatically when every card in the deck is retired". Not implemented — `nextStudyQueue` returns `[]`, so Study shows "Session complete / Nothing to review" and the deck is stuck until the user finds "Resurface retired" on the deck page. | In the init effect, if the built queue is empty and every deck card is `retired`, call `resurfaceRetired`, save, and rebuild. |
| M4 | Major | `src/components/Card.tsx:116-139` | Any touch that moves at all (`touchMoved`) and then ends flips the card on `touchend`, including a vertical page scroll over the card (`touch-action: pan-y` still delivers the events). On a phone, scrolling the back face flips the card back to the front. | Only act when the gesture is a real swipe: require `abs(dx) > threshold || abs(dy) > threshold`; for a sub-threshold moved touch do nothing. |
| M5 | Major | `src/routes/Quiz.tsx:466-486`, `492-520`; whole file | **a11y / spec §6:** (a) options are `role="radiogroup"` children that are plain buttons with `aria-pressed` — wrong semantics, should be `role="radio"` + `aria-checked` (or native radios); (b) the documented keyboard map "Enter submit · 1–4 choose an option" is not implemented (no key handler in the route); (c) after **Next** focus falls to `<body>` — only the feedback button has `autoFocus` (`:581`); the first option of each new question should receive focus. | Add `role="radio" aria-checked`, roving tabindex, a keydown handler for 1–4/Enter that ignores events when focus is in a button, and a `useEffect` on `cursor`/`phase` that focuses the first option. |
| M6 | Major | `src/kernel/quiz.ts:187-198`; `src/routes/Quiz.tsx:178-199`, `300-322`, `591-607` | Scoring and the per-topic table are implemented **three times** inline in the route; the kernel `scoreQuiz` is not used by the app, hard-codes `80` instead of `cfg.passPercent`, and takes an `isCorrect` field that is not in its `Answer` type (`:193`). Changing the pass mark in `index.json` would not change the kernel. | Make `scoreQuiz(answers, items, passPercent)` the single implementation (move the per-topic roll-up into the kernel too), call it from the route, and delete the inline copies. |

### Minor

| ID | Severity | Where | What | Fix |
|---|---|---|---|---|
| m1 | Minor | `src/routes/Study.tsx:212-216` | Undo decrements the session counter based on the **previous** record's `lastResult`, not the action being undone. Card was previously "don't know", then sorted "know it", undo → decrements *Don't know* instead of *Know it*. | Store the undone action in `UndoEntry` (`action: "know" \| "dontknow"`) and use it. |
| m2 | Minor | `.github/workflows/ci.yml:1-9` | No `permissions:` block, so the job runs with the repo's default token (possibly read/write) for a job that only needs checkout + artifact upload. Deploy workflow is correct. | Add `permissions: contents: read` at workflow level. |
| m3 | Minor | `scripts/validate-deck.mts:34`; `src/data/validateDeck.ts:281` | Two escape hatches weaken the "validated in CI" contract: any live deck with < 400 cards is auto-treated as a seed (quiz-coverage and pool checks skipped), and the pool check is additionally skipped for a hard-coded deck id. | Drop the `cards.length < 400` heuristic and the `deck.id === "mn-class-d"` clause; make `seedDeck` an explicit CLI flag used only for the seed. |
| m4 | Minor | `src/data/validateDeck.ts:204-225` | PLAN §2.3 rule 4 says the validator enforces the numeric distractor ratio (< 20); it does not. Also unchecked: `mc.correct` ∈ 0..3, `tf.answer` is a boolean, `sign.alt`/`sign.name` non-empty. | Add the four checks with codes (`mc-correct-range`, `tf-answer`, `numeric-options-ratio`, `sign-alt-empty`). |
| m5 | Minor | `src/kernel/storage.ts:17-26` + `Study.tsx:98`, `DeckHome.tsx:36`, `Quiz.tsx:224` | `readJSON` returns any parsed value; a stored literal `null` (or a non-object) is returned as-is and `progress[id]` then throws → error boundary. | In `readJSON`, fall back when the parse yields `null` or a non-object for object-typed reads (or validate shape in `loadProgress`/`loadMeta`). |
| m6 | Minor | `src/routes/Quiz.tsx:165-169` | On timer expiry every unanswered card gets `applyDontKnow`, including retired cards, which are demoted to `learning`. PLAN §5 only says unanswered items are "scored wrong". Expiring at question 5 dumps 35 cards into the Don't know pile. | Product decision: score wrong but only apply `applyDontKnow` to cards that were not `retired` (or make it opt-in). |
| m7 | Minor | `src/kernel/sessionManager.ts:62-65`; `src/routes/DeckHome.tsx:50-60` | "Reset progress" leaves `quizHistory` (the deck page still shows old scores after a reset), and both Reset and Resurface use `window.location.reload()` instead of state. "Resurface retired" is shown even when nothing is retired. | Clear the history key in `resetDeck`; re-read progress via state; hide/disable the button when `retired === 0`. |
| m8 | Minor | `src/components/Card.tsx:160-171` | The clickable card face is a `<div onClick tabIndex=0>` with no `role="button"`; PLAN §6 says "the card itself is a `<button aria-pressed>`". Screen readers announce a plain group and Enter does nothing. | `role="button"` + `aria-pressed={face === "back"}` + `aria-label="Show answer"` on the visible face, and handle Enter/Space on the element (keep the window handler for global keys). |
| m9 | Minor | `src/routes/Quiz.tsx:456`, `643`, `659`; `About.tsx:23`; `DeckHome.tsx:183`; `DeckPicker.tsx:62` | Heading order: Quiz running/feedback/results screens have no `h1` (they jump to `h2`/`h4`); About, DeckHome and DeckPicker go `h1` → `h4`/`h2` skips. | One `h1` per screen (visually hidden "Practice test" is fine) and sequential levels. |
| m10 | Minor | `src/routes/DeckHome.tsx:214-230` | The reset confirm is a bare overlay: no `role="dialog"`, `aria-modal`, focus move, focus trap or Esc. | Use `<dialog>` or add the roles + focus management. |
| m11 | Minor | `src/components/ThemeToggle.tsx:11`, `25`; `src/routes/DeckPicker.tsx:129` | Layering rule (PLAN §1): components never touch `localStorage` directly. `ThemeToggle` does (and under a key outside the `flashpile:v1:` namespace, `flashpile-c-theme`); `DeckPicker` reads a raw storage key and re-implements `loadProgress` + the known count. | Move the theme pref into `kernel/storage.ts` under the namespace; use `loadProgress` in DeckPicker. |
| m12 | Minor | `src/components/SignArt.tsx:12` + `src/routes/Quiz.tsx:454` | `title={name}` renders a tooltip with the sign's name ("Stop") on the quiz's sign items, so a hover/long-press shows the answer. (`alt` describing the legend is per PLAN §2.4 and is a deliberate trade-off.) | Don't pass `name` from the quiz, or render the caption only in study mode. |
| m13 | Minor | Tests — see §5 | One tautological test, one test of unused code, and zero component/route tests while the README advertises "~98 % line coverage" (that figure covers only `kernel/` + validator; `vite.config.ts:59` excludes everything else). | See §5. |

### Nits

| ID | Where | What |
|---|---|---|
| n1 | `README.md:19-21` | Stale: "M1–M3 complete", "91 tests" (actual 98, and M4 is shipped). No Node version stated (CI uses 22; local is 26; `@types/node` is ^26). |
| n2 | `docs/PLAN.md:10`, `:55`, `:340` | Says "~60 sign cards with our own SVG artwork"; the deck has **42** sign cards / 42 SVGs (85 cards in the `signs` topic, 43 of them text-only). Either update the plan or add the missing art. |
| n3 | `docs/PLAN.md:42`, `:58` | Lists `Timer.tsx` and `scripts/extract-manual.mjs`; neither exists. `router.ts` is `router.tsx`. |
| n4 | `README.md:52-55` | Script list omits `add-*-cards.py`, `generate-sign-svgs.py`, `fix-sign-review.py`. |
| n5 | `src/components/IconButton.tsx`, `PileButtons.tsx` | Unused components. `knownCount` (`progress.ts:60`) is unused — the same loop is inlined in `DeckHome.tsx:39-45`, `Study.tsx:357-371` and `DeckPicker.tsx:127-147`. `Session.Snapshot` (`session.ts:10-13`) and `tick` are unused by the app. `noUnusedLocals` cannot see unused exports; consider `knip` or `ts-prune`. |
| n6 | `src/data/quizItem.ts:37` | `originalIndex` duplicates `correct`. |
| n7 | `src/kernel/quiz.ts:188-192`, `:70` | Stale "we accept isCorrect" comment; `rem: _rem` destructure. |
| n8 | `src/kernel/quiz.ts:124-154` | Mix guarantee swaps ignore the learning/unseen/retired weights and perturb the topic allocation; the remainder loop can stop short of `n` for many tiny topics (not reachable with 11 topics / 40 items). |
| n9 | `src/routes/Quiz.tsx:592` | Results "Time" is recomputed from `Date.now()` on every render, so it keeps counting on the results screen; use the `timeMs` saved with the history entry. |
| n10 | `src/routes/Quiz.tsx:161`, `:300`; `DeckHome.tsx:123`, `:165` | `selected: -1 as unknown as number`; no-op comment/ternary; "40 questions" hard-coded instead of `entry.quiz.questionCount`. |
| n11 | `src/routes/Quiz.tsx:404`; `src/App.tsx:48` | Hard-coded `minHeight: "56px"`, `zIndex: 10` — PLAN §1 says components never hard-code a size; the CI gate only covers colours. |
| n12 | `index.html:2`; `src/routes/DeckPicker.tsx:25-31`, `:105` | `data-theme="dark"` is hard-coded with no pre-paint restore, so light-theme users get a dark flash each load (tokens.md suggests an inline script). The hourly `setInterval(r.update)` is never cleared on unmount. The "Refresh to update" button sets `minHeight: auto` (< 44 px). The toast text says "Refresh" but the toast itself is not clickable (comment at `:41` says it is). |
| n13 | `src/App.tsx:32`; `src/router.tsx:32`, `:67` | ErrorBoundary "Try again" re-renders the same failing tree; `decodeURIComponent` throws on a malformed hash (`#/%E0`); `Link` swallows ctrl/cmd-click so "open in new tab" is broken. |
| n14 | `vite.config.ts:39-42`; `public/icons/icon-maskable-512.png` | Maskable icon file is 672×672 but declared `512x512`. |
| n15 | `src/data/decks/index.json` topic `pages` | 10 cards cite pages outside their topic's listed range (e.g. `cyclists-…-001…005` → p.48, range 49–55; `conditions-freeways-044/045` → p.82, range 72–81). Cards are right to cite the fuller page; the index ranges are approximate — say so or widen them. |
| n16 | `package.json:33`; `ci.yml:23`, `:29` | `sharp` is a devDependency for a one-shot icon script; `check:colors` runs twice in CI (inside `check` and again as a step). |

### Verified clean (no finding)

- **Layering:** `kernel/` imports only its own modules plus `type`-only imports from `data/types` — no React, no DOM. All progress/session/prefs/history access goes through `kernel/storage.ts` (exceptions in m11). No `#hex`/`rgb(` in `src/components` or `src/routes`; gate exists and passes.
- **XSS:** no `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `document.write` anywhere in `src/`. Card text is rendered as React text nodes; the validator rejects `<`, `>`, `&`, backticks, `**`, `__`, `[]`, leading `#` and `http` in every text field, and a scan of the deck found none. Sign SVGs are loaded via `<img>` and contain no `<script>`, `<image>`, `href`, event handlers or external URLs; all 42 use `viewBox="0 0 200 200"`; no forbidden slugs in file names.
- **Secrets / repo hygiene:** no credentials in the 54-commit diff; `.env`, `.env.*` and `.manual/` are git-ignored and no such file is tracked.
- **Workflows:** `deploy.yml` has `contents: read` + `pages: write` + `id-token: write`, `environment: github-pages`, a `concurrency` group and no `pull_request` trigger (fork-safe). Actions are pinned to major tags (`checkout@v4`, `setup-node@v4`, `configure-pages@v5`, `upload-*-artifact@v3/v4`, `deploy-pages@v4`) — acceptable per the brief, and Dependabot watches them. No `${{ }}` inside `run:` steps (no script-injection surface). `public/CNAME` ships in `dist/`; `https://flashpile.martykokes.com` returns 200 with the app title.
- **PWA:** `registerType: "prompt"`, `scope: "/"`, `navigateFallback: null` (fine with hash routing), `cleanupOutdatedCaches` on; `index.html` is precached with a revision hash, so a new deploy always produces a new service worker — no indefinitely stale shell. The update prompt lives on the deck picker only, as D9 specifies.
- **Validator vs PLAN §3:** all 20 rule codes present with passing negative tests; deck test loads the real deck with full rules (`deck.test.ts` passes no seed flag). Deck contract holds: 495 cards, all 11 per-topic counts match the index, 326 mc / 167 tf / 2 study-only (99.6 % coverage), 40 % of tf statements are false, every mc `correct` index is 0 (runtime shuffle moves it), 0 sign cards use tf.

## 2. Spec conformance summary

| Spec item | Status | Notes |
|---|---|---|
| §4 state machine, retirement = `correctRecalls ≥ 3` **and** `sessionCount ≥ 2`, Don't know resets streak | ✅ / ⚠️ | `progress.ts:42-58` correct; per-session bump keyed on `sessionId` (`:36-40`). Quiz path never supplies a session id (M1). |
| §4.2 automatic new cycle when all cards retired | ❌ | M3 |
| §4.3 undo restores record + queue position | ✅ / ⚠️ | Works (QA FP-9-15); summary counters wrong (m1). |
| §4.4 keys, 60-minute session gap, reset deletes the two keys | ✅ | `sessionManager.ts:11`, `:34-37`. History key survives reset (m7). |
| §5 40-question stratified draw, ≥ 12 mc / ≥ 12 tf, 80 % pass = 32 | ✅ | `quiz.ts:34-161`; pass mark computed from `index.json` in the route (`Quiz.tsx:123`). |
| §5 timer pure, `Date.now()` deltas, expiry scores unanswered wrong | ✅ | `timerRemaining` is pure; expiry path `Quiz.tsx:143-213` (side effect on retired cards, m6). |
| §5 miss → `applyDontKnow`, correct → `applyKnow`; per-item option shuffle | ✅ | `Quiz.tsx:265-277`, `:232-236`. |
| §2 / §3 schema + validator | ✅ / ⚠️ | Schema matches; four rules missing (m4); escape hatches (m3). |
| §6 keyboard map (Space, ← →, ↑ U, Esc, Enter, 1–4) | ⚠️ | Study keys present; quiz Enter/1–4 absent (M5). Esc ignored while focus is in a button (`Study.tsx:225`). |
| §6 a11y list | ⚠️ | Face swap uses `aria-hidden` + `inert` + focus move + real-content `aria-live` ("Answer: …") ✅; reduced motion ✅ (`base.css:178`); 44 px targets via `--touch-target` ✅; colour never sole signal ✅ (text labels on every state). Radio semantics, focus on phase change, card-as-button, dialog, headings ❌ (M5, m8–m10). |

## 3. Content spot-check

Method: manual text `assets.dps.mn.gov-a7dc483eaa.md`, split on `---`; **printed page p = 0-based segment p + 2** (verified against the TOC: Chapter 3 "Traffic laws" at segment 28 = printed p.26, matching the index range 26–34, and the "31" footer at segment 33). 16 cards: a seeded random sample of 7 recall + 3 sign cards, plus 6 further recall cards chosen to cover DWI/licensing/freeway topics. "6-gram" = shared verbatim 6-word runs between the card's answer + explanation and the **cited** page.

| Card | Cite | Fact supported on cited page? | 6-gram | Note |
|---|---|---|---|---|
| `conditions-freeways-011` | p.73 | ✅ Agree | 0 | "within 1,000 feet of an oncoming vehicle or following … 200 feet" |
| `signs-038` (merging traffic) | p.63 | ✅ Agree | 0 | — |
| `parking-passengers-011` | p.36 | ✅ Agree | 0 | Parallel-parking step 2 |
| `emergencies-027` | p.85 | ✅ Agree | 0 | "Water can hide dips or damage roadways…" |
| `parking-passengers-007` | p.35 | ✅ Agree | 0 | "Parking is not allowed … On any bridge" |
| `emergencies-019` | p.84 | ✅ Agree | 0 | Headlight reflection in deer's eyes; horn; dusk–dawn |
| `cyclists-motorcycles-trucks-rails-036` | p.53 | ✅ Agree | 0 | "shift down before entering the crossing" |
| `signs-020` (school pentagon) | p.60 | ✅ Agree | **8** | Answer is the manual sentence verbatim (B1) |
| `signs-015` (keep right) | p.58 | ✅ Agree | **7** | Answer verbatim (B1) |
| `signs-035` (slippery road) | p.63 | ✅ Agree | 1 | Near-verbatim answer |
| `speed-lanes-intersections-027` | p.30 | ✅ Agree | 0 | "stay in your lane during the turn" |
| `signs-060` (circle → rail crossing) | p.56 | ⚠️ Partial | 0 | p.56 only shows "Circle" beside the rail-crossing figure; the caption was lost in extraction. Fact is correct. |
| `licensing-015` | p.6 | ✅ Agree | 0 | Expired > 1 and < 5 years → written + vision test |
| `conditions-freeways-015` | p.74 | ✅ Agree | 0 | Freeway speed paragraph |
| `impaired-driving-004` (0.16 = aggravated DWI) | p.95 | ❌ **Not supported** | 0 | p.95 mentions 0.16 only as the threshold for the ignition-interlock option; neither "aggravated" nor the classification appears on pp.93–96. The number is right in law, but the citation does not back the claim. Re-cite (p.94 penalties section or a statute) or reword. |
| `impaired-driving-017` | p.94 | ✅ Agree | 0 | Seven-day temporary license |

**Result: 14 / 16 agree, 1 partial (figure-only support), 1 not supported by its citation.** Numbers checked in the sample (1,000 ft / 200 ft, 1–5 years, 7 days, 3 ft) match the manual. No quotation marks, no "the manual says"/"on page N" prose in any of the 495 cards.

Sign artwork: 42 SVG files, one per sign card, all clean (see §1 "Verified clean"). The four near-duplicate sign cards flagged in `card-reviews/signs-a.md` (`signs-013`, `-033`, `-048` and one of `-026/-027`) have been removed or differentiated.

Deck-wide checks (scripted): mc correct option restates the answer on all 326 mc cards; no "all/none of the above"; 20 distractors are textually equal to some *other* card's answer (context-dependent, e.g. "At least 100 feet" for a fire-truck vs school-bus question) — worth a pass in the review gate; tags all lower-kebab, ≤ 4; no empty `alt`/`name`.

## 4. Docs truth

| Claim | Status |
|---|---|
| README "495 cards, 11 topics" | ✅ matches deck + index |
| README commands table | ✅ all 11 scripts exist in `package.json` |
| README live URL | ✅ 200, title "Flashpile" |
| README "91 tests, ~98 % line coverage" | ❌ 98 tests; coverage is kernel + validator only (n1, m13) |
| README / About "No content is copied from the manual" | ❌ B1 |
| PLAN "~60 sign cards with our own SVG artwork" | ❌ 42 (n2) |
| QA reports `docs/qa/2026-12-30-qa.md`, `-rerun.md`, `-rerun2.md` | ✅ exist, and every screenshot they reference is present in `shots*/` |
| PLAN "every topic passed the review gate" | ❌ one file (`signs-a.md`) |

## 5. Tests

98 tests in 9 files pass in ~1 s. They are mostly real behaviour tests: `progress.test.ts` walks the retirement rule through both sessions, `validateDeck.test.ts` has a negative case for every rule code, `quiz.test.ts` covers reproducibility, topic coverage, the two mix-swap paths and short pools, `sessionManager.test.ts` round-trips persistence through a memory backend.

Gaps:

- `quiz.test.ts:305-322` ("FP-9-04: countdown expiry scores unanswered items correctly") is a **tautology** — it asserts properties of array literals it built itself and never touches the expiry code. Delete or replace with a route-level test.
- `scoreQuiz` and `tick` are tested but unused by the app (M6); the route's inline scoring is untested.
- `quizItem.test.ts:43-48` puts its assertions inside `if (result.type === "mc")`, so they pass silently if the branch is not taken.
- **No component or route tests at all.** The bugs in M2, M4, m1 and the M5 a11y gaps are all in untested code. Minimum set to add: `Card` (flip moves focus, hidden face `aria-hidden`/inert, swipe threshold vs scroll), `Quiz` (select → submit → feedback → Next moves focus; expiry path), `Study` (undo counters, resume per mode), `router` (query parsing, malformed hash).
- `storage.test.ts` lacks a "valid JSON, wrong shape" case (m5).

## 6. Follow-ups (not required for release)

1. Content gate for all topics and a CI-enforced overlap check (B1) — the one item that gates release.
2. Add component/route tests (§5) and include `src/routes` + `src/components` in coverage, or drop the coverage number from the README.
3. Consider `knip` in `check` to catch unused exports (n5).
4. Add a `lint` rule or extend `check-colors.mjs` to flag inline `px` literals in components/routes (n11).
5. README: Node version, current test count, full script list; PLAN: correct the sign-card count and remove the two phantom files.
6. Product decision on expiry → Don't know for retired cards (m6), and on whether 40-question "Study missed cards" passes should persist a resumable queue (M2).

---
Auditor scripts (deck statistics, 6-gram overlap, page spot-check) were run from the auditor's scratch directory and are not part of the repo; the overlap counts above are reproducible with the mapping in §3.
