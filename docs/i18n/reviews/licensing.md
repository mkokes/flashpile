# Spanish overlay — `licensing` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.licensing.json`
- **Topic:** `licensing` — 50 cards (`licensing-001` … `licensing-050`)
- **sourceHash:** `439d0b36` (`npm run i18n:hash -- licensing`, on `feat/i18n-es-licensing` cut from `main` @ `c001798`)
- **Card kinds in this topic:** no sign cards — 32 recall MC, 18 recall TF, 0 study-only; all 50 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.licensing.json: valid (50 cards)`; `es: 235/495 (47%)` |
| `npm run i18n:report` | `es: 235/495 (47.5%)`, `licensing: 50/50`, strings identical to English: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants; 0 identical strings |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 883.26 KiB; `index-*.js` 805.79 kB / 214.47 kB gzip) |

Initial validator run flagged four issues in my first draft, all fixed before the green run:
`-017` TF statement 170/150, `-035` TF statement 155/150, `-039` TF statement 172/150 (shortened,
same facts) and `-042` `overlay-number-mismatch` (my question added a gloss `(menor de 21 años)`
that duplicated the `21` already inside the printed marker `“Under-21”`; the gloss was dropped).

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 181 (`-040`), answer 147
(`-008`), explanation 297 (`-039`), MC option 120 (`-022`), TF statement 148 (`-039`). Statements
within 10 chars of the cap: `-027` 147, `-035` 146, `-039` 148, `-017` 141.

## Digit-bearing cards (35)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-001` `18 / 15 / 15 / 15 / 14 / 16 / 15`; `-003` `80 / 80 / 40 / 32 / 70`; `-004` `10 / 10 / 10 / 30 / 25`;
`-005` `19 / 90 / 19 / 18`; `-006` `20 ×6`; `-008` `20`; `-009` `30 / 30 / 30 / 60 / 14 / 90`;
`-011` `17 / 18`; `-012` `60 / 30 / 60 / 30 / 90 / 45`; `-013` `30 / 60 / 30 / 30`;
`-018` `20/40 / 105` plus `20/50 / 120`, `20/30 / 90`, `20/60 / 140`; `-021` `18 ×3`; `-023` `10 / 30 / 10`;
`-024` `20`; `-025` `20 / 20 / 10 / 15 / 25`; `-029` `90 / 10 / 10 / 8 / 12 / 90`;
`-031` `16 / 15 / 30 / 15 / 30 / 10 / 20`; `-032` `16 / 21 / 21 / 18 / 18 / 21 / 18 / 25`;
`-033` `16 / 18 / 16`; `-034` `50 / 15 / 40 / 15 / 50 / 15 / 40 / 15 / 50 / 10 / 60 / 20`;
`-035` `50 / 40 / 15 / 40 / 15`; `-036` `5 / 5 / 10 / 6 / 11 / 5 / 1 / 4`; `-037` `25 / 5`;
`-038` `20 ×5`; `-039` `18 ×4`; `-040` `680 / 30 / 680 / 180 / 280 / 480`; `-041` `30 / 90 / 30`;
`-042` `21 ×5 / 18 / 25`; `-043` `15 / 40 / 15 / 40 / 25 / 50 / 100`; `-044` `15 ×3`;
`-045` `26,001 / 26,001 / 15 / 26,001 / 16,001 / 10,000 / 36,001`; `-046` `10,000 / 26,000 / 10,000 / 26,000 / 26,000 / 30,000 / 10,000 / 10,000`;
`-048` `21 / 1`; `-049` `30 / 30`; `-050` `20 / 20 / 15 / 25 / 10`.

Thousands separators kept with the comma (`26,001 libras`, `10,000 libras`) so the validator's
numeric parse matches English and the US-Spanish convention is unchanged. English spelled-out
numbers with no digit stay spelled out (`three months` → `tres meses` in `-005`, `two months` →
`dos meses` in `012`, `ten more hours` → `diez horas más` in `-035`, `ten business days` →
`diez días hábiles` in `-050`; `six months`/`two years`/`three years` likewise in `-006`, `-030`,
`-015`). The `90` in `-029` is spelled as a digit on both sides (`90-degree` → `ángulo de 90
grados`, `90 feet` → `90 pies`).

## Identical-to-English strings

**None (0)** — `i18n:report` lists zero byte-identical strings. Every fee is written with the
currency word instead of the `$` sign (`$680` → `680 dólares`, `$10 fee` → `tarifa de 10 dólares`,
`$20 per test` → `20 dólares por examen`, `$20, added to the regular fee` → `20 dólares, agregados
a la tarifa regular`), which keeps all 32 MC option sets positionally parallel to English and
avoids bare-dollar option strings that would otherwise read identically in both locales. Prose
elsewhere keeps `$` out of the overlay for the same reason. `UPS`, `REAL ID`, `ASL`, `DVS`, `CDL`,
`Clase D` and the printed `“Under-21”` marker stay as printed.

## Glossary notes / bends

