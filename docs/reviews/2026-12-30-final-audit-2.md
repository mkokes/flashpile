# Flashpile — final audit 2 (FP-10, second round)

**Date:** 2026-12-30 · **Auditor:** Rev (profile `rev`) · **Scope:** local `main` @ `b389508` (46 commits after the first audit's `cf62eef`)
**First audit:** `docs/reviews/2026-12-30-final-audit.md` (verdict CHANGES REQUESTED: B1 + M1–M6)
**Mode:** review only — no app code was changed. Gates re-run locally before reading: `npm run check` exit 0 (lint, tsc, **298 tests / 14 files**, 99.09 % lines on the measured set, deck valid 495 cards, 11/11 overlays valid, es 495/495, glossary ok), `npm run build` ok (index JS 969.20 kB / **256.01 kB gzip**, 98 precache entries), `node scripts/check-overlap.mjs` exit 0.

## Verdict: **CHANGES REQUESTED** (one Major, small)

Everything raised in round 1 is closed or verified fixed (B1, M1–M6; see §2) and the Spanish layer is solid: typed catalogs with key parity enforced by `tsc`, 495/495 overlay coverage, a real validator whose hash and digit checks I reproduced independently, no HTML sink, no `any`, and a Spanish sample that holds up. What blocks a clean approval is one defect **introduced by the M5 fix**: on a quiz question the keyboard can only ever choose option A / True. The fix is a few lines in `Quiz.tsx` (see A1). No security finding.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 1 |
| Minor | 8 |
| Nit | 9 |

---

## 1. Findings

### Major

| ID | Where | What | Fix |
|---|---|---|---|
| **A1** | `src/routes/Quiz.tsx:391`, `:400`, `:407-415`, `:600`, `:630`, `:646` | **Keyboard access to quiz answers regressed.** Three things combine: (a) every option is `tabIndex={selected === i ? 0 : -1}`, so while nothing is selected **all** radios are `tabIndex=-1` and Tab cannot enter the group; (b) the new focus effect moves focus to the first radio 50 ms after each question appears; (c) the key handler returns early for any event whose target is a `button` (`:391`) — which is now always the case, so **1–4 and Enter are dead**, and arrow keys are not implemented. A keyboard-only user is stuck on option A / True; only a pointer can pick B–D. Before the fix the buttons were all tabbable and the digit keys worked. **Reproduced in jsdom** (temporary probe test, removed): `aria-checked` on the 4 MC radios = `false,false,false,false`, `tabIndex` = `-1` ×4; key `2` with focus on the first radio → no selection, no Submit; `ArrowDown` → focus unmoved; `Enter` → no submit; only clicking radio 2 selects it and reveals Submit. | In the key handler, ignore button targets only for `Enter` (a native button already handles its own Enter), not for `1`–`4`; make the roving tabindex fall back to index 0 when `selected === null` (`tabIndex={selected === null ? i === 0 : selected === i ? 0 : -1}`); add ←/↑/→/↓ to move selection + focus within the group. Add a route test that presses `2`, then `Enter`, and asserts feedback appears. |

### Minor

| ID | Where | What | Fix |
|---|---|---|---|
| a2 | `src/routes/Study.tsx:253-259`; `:129-135` | **M2 residual.** `restart()` ("Study again") saves `queue: q, cursor: 0` for **every** mode, so ending a "Still learning" or "Study missed cards" pass via Study again re-creates the M2 leak: the next normal study resumes that partial pile. The other direction: opening a pile pass now writes `queue: undefined`, silently discarding a half-finished normal queue. | `restart`: `queue: mode === "normal" ? q : undefined`. Init: keep the stored normal queue/cursor when `mode !== "normal"` instead of clearing them. |
| a3 | `src/i18n/es.ts:21-22`; `scripts/check-glossary.mts:17-62` | The glossary bans `tú` (use `usted`), but the UI catalog itself uses it: `"Tu mazo está listo cuando tú lo estés."`. `check-glossary` scans only `src/data/decks/overlays/*.json`, so the rule is enforced on card text and not on chrome strings. | Rewrite with usted ("Su mazo está listo cuando usted lo esté"); scan `es.ts` in `check-glossary` too. |
| a4 | `docs/PLAN.md:413`; `:43`, `:58`; `docs/i18n/README.md:17` | **PLAN is stale.** §11 still lists "languages other than English" as out of scope for v1 while a full Spanish deck ships; the plan's own task 24 (`docs/plans/i18n.md:217`) asked for the §11 line and a D13 row — neither exists, and `docs/PLAN.md` has no reference to `docs/plans/i18n.md`. `Timer.tsx` and `extract-manual.mjs` are still listed and still do not exist (round-1 n3). `docs/i18n/README.md` FREEZE_SHA is still the placeholder — the per-topic `sourceHash` gate makes it unnecessary; delete the field or fill it. | One docs commit: §11 line, D13 row, link to the i18n plan, remove the two phantom files, drop FREEZE_SHA. |
| a5 | `docs/research/card-reviews/cyclists-motorcycles-trucks-rails.md:5`, `parking-passengers.md:5`; same two files, Method | Two of the 12 review files state the page formula **inverted** ("printed page = segment index + 2"); the other ten and my own check say printed page = segment − 2 (segment = page + 2). These two reviews are also 3–4-card orchestrator spot-checks rather than card-by-card reads. | Fix the formula; note the lighter method in the file. |
| a6 | `package.json:21-33`; `README.md:38`; `.github/workflows/ci.yml` | `scripts/check-overlap.mjs` — the gate that closes B1 — is **not** in `npm run check`, not in CI and not mentioned in README; it only runs when someone remembers to. Understandable (the manual text is git-ignored), but then the enforcement is a convention. For context, lowering the threshold to 5 words flags 243 cards (stock phrases such as "accompanied by a parent or guardian"), so 6 is a deliberate line, not a natural one. | Add it to `check` with exit 2 (manual missing) treated as skip, document it in the README script table, or commit a hash list of manual 6-grams so CI can run it. |
| a7 | `src/data/decks/mn-class-d.json` (rewritten answers/options) | The B1 rewrites reach 0 overlaps largely by **synonym substitution**: "halt" ×43, "give way" ×26 on 13 cards, "junction" ×11, "off limits" ×5, "the crossing is empty" ×4. Facts survive (§3, 12/12 agree) and nothing changed meaning, but the register is now mixed — British/flat words in answers next to unchanged "stop / yield / intersection" explanations — and some phrasings are not US idiom ("haul over to the right and halt", "clear the junction", "wait until the crossing is empty"). | Not release-blocking. On the next content pass, normalise to "stop / yield / intersection" where that does not re-create a 6-word run. |
| a8 | `src/routes/Quiz.tsx:228-241`, `:357-370`; `src/routes/__tests__/Quiz.test.tsx` | (i) `quizHistory[].perTopic[].topic` stores the **display name** in the locale active when the quiz ended, so a stored label is frozen in one language. (ii) The "hook-order safety" test renders only the setup and not-found phases; it never reaches `feedback → results`, the transition that crashed with React #310, and its comment attributes the guarantee to a Rules-of-Hooks lint rule that I could not find configured in `.oxlintrc.json`. | Store topic ids and localise on display; drive the test through one answer → feedback → Next with a mocked `drawn` of length 1 so results renders. |

### Nits

| ID | Where | What |
|---|---|---|
| n1 | `src/i18n/en.ts:55`, `:58`; `es.ts:58`, `:61` | Dead message keys `study.cardsReviewed`, `study.stillLearningWithCount` (the plural keys are what the routes use); `es.ts:58` carries a literal `{s}` placeholder that nothing fills. |
| n2 | `src/i18n/index.ts:12`, `:18` | `en as unknown as Record<MessageKey, string>` — `en` is already assignable; the casts only hide a future mismatch. |
| n3 | `index.html:9-20` | The pre-paint script re-implements `detectLocale` from `locales.ts`. Acceptable (it must run before the bundle), worth a comment pointing at the source of truth. |
| n4 | `src/routes/Quiz.tsx:578`, `:205` | `(spec as { statement: string }).statement` inside an already-narrowed `tf` branch; `selected: -1 as unknown as number` (round-1 n10). |
| n5 | `src/i18n/es.ts:101` | `"Falladas · {count} pregunta{plural}"` — feminine plural heading over a possibly singular noun. |
| n6 | `src/components/Citation.tsx:449-467` | ES text reads "pág. 23 **del manual en inglés**" but the link opens the Spanish PDF. The About pagination note explains it; the sentence would be clearer as "pág. 23 (numeración del manual en inglés)". |
| n7 | `vite.config.ts:28` | Coverage `include` still lists only `kernel`, `validateDeck`, `quizItem`; `i18n/*`, `overlay.ts`, `validateOverlay.ts` and all routes/components are tested but unmeasured. README's "kernel + validator + data" is honest about that; fine, just unfinished. |
| n8 | `src/routes/Quiz.tsx:233-244` vs `:362-373` | The history push is still written twice (expiry and normal end); M6 moved the maths into the kernel, not this. |
| n9 | `vite.config.ts:25` | PWA manifest `description` is English-only and has no `lang`; `<meta name="description">` is localised at runtime. |

### Verified clean

- **Security / XSS:** no `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval` in `src/`, `scripts/*.m{s,t}s` or `index.html` (grep). Card and overlay text render as React text nodes; `hasMarkup` in `validateOverlay.ts:30-38` rejects `<`, `>`, `&`, backticks, `**`, `__`, `[]`, leading `#` and `http`. External links carry `rel="noopener noreferrer"`. No secrets in the 46-commit diff; `.manual/` still ignored.
- **Types:** no `: any`, `<any>` or `as any` in `src/` or scripts. `es: Record<MessageKey, string>` and `esPlurals: Record<PluralKey,…>` make a missing or extra key a compile error; `i18n.test.ts` additionally asserts parity, non-empty values and placeholder parity per key.
- **Overlay validator (`validateOverlay.ts`), read in full and re-implemented independently:** identity (deck, locale ≠ en, topic, filename), `sourceHash` staleness, id coverage both ways, field presence, markup, length caps, quiz type match, exactly 4 distinct MC options, `correct`/`answer`/`sign.file` forbidden in overlays, sign presence iff `kind === "sign"`, digit-run multiset equality, duplicate questions/explanations, cross-overlay duplicates. My own FNV-1a recomputation matched `sourceHash` for **11/11 topics**, ids matched 11/11, and digit multisets were equal on **495/495** cards. Limits of the digit rule: it compares the whole card, so a number moved between answer and explanation would pass, and spelled-out numbers are not seen.
- **Merge safety:** `mergeCard` (`overlay.ts:375-413`) takes text from the overlay and truth (`correct`, tf `answer`, `sign.file`, `cite`) from English. Truth cannot drift by translation.
- **Storage / SW:** keys stay under `flashpile:v1:` (new `flashpile:v1:locale`, same key the pre-paint script reads); `resetDeck` touches only progress + meta. Precache 98 entries as before; overlays are inlined into the app chunk. Bundle 166 → 256 kB gzip = **+90 kB**, inside the plan's +100 kB ceiling (`docs/plans/i18n.md:21`); the 969 kB raw chunk trips Vite's 500 kB warning only.
- **`<html lang>` / `data-locale`:** pre-paint script sets `es-US` / `es` before first paint for stored or browser-detected Spanish; `I18nProvider.tsx:80-89` keeps both and the meta description in sync afterwards. `<html lang="en" data-theme="dark">` default remains (round-1 n12, unchanged).
- **Colour gate:** `check:colors` passes on 17 files including the new `Citation`/`LocaleToggle`.

---

## 2. Round-1 items — verification

| Item | Status | Evidence |
|---|---|---|
| **B1** verbatim manual wording + review gate | **CLOSED** | `node scripts/check-overlap.mjs` → `0 card(s) with a >=6-word verbatim run`, exit 0 (was 160). `--min 5` → 243 cards, `--min 4` → 438: the 6-word line is where the deck was tuned. 12 review files present under `docs/research/card-reviews/` (signs a + b), 25–121 lines each, each with method, counts and a sample table. Deck diff `cf62eef..b389508`: **170 cards changed** (signs 55, speed/lanes 46, school-bus 39, impaired 11, conditions 7, licensing 6, equipment 3, emergencies 2, privileges 1). Scripted comparison old vs new: `kind`, quiz type, `correct`, tf `answer`, `cite` and `sign.file` unchanged on 169/170; the one signature change is the intended re-cite of `impaired-driving-004` p.95 → p.94. Every mc `correct` is still 0; digit multisets changed on one card only (`signs-051`, which deliberately drops the work-zone fine sentence). |
| **M1** quiz sessionId | **FIXED** | `Quiz.tsx:273-278` loads/mints a session id at start and saves meta; `:321` passes it to `applyKnow`. |
| **M2** queue mode leak | **PARTLY** | `persistCursor` returns for non-normal modes (`Study.tsx:154`), init stores `queue` only for normal (`:133-134`) — the reported paths are closed. One path re-opens it: `restart()` (`:253-259`) → **a2**. |
| **M3** auto new cycle | **FIXED** | `Study.tsx:104-114`: empty normal queue + every card retired → `resurfaceRetired` → save → rebuild. Verified `resurfaceRetired` resets status to `unseen` and `correctRecalls` to 0 while keeping the session stamp. |
| **M4** swipe vs scroll | **FIXED** | `Card.tsx:567-585`: acts only when `|dx| ≥ 60` and `|dx| > |dy|`; vertical scroll drags do nothing. |
| **M5** radio semantics + keys + focus | **PARTLY** | Semantics ✓ (`role="radiogroup"` labelled by the question heading, `role="radio"` + `aria-checked`, MC and TF). Focus on each question ✓. Keys ✗ — see **A1**: the three parts were implemented in a way that cancels each other. |
| **M6** single scoring implementation | **FIXED** | `scoreQuiz(answers, items, passPercent)` and `perTopicBreakdown` in `kernel/quiz.ts:187-238`, called from the route (`:227`, `:356`, `:423`); `isCorrect` field gone from `Answer`; pass mark from `index.json`. Only the history push remains duplicated (n8). |
| Round-1 minors m1–m13 | not in scope; spot-check: m2 (CI `permissions: contents: read`) ✓; m13 tautology replaced by `scoreQuiz` tests ✓; `quizItem.test.ts:43` conditional assertion still present. | — |

## 3. Rewritten cards — sample against the manual

Method: `.manual/manual-en.md` split on `---`; printed page p = segment p + 2 (re-derived this round: `p.42` segment carries the school-bus flashing-red text that `school-bus-emergency-pedestrians-003` cites). Cards chosen across the five rewritten topics plus the two longest runs from round 1 (`speed-…-033`, `school-bus-…-028`). "Keyword on page" = every key term of the card's claim found on the cited page by script; the text was then read.

| Card | Cite | Old → new (answer) | Fact on cited page | Meaning |
|---|---|---|---|---|
| `signs-001` STOP | p.56 | "Come to a complete stop before proceeding." → "Make a full stop, then proceed only when it is safe." | ✓ | held |
| `signs-020` school pentagon | p.58–60 | manual sentence → "You are approaching a school or a designated school crosswalk. Watch for children." | ✓ p.60 | held; "designated" is supported |
| `signs-087` officer signals | p.71 | "holding up one hand with the palm facing the vehicle…" → "raises an open palm toward the car and sounds one long whistle blast" | ✓ p.71 | held |
| `speed-lanes-intersections-033` roundabout, two large vehicles | p.30 | "driver on the right must yield to the vehicle on the left…" → "The one on the right gives way to the one on the left…" | ✓ p.30 | held (19-word run from round 1 gone) |
| `speed-lanes-intersections-005` U-turn sight distance | p.33 | 1,000 ft | ✓ | held; digits equal |
| `speed-lanes-intersections-054` driveway backing | p.34 | tf statement reworded, answer stays `false` | ✓ | held |
| `school-bus-emergency-pedestrians-028` careless driving | p.44 | 18-word definition → "Operating or halting a car in a manner that puts people's lives, safety, or property at risk." | ✓ p.44 | held |
| `school-bus-emergency-pedestrians-023` emergency vehicle on one-way | p.44 | "Pull to the nearest side and stop." → "Move to whichever edge is closest to you, then halt." | ✓ | held |
| `impaired-driving-004` 0.16 | **p.94** (was 95) | question no longer says "aggravated"; explanation now "the manual lists penalties as more severe" | ✓ p.94 | **round-1 citation defect fixed** — claim now matches the page |
| `impaired-driving-003` CDL 0.04 → 24 h out of service | p.95 | answer + option 1 reworded | ✓ p.95 | held |
| `impaired-driving-017` seven-day temporary license | p.94 | "after which the license is revoked" → "after which the revocation starts" | ✓ p.94 | held |
| `licensing-002` one test per day | p.10 | tf statement reworded, answer `true` | ✓ p.10 | held |
| `conditions-freeways-044` stay with the vehicle | p.82 | answer + option 1 reworded | ✓ p.82 | held |
| `vehicle-equipment-014` flashing lights list | p.23 | list order changed in answer and option 1 | ✓ p.23 | held |
| `emergencies-027`, `privileges-020` (unchanged controls) | p.85, p.90 | — | ✓, ✓ | — |

**Result: 14 / 14 agree with the cited page; 0 meaning changes; 0 truth-key changes.** One pre-existing citation gap outside the rewritten set: `school-bus-emergency-pedestrians-003` (p.42) says the rule applies even if the stop arm does not extend; p.42 describes the flashing-red rule and 20 feet but does not mention the arm.

## 4. Spanish sample

Random (seed 7) two cards from each of five topics, one card each from two more. `en ↔ es` read side by side; digit equality is script-checked for all 495 (0 mismatches); no overlay field is byte-identical to English except `conditions-freeways-026` option "Visual" (a false friend left as-is — it means the same in both).

| Card | Topic | Digits | Meaning | Glossary | Note |
|---|---|---|---|---|---|
| `signs-044` roundabout sign | signs | = | held | glorieta, ceder el paso, carril ✓ | — |
| `signs-021` school crossing | signs | = | held | cruce peatonal, letrero ✓ | answer mixes infinitive + imperative ("Estar atento… y prepárese") |
| `speed-lanes-intersections-026` left on red | speed/lanes | = | held | — | — |
| `speed-lanes-intersections-042` slow traffic | speed/lanes | = | held | carril, acotamiento, límite ✓ | "bordillo" is Peninsular; US Spanish would say "cordón"/"acera" |
| `impaired-driving-004` 0.16 | impaired | = | held | DWI ✓ | — |
| `impaired-driving-005` implied consent | impaired | = | held | consentimiento implícito ✓ | — |
| `licensing-035` parent class 40/15 h | licensing | = | held | — | — |
| `licensing-007` lane sharing | licensing | = | held | carril, acotamiento, autopista ✓ | — |
| `vehicle-equipment-012` turn signal | equipment | = | held | direccional ✓ | — |
| `emergencies-038` carbon monoxide | emergencies | = | held | — | — |
| `cyclists-motorcycles-trucks-rails-004` cyclist position | cyclists | = | held | — | — |

**Result: 11 / 11 meaning held, 11 / 11 digits equal, 0 glossary violations in the sample** (and 0 in the overlays per `check-glossary`); `usted` used throughout the cards. Two wording notes, neither blocking.

## 5. QA evidence

| Report | Check | Result |
|---|---|---|
| `docs/qa/2026-12-30-i18n-qa.md` | honest? | ✓ Reports NOT READY with blocker DEF-1 (React #310 on results, both locales), DEF-2 mixed language, DEF-3 topline overlap, DEF-4 subtitle noun; results-screen items recorded as *blocked*, not passed. |
| DEF-1 fix `ceaf58a` vs report | fix matches? | ✓ Report says hooks were declared after early returns and blames `56dfc3c`; the diff moves `rawAnswers`/`quizScore`/`topicNames`/`perTopic`/`missedIds` `useMemo`s above `if (!activeDeck)` (now `Quiz.tsx:418-437`, first return `:439`). All 13 hooks precede the first return. |
| `…-i18n-qa-rerun.md` @ `1e49fb5` | supports all-PASS? | ✓ Four rows with concrete observations (40-question runs EN + ES, expiry path, 36 geometry checks, console/exception arrays empty); three LOW residuals R1–R3 listed with file:line. Not independently re-run in a browser by me; the code paths match what it describes. |
| R1–R3 → `ae14346` | fixed? | ✓ `quizL` (pinned) now drives the topic chip (`:533`), TF labels (`:546`, `:640`, `:656`); feedback and missed-list citations take `locale={quizLocale ?? undefined}` (`:710`, `:808`). |
| `…-qa.md`, `-rerun.md`, `-rerun2.md` | present | ✓ |

## 6. Docs and tests

| Claim | Status |
|---|---|
| README "298 tests, ~98 % line coverage on kernel + validator + data" | ✓ 298 / 14 files; 99.09 % lines on `vite.config.ts` include list. Scope is stated. |
| README "EN+ES … Spanish localization (UI catalog + all 495 card overlays)" | ✓ 128/128 keys, 495/495 cards. |
| README "No content is copied from the manual" | ✓ at the 6-word gate (0 cards); 5-word runs remain on 243 cards (a6). |
| README command table | ✗ omits `i18n:qa` inside `check` and does not mention `check-overlap`. |
| `docs/PLAN.md` | ✗ still says other languages are out of scope (a4); no i18n reference. |
| `docs/qa/*`, `docs/i18n/*`, `docs/plans/i18n.md` | ✓ present. |
| New tests | `overlay.test.ts` 35 (negative case per rule code, including number mismatch and stale hash), `i18n.test.ts`, `I18nProvider.test.tsx`, `Citation.test.tsx`, extended `quiz.test.ts` — real assertions, no new tautologies found. Weak spots: `Quiz.test.tsx` never leaves setup (a8); `quizItem.test.ts:43` still asserts inside `if (result.type === "mc")`. |

## 7. Follow-ups

1. **A1** — quiz keyboard access (Major; closes M5 for real).
2. a2 — `restart()` mode leak; keep a normal queue when a pile pass is opened.
3. a3/a4/a5 — glossary on `es.ts`; PLAN §11 + D13 + phantom files; fix the page formula in two review files.
4. a6 — decide whether `check-overlap` is enforced (`check`/CI) or stays a convention; document it either way.
5. a7 — idiom pass on the rewritten answers when content is next touched.
6. a8 — a Quiz route test that reaches `results`.
7. Round-1 items not re-verified here (m3–m12, n1–n16) remain open as recorded in the first audit.
