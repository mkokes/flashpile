# Spanish overlay — `emergencies` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.emergencies.json`
- **Topic:** `emergencies` — 40 cards (`emergencies-001` … `emergencies-040`, manual pp. 82–87)
- **sourceHash:** `633a10c6` (`npm run i18n:hash -- emergencies` → `emergencies: 633a10c6 (40 cards)`, on `feat/i18n-es-emergencies` cut from `main` @ `0ba53f8`)
- **Card kinds in this topic:** no sign cards, no study-only cards — 26 recall MC, 14 recall TF; all 40 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.emergencies.json: valid (40 cards)`; `es: 450/495 (91%)` |
| `npm run i18n:report` | `es: 450/495 (90.9%)`, `emergencies: 40/40`, identical-to-English strings: **none** for this topic (deck-wide only `conditions-freeways-026` option 2, `"Visual"`) |
| `npm run i18n:qa` | glossary check passed — no banned variants; this overlay adds 0 identical strings |
| `npm run format` | clean |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 1016.36 KiB; `index-*.js` 942.08 kB / 248.79 kB gzip) |

The first `validate:deck` and `i18n:qa` runs passed on the first draft (0 issues, 0 number
mismatches, 0 glossary hits), so no rework loop was needed for this topic.

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 126 (`-002`), answer 122
(`-040`), explanation 362 (`-012`, the blowout card), MC option 100 (`-025`), TF statement 145
(`-008`). The TF statement on `-008` is the only string within 5 chars of a cap — English is 103
chars there; ES runs 145/150 because the Spanish sentence needs "conviene … en lugar de". It passes;
flag it for the second pass in case it should be split.

## Digit-bearing cards (6)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-001` `100 / 100 / 50 / 150 / 200`; `-007` `500 / 500 / 100`; `-009` `35 / 35 / 15 / 55 / 70`;
`-025` `45 / 45 / 911`; `-029` `30 / 60 / 30 / 60 / 5 / 10 / 2 / 3 / 10 / 15`;
`-037` `911 / 911`.

Spelled-out English numbers stay spelled out: `two hours` → `dos horas` (`-001`), `three hours` →
`tres horas`, `four hours` → `cuatro horas`; `Six inches` → `Seis pulgadas`, `two feet` →
`dos pies` (`-026`); `45 degrees` keeps its digit. Units stay imperial (`millas`, `pies`,
`pulgadas`, `mph`), no conversion. `911` keeps its digits in both the answer and the options
(`-025`, `-037`).

## Identical-to-English strings

**None (0)** for this topic. Unlike `parking-passengers`, no answer or option was a bare value
that would collide: every `About 35 mph` answer/option is prefixed with `Alrededor de`
(`-009`), `911` is embedded in a full sentence, and the `20/30/50 pies` style bare numbers of other
topics do not occur here. `SUV` and `pickup` stay as printed in `-026`.

## Glossary notes / bends

- **Required terms used as briefed:** `derrape` (`-003`, `-004`, `-017`), `hidroplaneo` verb
  `hidroplanear` (`-009`), `reventón de llanta` (`-012`, `-013` — "blowout"), `sobrecalentamiento`
  verb `sobrecalentarse` (`-031`), `intoxicación por monóxido de carbono` (`-039`).
- **`hazard lights` → `luces de emergencia`** (`-006`, `-033`, `-035`, `-036`); **`turn signals` →
  `direccionales`** (`-033`, plural, avoiding the banned `señal de giro` / `intermitente`);
  **`parking lights` → `luces de estacionamiento`** (`-033`).
- **`high beams` → `luz alta`** (`-033` option 2, singular so the banned plural `luces altas`
  regex does not fire — same choice as the `parking-passengers` and `conditions-freeways`
  overlays); **`low beams` → `luz baja`** (`-007`).