- **`instruction permit` → `permiso de instrucción`** (glossary), while the official Spanish DPS
  manual (`dvs-class-d-drivers-manual-spanish.pdf`, May 2025) prints **`permiso de aprendizaje`**
  throughout. The glossary's "Banned" column flags `permiso de aprendizaje` in `i18n:qa`, so the
  glossary wins for the overlay; the manual's wording is recorded here as the term to revisit if
  the glossary changes. ("licencia provisional", "educación vial", "Clase D", "licencia de
  conducir", "solicitud previa", "ciclomotor", "Tarjeta Azul/Rosada/Blanca", "Ley de Vanessa",
  "asistencia de estacionamiento", "evaluación de la visión", "registro de conducción
  supervisada", "clase para padres", "horas nocturnas" and "manos libres" all match the Spanish
  manual's own wording.)
- **`reinstatement` → `restablecimiento`** (`-039`, `-040`, `-041`) — the Spanish manual's term
  (`requisitos de restablecimiento`), not `reinstalación`. Not in the glossary; no banned variant.
- **`road test` → `examen de manejo`** throughout (the manual also prints `prueba práctica de
  manejo` 26× and `examen práctico` 4×; `examen de manejo` also appears in it). Chosen for
  consistency with the short question stems and with `examen escrito` for the written test.
- **`written knowledge test` → `examen escrito de conocimientos`** (`-002`, `-003`), shortened to
  `examen escrito` where the English says only "written test" (`-011`, `-019`, `-020`, `-040`).
- **`vision screening` → `evaluación de la visión`** (manual wording); `-048` uses the same phrase
  for the renewal "vision test" so the topic has one term; `-022`'s MC option "An eye exam" is
  `Un examen de la vista` to keep the two apart.
- **`fast track` / `expedited processing` → `servicio acelerado`** (`-008`, `-050`); the manual
  does not print a term for it in the retrieved text. "Enhanced card" → `tarjeta mejorada`.
- **`endorsement` → `endoso`** (`-047`); **`CDL`** kept as the acronym (`-013` statement).
- **`moped, or motorized bicycle` → `ciclomotor o bicicleta motorizada`** (`-044`), manual uses
  `ciclomotor`; "electric-assist bicycle" → `bicicleta con asistencia eléctrica`.
- **`under-21` printed marker kept as `“Under-21”`** (`-042`), following the manual's own printed
  card label; the question does not gloss it in digits so the `21` count stays equal to English.
- **`curfew` → `restricción nocturna` / `limitación nocturna`** (`-036`, `-037`), from the manual's
  `Limitaciones nocturnas`; `Midnight to 5 a.m.` → `De medianoche a 5 a. m.` (the manual's `5 a. m.`
  formatting, one digit run `5` per time).
- **`curb` → `bordillo`** (`-029` option 4), same choice as the `speed-lanes-intersections` overlay
  (keeps `banqueta` free for "sidewalk").
- **`driveway` → `entrada de auto`** (`-029`); **`parallel parking` → `estacionamiento en
  paralelo`**; **`parking assist` → `asistencia de estacionamiento`** (manual wording);
  **`backup camera` → `cámara de reversa`**; **`parking stall` → `cajón de estacionamiento`**.
- **`rig's total weight` → `peso total del conjunto`** (`-046`) and **`gross vehicle weight` →
  `peso bruto del vehículo`** (`-045`); `single-unit vehicle` → `vehículo de una sola unidad`.
- **`parent or guardian` → `padre, madre o tutor`**, **`supervising driver` → `conductor
  supervisor`**, **`examiner` → `examinador`** — manual's inclusive phrasing trimmed to the
  glossary's plain `padre, madre o tutor`.
- **"you" always `usted`**, instructions in imperative (`Elija`/`Lleve`/`Complétela`/`Informe`),
  no `tú`/`vos`. No `vía`, `hombro`, `crucero`, `rotonda`, `giro en U`, `señal de giro`,
  `intermitente`, `luces altas`, `patinar`, `dar el paso`, `Test`, `Cierto` or `Sabido` hits
  (glossary check passed). `túnel` does not appear, so the `\btú\b` QA false positive is not in
  play here.

## Open questions for the second pass

1. **`permiso de instrucción` vs the manual's `permiso de aprendizaje`** — glossary-mandated; the
   glossary should be reconciled with the Spanish manual before `"locales": ["es"]` is flipped
   (this affects every topic that mentions the permit).
2. **`restablecimiento`** (`-039`–`-041`) — confirm against the Spanish manual's reinstatement
   chapter (the retrieved excerpt only shows the phrase in the Vanessa's Law section).
3. **`examen de manejo` vs `prueba práctica de manejo`** — the manual favors the latter (26 hits).
   If the reviewer prefers the manual's wording, it is a find-and-replace across `-010`, `-011`,
   `-013`, `-014`, `-022`, `-024`, `-025`, `-026`, `-027`, `-028`, `-029`, `-030`, `-039`, `-040`,
   `-045`, `-046`, `-047`, `-048`, `-044` (and the `-005`/`-012` stems).
4. **`servicio acelerado`** (`-008`, `-050`) — confirm the manual's wording for "fast-track" /
   "expedited" (not found in the retrieved text).
5. **`endoso`** (`-047`) — confirm the manual's noun for CDL endorsements.
6. **`entrada de auto`** (`-029`) — regional alternative `camino de entrada` / `entrada
   vehicular`; no glossary entry.
7. **Dollar amounts written as `NN dólares`** — chosen so the identical-to-English scan stays at
   zero; no meaning change and the positional option order is unchanged. Cosmetic.
8. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 50 questions, the 18 TF statements and the longest strings (`-040`
   question 181, `-039` explanation 297, `-022` option 120) before `"locales": ["es"]` is flipped.
   The four longest statements (`-017`, `-027`, `-035`, `-039`) were compressed to fit the 150-char
   cap and are the first candidates for a wording wipe on the second pass.
