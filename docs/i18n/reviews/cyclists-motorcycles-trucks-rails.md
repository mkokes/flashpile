# Spanish overlay — `cyclists-motorcycles-trucks-rails` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.cyclists-motorcycles-trucks-rails.json`
- **Topic:** `cyclists-motorcycles-trucks-rails` — 45 cards (`cyclists-motorcycles-trucks-rails-001` … `-045`)
- **sourceHash:** `40675cd5` (`npm run i18n:hash -- cyclists-motorcycles-trucks-rails`, on `feat/i18n-es-cyclists` cut from `main`)
- **Card kinds in this topic:** no sign cards, no study-only cards — 29 `mc`, 16 `tf`; every card carries a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.cyclists-motorcycles-trucks-rails.json: valid (45 cards)`; `es: 325/495 (66%)` |
| `npm run i18n:report` | `es: 325/495 (65.7%)`, `cyclists-motorcycles-trucks-rails: 45/45`, strings identical to English: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants; 0 identical strings |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 942.04 KiB; `index-*.js` 865.98 kB / 228.96 kB gzip) |

First validator run flagged two issues, both fixed before the green run:
`-034` TF statement 155/150 (dropped the leading `Usted`, same facts) and `-039`
`overlay-number-mismatch` (the answer glossed the phone line as `24 horas, los 7 días` while
English states "answered around the clock" in the answer and carries `24/7` only in the
explanation and option 1 — the answer now reads `a toda hora`).

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 147 (`-014`),
answer 164 (`-019`), explanation 350 (`-002`), MC option 117 (`-022`), TF statement 149 (`-034`).
Only `-034` sits within 10 chars of the 150 statement cap.

## Digit-bearing cards (17)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked
against EN run-for-run):

`-009` `30 / 30 / 30 / 15 / 25 / 45`; `-013` `3`; `-014` `25 / 15 / 25 / 15 / 25 / 15 / 15 / 25 / 35 / 10 / 25 / 5`;
`-015` `15`; `-016` `15 / 15 / 25 / 25`; `-020` `20 / 25 / 20 / 25`; `-021` `35 / 35 / 35 / 25`;
`-022` `26,000 / 26,000 / 26,000 / 10,000`; `-023` `100`; `-027` `55 / 130 / 140 / 55 / 130 / 140 / 400 / 130 / 140 / 60 / 70 / 200 / 220 / 300 / 320`;
`-028` `55 / 400 / 400 / 400 / 150 / 250 / 90`; `-032` `20 / 20 / 200 / 20 / 5 / 50 / 100`;
`-033` `10 / 10 / 10 / 10 / 5 / 25`; `-034` `10 / 10`; `-039` `24 / 7 / 24 / 7`;
`-041` `300 / 300 / 300 / 100 / 500 / 1,000`; `-044` `40 / 40 / 40 / 10 / 20 / 60`.

English spelled-out numbers with no digit stay spelled out (`two or three-wheeled` → `de dos o
tres ruedas` in `-019`, `Three to five seconds` → `De tres a cinco segundos` in `-023`,
`three seconds` → `tres segundos` in `-025` option 4). Thousands separators kept with the comma
(`26,000 libras`, `1,000 dólares`). `24/7` in `-039` is spelled out as `24 horas, los 7 días de
la semana` (two runs, `24` and `7`, in the explanation and option 1, matching English).

## Identical-to-English strings

**None (0)** — `i18n:report` lists zero byte-identical strings. The four numeric-only MC option
sets (`-009`, `-027`, `-032`, `-033`) write the unit as Spanish words (`30 millas por hora`,
`De 130 a 140 pies`, `Hasta 20 pies`, `Al menos 10 pies…`) instead of the English `30 mph` /
`130 to 140 feet` forms. The `$` amounts in `-041` use the currency word (`300 dólares agregados…`,
`1,000 dólares agregados…`), the same choice as the `licensing` overlay. `NEV`, `ENS`, `HOV`,
`DVS`, `Clase D` stay as acronyms.

## Glossary notes / bends

- **`zipper merge` → `incorporación en cremallera`** (`-044`, `-045`) — the term the `signs`
  and `speed-lanes-intersections` overlays already use; not a glossary row, no banned variant.
- **`motorcyclist` → `motociclista`**, **`motorcycle` → `motocicleta`**, **`cyclist`/`bicyclist` → `ciclista`**,
  **`bicycle` → `bicicleta`**, **`truck` → `camión`**, **`bus` → `autobús`** (glossary).
- **`railroad crossing` → `cruce de vías del tren`**; bare `vías` (plural) for tracks/rails
  (`sobre los rieles`, `por las otras vías`, `las vías`); **no standalone singular `vía`** anywhere.
- **`lane splitting` → `desplazamiento entre carriles`** (`-014`, `-016`) and **`lane filtering` →
  `filtrar entre carriles` / `filtrado`** (`-015`, `-016`) — kept as two distinct terms so the
  `25 mph` vs `15 mph` contrast in `-016` reads correctly.
- **`headlights` → `faros`** where the English means the lights (`-025` option 3); the
  low-beam / high-beam contrast in `-029`/`-030` uses **`luz baja` / `luz alta`** (singular, the
  manual's usage) rather than `luces altas`, which the glossary bans for "headlights".
- **`shoulder` → `acotamiento`** (`-004`, `-015`, `-045`); **`merging` → `incorporarse`**;
  **`yield` → `ceder el paso`** (`-017`); **`right of way` → `derecho de paso`** (`-018`).
- **`NEV` / `Neighborhood Electric Vehicle` → `Vehículo Eléctrico de Vecindario (NEV)`** —
  acronym kept, `DVS` used for Driver and Vehicle Services as in the `licensing` overlay.
- **`no zones` → `zonas ciegas`** (`-032`); **`cab` → `cabina`**; **`tractor-trailer` →
  `tractocamión`**; **`placards` → `rótulos`** (not `placas`, which the glossary bans for plates);
  **`passenger vans` → `furgonetas de pasajeros`**; **`Emergency Notification System` →
  `Sistema de Notificación de Emergencias`** (`ENS` kept).
- **`work zone` → `zona de obras`** (`-041`); **`flag person` → `persona con bandera`**;
  **`road rage` → `furia al volante`** (`-042`, `-045`); **`merge point` → `punto de unión`**
  (`-043`, matching the `speed-lanes-intersections` overlay).
- **`roadway` → `carretera` / `calzada`**; **`driveway` → `entrada de auto`** (same as the
  `licensing` overlay); **`sidewalk` → `acera`**; **`traffic signal` → `semáforo`**.
- **"you" always `usted`**, instructions in imperative (`Deténgase`/`Mantenga`/`Espere`/
  `Reduzca la marcha`/`No rebase`), no `tú`/`vos`. No `vía`, `hombro`, `crucero`, `rotonda`,
  `giro en U`, `señal de giro`, `intermitente`, `luces altas`, `patinar`, `dar el paso`,
  `Test`, `Cierto`, `Sabido`, `matrícula`, `placas` hits (glossary check passed).

## Open questions for the second pass

1. **`luz baja` / `luz alta` (singular)** in `-029`, `-030` — chosen to stay clear of the banned
   `luces altas`. A native reader should confirm singular reads naturally here; plural
   (`luces bajas`) would be the alternative if the glossary is relaxed.
2. **`desplazamiento entre carriles` vs `filtrar entre carriles`** (`-014`–`-016`) — neither is in
   the glossary or the Spanish manual excerpt retrieved for this run. Both terms are consistent
   within the topic; a reviewer should confirm against the Spanish manual's motorcycle chapter.
3. **`acorralar`** for "crowding" a motorcyclist (`-013` question/answer/explanation/option 1) —
   natural Mexican/US colloquial register; alternatives `no le deje espacio` / `poner en peligro`.
4. **`tractocamión`** (`-027`, `-028`) — US Spanish heavy-truck term; the manual may print
   `camión con remolque` or `combinación de vehículos`.
5. **`furia al volante`** (`-042`, `-045`) — standard rendering of "road rage"; alternative
   `ira en la carretera`.
6. **`Sistema de Notificación de Emergencias` / `cruce a nivel`** (`-039`, `-040`) — confirm the
   manual's wording for "Emergency Notification System" and "grade crossing" (`cruce a nivel`
   used in `-040` explanation only).
7. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 45 questions, the 16 TF statements and the longest strings (`-014`
   question 147, `-019` answer 164, `-002` explanation 350, `-034` statement 149) before
   `"locales": ["es"]` is flipped.