- **`emergency brake` → `freno de emergencia`** (`-017`, `-036`); `parking brake` →
  `freno de estacionamiento` (`-017` option 2). **`neutral`** kept as `neutral` (US Spanish, matches
  the manual's own usage in the other overlays).
- **`shoulder` → `acotamiento`** (`-012`, `-013`, `-018`, `-019`, `-023`, `-026`, `-030`, `-033`,
  `-034`, `-036`); **`lane` → `carril`**; **`roadway` → `calzada`** (`-008`, `-034`); **`ditch` →
  `cuneta`** (`-017`, `-019`, `-022`).
- **`pavement` → `pavimento`**; **`tires` → `llantas`** (consistent US term; "tread" → `bandas de
  rodadura` in `-009`).
- **`pull over` → `oríllese` / `orillarse`** (`-023`, `-032`, `-034`); **`coast` → `seguir
  rodando` / `llegar rodando`** (`-017`, `-036`), never `patinar`.
- **`tailgating`/`following gap` → `distancia de seguimiento`** (`-006`).
- **`carbon monoxide` → `monóxido de carbono`**, `exhaust` → `escape`, `idle (v)` → `dejar el
  motor encendido en ralentí` (`-038`).
- **"you" always `usted`** (`usted espera`, `usted se acerca`, `detrás de usted`), instructions in
  imperative (`Salga`, `Sujete`, `Bombee`, `Oríllese`, `Dé la vuelta`, `Quédese`, `Deslice`), no
  `tú`/`vos`. No `vía` (bare) hits — only `vías del tren` (`-025`), which the glossary allows; no
  `hombro`, `intermitente`, `patinar`, `matrícula`, `placas`, `Test`, `Cierto`, `Sabido` hits
  (glossary check passed).
- **`deer` → `venado`** (`-019`, `-020`); **`blowout` → `reventón`** (`-012`, `-013`); **`tie rods` →
  `barras de dirección`** (`-016`, not in the glossary, common US term); **`air filter` → `filtro de
  aire`**; **`clutch` → `embrague`** (`-036`); **`park` (gear) → `estacionamiento (P)`** (`-036`).
- **`flashing your lights` → `encender y apagar las luces`** (`-022`) — periphrastic, to avoid the
  banned `intermitente` for a headlight flash.
- **`hood` → `cofre`** (`-030`, `-035`); **`cab` → `cabina`** (`-031`); **`heater` →
  `calefacción`** (`-031`, `-032`); **`dashboard` → `tablero`** (`-016`); **`gauge` → `indicador`**
  (`-031`); **`speedometer` → `velocímetro`** (`-011`).
- **`flash flood` → `inundación repentina`** (`-026`); **`levees` → `diques`**; **`snowmelt` →
  `deshielo`**; **`pickup or SUV`** kept as `pickup o una SUV` (`-026`).
- **`power lines` → `cables eléctricos`** (`-037`); **`utility pole` → `poste de servicios`**;
  **`live` → `con corriente`**.

## Open questions for the second pass

1. **`-008` TF statement at 145/150 chars** — the only string near its cap in this topic; if a
   shorter phrasing exists (`Cuando no se ve a una distancia segura, siga despacio en vez de
   detenerse`), take it; content is faithful either way.
2. **`-030` explanation (`el fuego de un vehículo`)** — "vehicle fire" rendered as `el fuego de un
   vehículo`; confirm `incendio de vehículo` reads better, both are true to the English sense
   ("water can spread a vehicle fire").
3. **`-016` option 2 `Barras de dirección desgastadas`** — "worn tie rods"; manual's noun may be
   `terminales de dirección`; confirm on the terminology pass.
4. **`-033` option 2 `Solo luz alta, mantenida hacia atrás en la palanca`** — "held back on the
   stalk" is a physical description; `palanca` for the stalk is a judgement call (could be
   `la palanca de las luces`). Cosmetic, order unchanged.
5. **`-031` `Avanzar despacio en el tráfico con calor`** — "Crawling in hot-weather congestion",
   compressed; confirm `tráfico lento con calor` reads better without adding words.
6. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 26 quiz questions, 14 TF statements and the longest strings (`-002`
   question 126, `-040` answer 122, `-012` explanation 362, `-025` option 100, `-008` statement
   145) before `"locales": ["es"]` is flipped.
