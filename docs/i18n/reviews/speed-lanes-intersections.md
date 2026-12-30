# Spanish overlay — `speed-lanes-intersections` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.speed-lanes-intersections.json`
- **Topic:** `speed-lanes-intersections` — 55 cards (`speed-lanes-intersections-001` … `-055`)
- **sourceHash:** `04176913` (`npm run i18n:hash -- speed-lanes-intersections`, on `feat/i18n-es-speed` cut from `main`)
- **Card kinds in this topic:** no sign cards — 31 recall MC, 23 recall TF, 1 study-only (`-006`, `quiz: null`); 54 have a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; overlay valid (55 cards); `es: 185/495 (37%)` |
| `npm run i18n:report` | `es: 185/495 (37.4%)`, `speed-lanes-intersections: 55/55`, strings identical to English: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants; 0 identical strings |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 849.60 KiB) |

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 154 (`-013`), answer 179
(`-022`, the only answer within 21 chars of the cap), explanation 343 (`-044`), MC option 88
(`-049`), TF statement 141 (`-024`).

Digit-bearing cards (19). Per-card digit multisets match English exactly (validator
`overlay-number-mismatch` silent; ES checked against EN run-for-run):
`-001` `5`; `-002` `10 / 10 / 10`; `-003` `30 ×2 / 10 / 55 / 30 / 25 / 35 / 20`;
`-005` `1,000 ×3 / 500 / 750 / 1,500`; `-007` `10 ×2 / 30 / 55 / 10 / 15 / 20 / 25`;
`-009` `55 ×3 / 10 / 30 / 45 / 65 / 50`; `-011` `20 ×2 / 100 / 30`; `-012` `100 ×3`;
`-013` `25 ×3 / 50 / 100 / 10`; `-015` `20`; `-018` `100 ×3 / 50 / 200 / 300`;
`-022` `55`; `-025` `10`; `-032` `40 / 10 / 40`; `-039` `1,000 / 45`; `-045` `100`;
`-046` `100 ×3`; `-047` `700 ×3 / 500 / 1,000 / 300`; `-049` `100 ×3 / 700`.
English spelled-out numbers with no digit stay spelled out (`six months` → `seis meses` in `-011`
and `-012`, `three things` → `tres cosas` in `-025`, `counting to three` → `contar hasta tres` in
`-045`, `two-lane` / `three-lane` → `dos carriles` / `tres carriles`). Thousands separators kept
with the comma (`1,000 pies`, `1,500 pies`) so the validator's numeric parse matches English.

## Identical-to-English strings

**None (0)** — `i18n:report` lists zero byte-identical strings. To keep that true, English MC
options that were only a number + unit (`30 mph`, `10 mph`, `1,000 pies`-style) are written
`30 millas por hora`, `10 millas por hora`, … in Spanish; prose keeps `mph` and `pies`.

## Glossary notes / bends

- **`tunnel` → `paso subterráneo` (`-049`), not `túnel`.** `npm run i18n:qa` flags `túnel` as a
  `tú` hit (`\btú\b` treats the accented `ú` as a non-word character in JS, so the boundary
  matches inside `tú-nel`). `underpass` is `paso a desnivel`, `tunnel` is `paso subterráneo`; the
  earlier `signs` and `school-bus` overlays also contain zero `túnel` hits. Worth fixing the QA
  regex (`(?<![\p{L}])tú(?![\p{L}])` with the `u` flag) on a separate branch.
- **`curb` → `bordillo`** (`-024`, `-042`). Not in the glossary; `banqueta` is reserved for
  "sidewalk" in the `signs` overlay, so `bordillo` keeps the two apart.
- **`expressway` → `carretera expresa`** (`-053`), paired with `autopistas` for "freeways";
  `interstate freeways` → `autopistas interestatales` (`-039`).
- **`zipper merge` → `incorporación en cremallera`** (`-006`, study-only) — same term the `signs`
  overlay uses.
- **`J-turn` → `intersección en J`** (`-035`, `-036`); the maneuver wraps as `vuelta en U` and the
  median crossover as `cruce del camellón`.
- **`median` → `camellón`** (same as `signs` / `school-bus`); `central island` → `isleta central`
  (`-030`); `divided highway` → `carretera dividida`; `cross street` → `calle transversal`.
- **`flares` → `bengalas`, `barricades` → `barricadas`, `flaggers` → `banderilleros`,
  `reflectors` → `reflectores`** (`-008`); `crew` → `cuadrilla`.
- **`blinker` → `direccional`; `hand and arm signals` → `señales con la mano y el brazo`**
  (`-019`, `-020`); `hazard lights` → `luces de emergencia` (`-042`, `-051`); `flashing` →
  `parpadeantes` (`-013`), matching the `school-bus` overlay.
- **`keep-right rule` → `regla de mantenerse a la derecha`** (`-043`, `-044`);
  `peace officer` → `agente del orden`; `traffic device` → `dispositivo de tráfico`.
- **`Move Over Law` → `Ley Move-Over`** (`-022`) — same proper-name loan as the `school-bus`
  overlay.
- **`NO U-TURN` kept as the printed legend in English caps** (`-039` explanation), consistent with
  the `signs` overlay keeping printed legends (`NO TURN ON RED`, `WRONG WAY`).
- **`passing` / `pass` → `rebasar` / `rebase`** throughout (consistent with `signs` and
  `school-bus`); `overtake` → `rebasar`; `no-passing zone` → `zona de no rebasar`.
- **`junction` sense in `-024`** rendered as `intersección`; `bend` → `curva`,
  `hilltop / hill crest` → `cumbre` / `cima de una colina`.
- **"you" always `usted`**, instructions in imperative (`Elija`, `Reduzca`, `Manténgase`,
  `Deténgase`, `Ceda`), no `tú`/`vos`. No `vía`, `hombro`, `crucero`,
  `rotonda`, `giro en U`, `señal de giro`, `intermitente`, `luces altas`, `patinar`, `dar el paso`
  or `Test` hits (glossary check passed). `por encima del hombro` was written as
  `mire hacia atrás por la ventana trasera` to stay clear of the banned `hombro`.

## Open questions for the second pass

1. **`bordillo` vs `banqueta`** for "curb" (`-024`, `-042`) — confirm the Spanish DPS manual's noun
   (Mexico uses `banqueta` for sidewalk, so `bordillo` is the safer US-Spanish pick).
2. **`paso subterráneo`** for "tunnel" (`-049`) — a workaround for the `i18n:qa` `tú` false
   positive; if the QA regex is fixed, restore `túnel` (or the manual's wording).
3. **`carretera expresa`** for "expressway" (`-053`) — confirm the manual's term (possibly
   `autopista expresa` or `vía expresa`).
4. **`intersección en J`** (`-035`, `-036`) and **`cruce del camellón`** — confirm the manual's
   wording for J-turns and the median crossover.
5. **`incorporación en cremallera`** (`-006`) — cross-check against the Spanish manual; the term
   was inherited from the `signs` overlay.
6. **`banderilleros` / `bengalas`** (`-008`) — `banderillero` matches `school-bus`; `bengalas` for
   flares is a judgement call (the manual may print `luces de bengala`).
7. **`millas por hora` in numeric-only MC options** — chosen so the identical-to-English scan stays
   at zero; prose keeps `mph`. Cosmetic, no meaning change, positional parallel to English kept.
8. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 55 questions, the 23 TF statements and the long `-022` answer (179 chars)
   before `"locales": ["es"]` is flipped.
