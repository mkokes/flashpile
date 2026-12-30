# Spanish overlay — `parking-passengers` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.parking-passengers.json`
- **Topic:** `parking-passengers` — 40 cards (`parking-passengers-001` … `parking-passengers-040`)
- **sourceHash:** `0cc99ee5` (`npm run i18n:hash -- parking-passengers`, on `feat/i18n-es-parking` cut from `main` @ `29e4e2d`)
- **Card kinds in this topic:** no sign cards — 25 recall MC, 15 recall TF, 0 study-only; all 40 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.parking-passengers.json: valid (40 cards)`; `es: 410/495 (83%)` |
| `npm run i18n:report` | `es: 410/495 (82.8%)`, `parking-passengers: 40/40`, strings identical to English: **none** for this topic (the `-022` answer and its four options were rewritten as `millas por hora`, see below) |
| `npm run i18n:qa` | glossary check passed — no banned variants; this overlay adds 0 identical strings (the one remaining identical string across all locales is `conditions-freeways-026` option 2, `"Visual"`) |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 991.72 KiB; `index-*.js` 916.85 kB / 241.50 kB gzip) |

The first `validate:deck` run passed on the first draft (0 issues, 0 number mismatches). The first
`i18n:qa` run flagged two glossary-regex hits, both false positives about a second sense of the word,
both reworded (§ Glossary notes):
`-002` `intermitente` ("flashing light", not a turn signal) → `luz parpadeante`;
`-029` `hombro` ("shoulder belt", not the road shoulder) → `cinturón del regazo y del torso`.

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 134 (`-010`), answer 132
(`-028`), explanation 223 (`-008`), MC option 84 (`-029`), TF statement 133 (`-025`). No string is
within 15 chars of a cap; the longest strings in English were also short here.

## Digit-bearing cards (19)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-001` `20 / 20 / 20 / 10 / 30 / 50`; `-002` `30 / 30 / 30 / 20 / 50 / 10`; `-003` `50 / 50 / 25 / 30 / 100`;
`-004` `10 / 10 / 10 / 20 / 30 / 15`; `-005` `15`; `-008` `12 / 12 / 6 / 18 / 24`; `-009` `1.5 / 1.5 / 3`;
`-017` `500 ×3`; `-020` `16`; `-022` `12 / 12 / 25 / 35 / 5`; `-025` `25 / 25`;
`-026` `13`; `-027` `2 / 2`; `-028` `40 / 60 / 2 / 4 / 9 / 2`; `-029` `4 / 9 / 9`;
`-036` `72 / 72 / 72`; `-038` `60 / 60 / 30 / 90 / 6`; `-039` `911`; `-040` `275 / 275 / 100 / 500 / 50`.

Spelled-out English numbers stay spelled out: `two wheels` → `dos ruedas` (`-006`), `ten years` →
`diez años` (`-030`), `six years` → `seis años` (`-030`), `one car length` → `un largo de auto`
(`-009`), `a foot` / `a foot and a half` → `un pie` / `pie y medio` (`-008`, `-009`), `twice` →
`dos veces` (`-040`). `1.5 feet` keeps the decimal point on both sides (`1.5 pies`). All distances,
weights and speeds stay imperial (`pies`, `pulgadas`, `libras`, `mph`/`millas por hora`), no
conversion.

## Identical-to-English strings

**None (0)** for this topic. Every speed answer/option that would have been a bare `NN mph` also in
English (`-022` answer and its four options) is written out as `NN millas por hora`, matching the
`speed-lanes-intersections` overlay's MC style and keeping the identical-to-English scan at zero for
this file. Prose keeps `mph` (`-025` answer and explanation: `hasta 25 mph`, `a 25 mph o menos`) so
only the bare-value answer/options are spelled out. `$275` and the `$` options in `-040` are written
as `275 dólares`, `100 dólares`, `500 dólares`, `50 dólares` (same choice as the `licensing` and
`speed-lanes-intersections` overlays). `USPS`, `ALTO` (printed legend) and `Minnesota` stay as
printed. No other string is byte-identical to English.

## Glossary notes / bends

- **`estacionar` throughout, never `aparcar`** — per the task instruction and the other overlays
  (0 `aparcar` hits); `parking` → `estacionamiento`, `parallel parking` → `estacionamiento en
  paralelo`, `double parking` → `estacionamiento doble`, `parking brake` → `freno de estacionamiento`,
  `parking lights` → `luces de estacionamiento`, `parked` → `estacionado`.
- **`flashing light` → `luz parpadeante`** (`-002` question) — `luz intermitente` is the natural
  phrase, but `intermitente` is a glossary-banned word for "turn signal" (`i18n:qa` flags it
  regardless of sense). `parpadeante` keeps the meaning ("flashing") without the banned token; the
  Spanish manual prints `luz intermitente` — revisit if the glossary regex is narrowed to
  `señal de giro|intermitente` for turn-signal contexts.
