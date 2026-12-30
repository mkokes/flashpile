# Card review — licensing topic (FP-10 audit blocker B1: verbatim-overlap rewrite)

**Reviewed:** 2026-12-30 · **Branch:** `feat/content-fix-rest` (cut from `main` @ `470caf9`)
**Scope:** the 6 `licensing-*` cards flagged by `scripts/check-overlap.mjs` at a >= 6-word
verbatim run against the June 2026 manual (`.manual/manual-en.md`, 106 `---` segments).

## Method

1. `node scripts/check-overlap.mjs --json` on `main`: deck **29**, `licensing` **6**.
2. Field-level reporter on the checker's tokenizer to locate the run per field; the flagged
   fields here are mostly TF statements and answers, `-004` also its question.
3. Rewrote the flagged fields only, each checked against the cited page (p.10, 15, 19, 21).
   `quiz.correct`, TF truth values, option sets, cites, ids, tags and `quiz.type` unchanged.
4. Re-ran the checker: **0 `licensing-*` cards**. Verifier: 6 changed cards, caps and
   uniqueness clean, 4 distinct options on every MC card.
5. Sample re-checked against the page text below.

## Count table

| Run length | `licensing` before | after |
|---|---|---|
| 10 words | 2 (`-004`, `-049`) | 0 |
| 9 words | 1 (`-002`) | 0 |
| 7 words | 2 (`-006`, `-039`) | 0 |
| 6 words | 1 (`-008`) | 0 |
| **topic total** | **6** | **0** |

Deck-wide: **29 → 0** flagged cards. Cards edited: **6**.

## Sample re-checked against the cited page

| Card | Page | Rewritten text checked | Verdict |
|---|---|---|---|
| `-002` | 10 | A "No. Only a single written attempt is allowed each day."; stmt "Minnesota limits you to one written knowledge test in a single day." | agrees — p.10 "You may take only one written test per day and must score 80 percent to pass." |
| `-004` | 10 | Q "What happens after you fail the written test twice in a row in Minnesota?"; A "You pay $10 for the third attempt and each one after that." | agrees — p.10 "If you fail two consecutive written tests, a $10 fee is charged for the third and any subsequent tests." |
| `-006` | 15 | A "Just one, unless a parent or guardian rides along." | agrees — p.15 "During the first six months, you may have only one passenger under 20 unless accompanied by a parent or guardian." |
| `-008` | 21 | stmt "A first-time Minnesota license applicant is eligible for fast-track service." | agrees (FALSE) — p.21 "You may not fast track your services when applying for the first time, for enhanced driver's licenses and ID cards, or when upgrading a license." |
| `-039` | 15 | stmt "An unlicensed teen with a conviction for a crash-related moving violation must wait until 18 to get a license." | agrees — p.15 Vanessa's Law unlicensed-teen paragraph ("cannot get a license, instruction permit or provisional license until you are 18") |
| `-049` | 19 | stmt "A new address means you have 30 days to get a duplicate license." | agrees — p.19 "If you change your name or address before your license expires, you must apply for a duplicate license within 30 days." |

All six statements keep their original truth values (one false, five true). No number changed.

## Allow-list

**None.** Zero runs kept. Terms left below threshold: `Minnesota`, `Vanessa's Law`, `DVS`, `$10`,
`30 days`, `18`, `provisional license`, `fast track`.

## Open issues

1. **Page-index formula:** printed page = segment index − 2 (segment = page + 2). p.15 = seg 17.
2. **`-008` explanation** says "DVS rules out first-time applications, enhanced cards and license
   upgrades" — p.21 words it as "You may not fast track your services when applying for the first
   time, for enhanced driver's licenses and ID cards, or when upgrading a license". Consistent;
   untouched.
3. **`-004` distractor "A $25 fee for the third attempt"** stays plausible by design; p.10 says
   $10.
4. **`validate:deck` still does not enforce the 6-gram rule**; `check-overlap.mjs` is local.
5. **`npm run format` still reformats `scripts/check-overlap.mjs`**; reverted.

## Gates on this branch

`npm run format` (deck only) · `npm run check` — 103 tests, 98.48% lines, deck valid (495), colors
ok · `npm run build` ok · `node scripts/check-overlap.mjs` — 0 cards.
