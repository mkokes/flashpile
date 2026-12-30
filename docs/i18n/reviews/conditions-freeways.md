# Spanish overlay — `conditions-freeways` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.conditions-freeways.json`
- **Topic:** `conditions-freeways` — 45 cards (`conditions-freeways-001` … `conditions-freeways-045`)
- **sourceHash:** `141dad79` (`npm run i18n:hash -- conditions-freeways`, on `feat/i18n-es-conditions` cut from `main` @ `fb2c708`)
- **Card kinds in this topic:** no sign cards, no study-only cards — 29 recall MC, 16 recall TF, all 45 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.conditions-freeways.json: valid (45 cards)`; `es: 370/495 (75%)` |
| `npm run i18n:report` | `es: 370/495 (74.7%)`, `conditions-freeways: 45/45`, strings identical to English: **1** (`-026` MC option 2 `"Visual"`) |
| `npm run i18n:qa` | glossary check passed — no banned variants; 1 identical string |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 970.13 KiB; `index-*.js` 894.74 kB / 236.47 kB gzip) |

Two issues were flagged and fixed before the green run:

1. `-042` TF statement 154/150 — trimmed `los conductores que las ignoran` → `quienes las ignoran`
   (same fact, 139 chars).
2. `-040` glossary hit: `control de crucero` trips the QA ban on `crucero` (= intersection). Changed to
   `control de velocidad` (see glossary notes).

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 140 (`-024`), answer 149
(`-042`), explanation 279 (`-039`), MC option 115 (`-018` option 1), TF statement 142 (`-042`).

## Digit-bearing cards (14)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run, question + answer + explanation + options/statement):

`-008` `0.75`; `-010` `500`; `-011` `1,000 / 200 / 1,000 / 200 / 1,000 / 200 / 500 / 300 / 200 / 1,000`;
`-016` `35 / 35 / 35 / 25 / 45`; `-017` `35 / 15 / 35`; `-022` `60 / 60 / 20 / 40 / 80`;
`-024` `100 / 500 / 100 / 500 / 100 / 500 / 50 / 150 / 200 / 400 / 500 / 900`;
`-033` `16 / 500 / 16 / 24 / 12`; `-034` `500 / 500 / 500 / 100 / 200 / 50`;
`-035` `10 / 15 / 10 / 15 / 2 / 6 / 20 / 25 / 35 / 40`; `-036` `45 / 45 / 40 / 45 / 40 / 53 / 60`;
`-037` `3,000 / 3,000 / 3,000`; `-038` `18 / 18 / 16 / 21 / 25`; `-045` `10 / 10 / 30 / 45 / 60`.

Thousands keep the comma (`1,000 pies`, `3,000 libras`), decimals keep the dot (`0.75 segundos`),
and spelled-out English numbers stay spelled out in Spanish (`four or five seconds` → `cuatro o
cinco segundos`, `one in ten / one in five / three in four` → `uno de cada diez / uno de cada cinco /
tres de cada cuatro`, `four feet` → `cuatro pies`, `four-inch` → `cuatro pulgadas`, `Ten minutes an
hour` → `Diez minutos por hora`). Units stay imperial (`pies`, `millas por hora`, `mph`, `libras`).

## Identical-to-English strings

**One (1)** — allow-listed:

- `conditions-freeways-026` MC option 2: `"Visual"` — the Spanish word for the visual-distraction
  category is identical to the English label; option order stays positionally parallel to English
  (correct option 1 is the cognitive choice `Cognitiva`, options 2–4 are `Visual` / `Mecánica o
  física` / `Auditiva`). Nothing else in the overlay is byte-identical to English.

## Glossary notes / bends

- **`freeway / interstate` → `autopista / interestatal`**, `interstate freeway` → `autopista
  interestatal` (`-023`); `expressway` → `autopista expresa` (`-016`) — `vía expresa` is impossible
  because the QA gate bans `vía` outside `vías del tren`.
- **`merge` → `incorporarse`** (`-013`, `-014`, `-017`, `-030`); `acceleration lane` → `carril de
  aceleración`; `entry ramp` → `rampa de entrada`; `shoulder` → `acotamiento`; `main lanes` →
  `carriles principales`.
- **`shoulder bus` / `transit bus`** → `autobús (en el) acotamiento` / `autobús de tránsito`;
  `transit and metro mobility systems` → `sistemas de tránsito y movilidad metropolitana` (`-016`).
- **`high-occupancy vehicle (HOV) lane`** → `carril para vehículos de alta ocupación` first mention
  (`-019`), then `carril HOV` (`-019` explanation/options, `-020`).
- **`diverging diamond interchange` → `intercambiador en diamante divergente`** (`-021`, `-022`) —
  no glossary row; alternatives are `enlace en diamante` or `cruce en diamante`. Flagged for the
  second pass against the Spanish manual.
- **`glorieta` / `rotonda`:** not used in this topic (no roundabout card); `vuelta en U` used in
  `-025`, never `giro en U`.
- **`headlights` → `faros`**, `low beam` → `luz baja`; **`high beams` → `(los faros en) luz alta`** —
  the glossary-banned string `luces altas` is avoided by naming the headlights first (`-011`, `-012`).
- **`turn signal` → `direccional`** (`-013`, `-014`, `-030`); `without signals` → `sin direccional`.
- **`tailgating` → `seguir demasiado cerca`** (`-007`, `-030`); `tailgater` → `alguien que lo sigue
  de cerca`.
- **`cruise control` → `control de velocidad`** (`-040`) — **bend**: the usual US-Spanish
  `control de crucero` trips the QA ban on `crucero` (glossary row: `crucero` = intersection).
  `control de velocidad` is used in all four strings of `-040` and is distinct from `límite de
  velocidad` in context. Reconcile the `crucero` rule (or use `piloto automático`) before
  `"locales": ["es"]` is flipped.
- **`skid` → `derrape`** (`-040`, `descontrol` avoided); `hydroplane` does not appear in this topic.
- **`flares` → `bengalas`**, `reflectors` → `reflectores`, `hazard warning lights` → `luces de
  emergencia` (`-024`, `-043`), `red lantern or lamp` → `farol o lámpara roja` (`-033`).
- **`citation` → `citación`** (`-023`, same choice as the `school-bus-emergency-pedestrians`
  overlay); `ticket` → `multa`, `towed` → `ser remolcado`, `a tow` → `un remolque` (`-042`).
- **`snowplow` → `quitanieves`** (`-041`), `snow emergency` → `emergencia por nieve` (`-042`),
  `plows` (in `-042` explanation) → `los quitanieves`.
- **`matching the flow` / `match the speed` → `equiparar el flujo` / `igualar la velocidad`**;
  `posted limit` → `límite indicado`; `posted maximum` → `máximo indicado`.
- **`AMBER Alert` → `Alerta AMBER`** (`-018`); `message signs` → `letreros de mensajes`, `roadside
  boards` → `letreros al lado de la carretera`.
- **`camper` → `casa rodante`**, `trailer` → `remolque`, `hitch` → `enganche`, `towing vehicle` →
  `vehículo que lo remolca`, `Type A, B, and C motor homes` → `casas rodantes tipo A, B y C`
  (`-034`–`-038`).
- **`tow rating` → `capacidad de remolque`**, `truck-tractor` → `tractocamión`, `pickup` → `camioneta`
  (`-038`); `recreational vehicle combination` → `combinación de vehículos recreativos`.
- **`SIPDE`:** the acronym and its letters stay English (`SIPDE`); the five step names are Spanish —
  `escanear, identificar, predecir, decidir, ejecutar` (`-001`–`-004`). The Spanish initials do not
  spell SIPDE; adding the English initials in parentheses was not done (no added text). Flagged below.
- **`guardrails` → `barreras de protección`** (`-003`); `potholes` → `baches`; `diamond crossover` →
  `cruce`; `median` → `camellón` (`-025`, `-021` option 4).
- **`cognitive / visual / mechanical or physical distraction`** → `cognitiva / visual / mecánica o
  física` (`-026`, `-027`); `lost in thought` → `absorto en sus pensamientos`; `daydreaming` →
  `soñar despierto`.
- **`texting, emailing, web browsing`** → `enviar mensajes de texto, correos electrónicos y navegar
  por internet` (`-028`); `wireless device` → `dispositivo inalámbrico`.
- **`headphones or earbuds`** → `audífonos o auriculares` (`-029`).
- **`aggressive driver` → `conductor agresivo`**, `glaring or threats` → `miradas furiosas o
  amenazas` (`-030`); `shoulder passes` → `rebases por el acotamiento`; `refusing to engage` →
  `negarse a involucrarse` (`-031`).
- **`obstructed view` → `vista obstruida` / `obstruye la visibilidad`** (`-032`); `controls` →
  `controles`; `windshield` → `parabrisas`.
- **`winter survival kit` → `kit de supervivencia invernal`** (`-043`); `jumper cables` → `cables
  para pasar corriente`; `first aid kit` → `botiquín de primeros auxilios`; `tire sealant` →
  `sellador de llantas`; `jump starter` → `arrancador portátil`.
- **`carbon monoxide` → `monóxido de carbono`** (`-045`); `partly open` → `entreabierta`.
- **`you` always `usted`** (no `tú`/`vos`); no `vía`, `hombro`, `crucero`, `rotonda`, `giro en U`,
  `señal de giro`, `intermitente`, `luces altas`, `patinar`, `dar el paso`, `Test`, `Cierto`,
  `Sabido`, `matrícula`, `placas` or `aquaplaning` hits (glossary + own scan passed).
- **"the manual"** is never named in prose; no page references, no markup characters.

## Open questions for the second pass

1. **`control de velocidad` for "cruise control"** (`-040`) — forced by the `crucero` ban; confirm
   the Spanish manual's term (likely `control de crucero` or `velocidad crucero`) and reconcile the
   glossary row, as was done for `placas` in `impaired-driving`.
2. **`intercambiador en diamante divergente`** (`-021`, `-022`) — confirm the manual's noun phrase
   (`enlace en diamante`, `intersección en diamante`).
3. **SIPDE letters** (`-001`–`-004`) — the acronym stays `SIPDE` while the step names are Spanish;
   confirm whether the manual keeps the English step names (`Scan, Identify, Predict, Decide,
   Execute`) or translates them. If it prints English steps, the answer in `-001` should be swapped.
4. **`luz alta` / `luz baja`** (`-011`, `-012`) — confirm against the manual's wording for "high
   beams" / "low beam" under the `luces altas` ban.
5. **`quitanieves`** (`-041`, `-042`) and **`camellón`** (`-021`, `-025`) — regional choices; confirm
   the manual's terms (`camión quitanieves`, `camellón central`).
6. **`bengalas` for "flares"** (`-024`, `-043`) — some editions print `luces de bengala`; confirm.
7. **`-042` TF statement (142/150) and answer (149/200)** are the tightest strings in the overlay;
   `-039` explanation is 279/500. Check they still read naturally.
8. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 29 questions, the 16 TF statements and the longest strings (`-024`
   question 140, `-042` answer 149, `-039` explanation 279, `-018` option 115) before
   `"locales": ["es"]` is flipped.