- **`lap and shoulder belt` → `cinturón del regazo y del torso`** (`-029` explanation) —
  `hombro` is glossary-banned for "shoulder" (the road shoulder → `acotamiento`); `torso` keeps the
  meaning of a shoulder belt without the banned token. The manual prints `cinturón de hombro`.
- **`seat belt` → `cinturón de seguridad`**, `buckle up` → `abrocharse el cinturón de seguridad`,
  `unbelted` / `unbuckled` → `sin cinturón` (`-021`, `-022`, `-025`); `seat belt violation` →
  `infracción del cinturón de seguridad`; `primary offense` → `infracción primaria` (`-021`).
- **`child safety seat` / `car seat` → `asiento de seguridad infantil`** (`-028`, `-029`, `-030`);
  **`child restraint` → `sistema de retención infantil`** (`-019`, `-030` TF); **`booster seat` →
  `asiento elevado`** (`-028`, `-029`); **`rear-facing` → `orientado hacia atrás`**,
  **`forward-facing` → `orientado hacia adelante`** (`-027`, `-028`, `-031`).
- **`crosswalk` → `cruce peatonal`** (`-001`), **`stop sign` → `letrero de ALTO`** (`-002`),
  **`railroad crossing` → `cruce de vías del tren`** (`-003`), **`shoulder` → `acotamiento`**
  (`-013`, `-034`), **`freeway` → `autopista`** (`-015`), **`hazard lights` → `luces de
  emergencia`** (`-016`, `-018`, `-034`), **`high beam` / `low beam` → `luz alta` / `luz baja`**
  (`-016`, `-018`, singular, as in the `conditions-freeways` overlay), **`headlights` → `faros`**
  (`-018`), **`registration` → `registro del vehículo`** (`-035`, `-037`, `-038`).
- **`fire hydrant` → `hidrante`** (`-004`) — not in the glossary; the common US-Spanish term.
- **`curb` → `bordillo`** (`-005`, `-008`, `-013`, `-014`) — same choice as the `licensing` overlay
  (keeps `banqueta` free for "sidewalk", which does not appear in this topic).
- **`double parking` → `estacionamiento doble`** (`-006`) — descriptive `Estacionar del lado del
  tráfico…` in the answer; `del lado del tráfico` for "on the traffic side".
- **`deputy registrar office` → `oficina del registrador adjunto`** (`-038`) — manual-style noun;
  not in the glossary.
- **`no-fault and liability insurance` → `seguro sin culpa y de responsabilidad civil`** (`-037`);
  `proof of insurance` → `comprobante`/`datos de seguro` (`-036`, `-037`); `insurer` →
  `aseguradora`, `agent` → `agente`.
- **`cell phone` → `teléfono celular`** (`-040`), `electronic messages` → `mensajes electrónicos`
  (`-039`); `instant messages` → `mensajes instantáneos`; `hands-free` → `manos libres`;
  `voice-activated` → `activado por voz` (`-039`).
- **`vulnerable adults` → `adultos vulnerables`** (`-032`); `motor vehicle` → `vehículo de motor`
  (`-032` TF); `abduction` → `secuestro`.
- **"you" always `usted`**, instructions in imperative (`Gire`, `Mantenga`, `Coloque`, `Cierre`,
  `Lleve`, `Diga`), no `tú`/`vos`. No `aparcar`, `vía`, `hombro`, `crucero`, `rotonda`,
  `giro en U`, `señal de giro`, `intermitente`, `luces altas`, `patinar`, `dar el paso`, `Test`,
  `Cierto`, `Sabido`, `matrícula` or `placas` hits (glossary check passed). `túnel` does not appear,
  so the `\btú\b` QA false positive is not in play here.

## Open questions for the second pass

1. **`luz parpadeante` (`-002`) vs the manual's `luz intermitente`** — forced by the glossary regex
   on `intermitente`; if the regex is narrowed, restore `intermitente` for "flashing".
2. **`cinturón del regazo y del torso` (`-029`) vs the manual's `cinturón de hombro`** — same cause,
   `hombro` regex; confirm the reviewer prefers `torso`.
3. **`asiento elevado` vs `silla elevadora` / `asiento de seguridad elevado`** for "booster seat" —
   the manual's noun should win on the next terminology pass; currently consistent across `-028`,
   `-029`.
4. **`oficina del registrador adjunto` (`-038`)** — confirm the Spanish manual's term for "deputy
   registrar office" (possibly `oficina del subregistrador`).
5. **`hidrante` (`-004`)** — confirm the manual's noun (`hidrante` vs `boca de incendios`).
6. **`NN millas por hora` in `-022`** — chosen to keep this file's identical-to-English scan at zero;
   the `speed-lanes-intersections` overlay already does the same for bare speed options. Prose keeps
   `mph`. Cosmetic; positional option order unchanged.
7. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 25 quiz questions, 15 TF statements and the longest strings (`-010`
   question 134, `-028` answer 132, `-008` explanation 223, `-025` statement 133) before
   `"locales": ["es"]` is flipped.
