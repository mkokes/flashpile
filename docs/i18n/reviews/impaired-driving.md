# Spanish overlay — `impaired-driving` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.impaired-driving.json`
- **Topic:** `impaired-driving` — 45 cards (`impaired-driving-001` … `impaired-driving-045`)
- **sourceHash:** `2dba1022` (`npm run i18n:hash -- impaired-driving`, on `feat/i18n-es-impaired` cut from `main` @ `4c3a827`)
- **Card kinds in this topic:** no sign cards — 28 recall MC, 17 recall TF, 0 study-only; all 45 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.impaired-driving.json: valid (45 cards)`; `es: 280/495 (57%)` |
| `npm run i18n:report` | `es: 280/495 (56.6%)`, `impaired-driving: 45/45`, strings identical to English: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants; 0 identical strings |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 910.83 KiB; `index-*.js` 834.02 kB / 220.96 kB gzip) |

First validator/scripts run flagged one issue, fixed before the green run: `-005` TF statement
153/150 (trimmed `por las carreteras de Minnesota` → `en Minnesota`, same fact).

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 152 (`-031`), answer 137
(`-014`), explanation 298 (`-001`), MC option 78 (`-042` option 1), TF statement 142 (`-030`, `-040`).

## Digit-bearing cards (26)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-001` `21 / 0.08 / 0.08 / 0.04 / 0.08 / 0.10 / 0.05 / 0.04`; `-002` `0.04 / 0.04 / 0.04`;
`-003` `0.04 / 24 / 24 / 24 / 8`; `-004` `0.16 / 0.16 / 0.16 / 0.20 / 0.12 / 0.24`;
`-006` `21 / 21 / 0.08 / 0.02 / 0.04 / 0.08`; `-007` `0.08 / 0.04`;
`-008` `0.04 / 0.08 / 0.04 / 0.02 / 0.06 / 0.10`; `-015` `680 / 680 / 250 / 1,000 / 400`;
`-016` `16 / 0.16 / 16 / 21 / 16`; `-017` `0.08`;
`-018` `90 / 30 / 90 / 30 / 90 / 30 / 30 / 15 / 90 / 180 / 90`; `-019` `15 / 15 / 15`;
`-020` `0.16 / 0.16 / 0.16 / 0.16`;
`-021` `1,000 / 90 / 90 / 1,000 / 90 / 3,000 / 90 / 1,000 / 500 / 30`; `-022` `10 / 90`;
`-024` `3,000 / 1,000`; `-027` `30 / 500`; `-028` `0.02 / 0.02 / 0.08`; `-030` `0.16 / 0.16 / 0.16`;
`-032` `10 / 10 / 5`; `-033` `14,000 / 7,000`; `-035` `21 / 30 / 21 / 30 / 90 / 180`;
`-036` `21 / 180 / 21 / 30 / 21 / 180`; `-037` `0.04 / 0.08 / 90`; `-041` `240`; `-042` `0.08 / 21`.

Every percentage keeps the decimal dot exactly as English prints it (`0.08 por ciento`,
`0.16 por ciento`, `0.02 por ciento`), thousands keep the comma (`1,000 dólares`, `14,000 dólares`),
and spelled-out English numbers stay spelled out in Spanish (`seven-day` → `siete días`,
`one and six years` → `uno y seis años`, `four-year loss` → `pérdida de cuatro años`,
`three-year minimum` → `mínimo de tres años`, `up to a year` → `hasta un año`,
`ten years` in `-032`'s explanation → `diez años`).

## Identical-to-English strings

**None (0)** — `i18n:report` lists zero byte-identical strings. Dollar amounts are written with the
currency word (`$680` → `680 dólares`, `$3,000` → `3,000 dólares`, `$14,000` → `14,000 dólares`) so
the four rate options in `-015` and the fine options in `-021` do not read identically to English;
option order stays positionally parallel. `DWI`, `BAC`, `THC` and `Minnesota` stay as printed.

## Glossary notes / bends

- **First mention of DWI:** `conducir bajo influencia (DWI)` in `-001` explanation, then `DWI`
  throughout (glossary rule). `BAC` is glossed once as `concentración de alcohol en la sangre (BAC)`
  in `-001` and then kept as the acronym; `0.08 percent` → `0.08 por ciento` throughout.
- **`implied consent` → `consentimiento implícito`** (`-005`), glossary term.
- **`placas` (banned) vs `license plates`** — this topic needs the physical plate in `-022`, `-024`,
  `-026`, `-027` ("impound the license plates", "impounded plates"). The QA gate bans the plural
  `placas`, so the overlay uses the **singular `la placa del vehículo` / `la retención de la placa`**
  (natural in US Spanish: "incautará la placa del vehículo"). No meaning change; flag for the second
  pass — the glossary row was written for the `registration` sense and should be reconciled with the
  Spanish manual (which almost certainly prints `placas`) before `"locales": ["es"]` is flipped.
  "Placarded hazmat vehicle" (`-039`, `-040`) therefore does **not** use `placa`: it is
  `vehículo (comercial) señalizado para/con materiales peligrosos`.
- **`reinstatement` → `restablecimiento`** (`-015`, `-019`), same choice as the `licensing` overlay.
- **`ignition interlock` → `bloqueo de encendido`**; "interlock program" → `programa de bloqueo de
  encendido`; "enrollment" → `inscripción`.
- **`work permit` → `permiso de trabajo`** (`-004`, `-017`, `-019`, `-020`); `licencia provisional`
  is kept as the distractor in `-017` option 3 (glossary word for "provisional license").
- **`revocation` → `revocación`, `suspension` → `suspensión`, `canceled` → `cancelada`**,
  `disqualification` → `inhabilitación` (`-038`, `-039`).
- **`revoked`/`loss of license`** → `pérdida de licencia` / `pérdida de licencia comercial`.
- **`forfeiture` → `decomiso` / `decomisado`** (`-026`, `-027`); "impound" → `incautar` / `retener`.
- **`felony` → `delito grave`**; "criminal vehicular homicide" → `homicidio vehicular criminal`;
  "conditional release" → `libertad condicional` (`-033`); "maximum bail" → `fianza máxima` and
  "electronic monitoring" → `monitoreo electrónico` (`-026`).
- **`chemical use assessment` → `evaluación de consumo de sustancias`** (`-025`, `-026`).
- **`canceled as inimical to public safety` → `cancelada por ser contraria a la seguridad pública`**
  (`-031`).
- **`out-of-service order` → `orden de fuera de servicio`** (`-003`); "service suspension" →
  `suspensión del servicio`.
- **`chemical test` → `prueba química`**; "roadside breath screening" / "preliminary breath test" →
  `prueba preliminar de aliento en la carretera` / `prueba preliminar de aliento`; "probable cause"
  → `causa probable`; "evidentiary test" → `prueba probatoria`.
- **`zero-tolerance law` → `ley de tolerancia cero`** (`-006`); "under 21" → `menor de 21 años`
  (no printed under-21 marker in this topic, so the `21` digit count matches English).
- **`open container` → `recipiente abierto`** (`-045`); "cannabis / hemp products / THC" →
  `cannabis / productos de cáñamo / THC`; "low-potency hemp edibles" → `comestibles de cáñamo de
  baja potencia`; "hemp-derived goods" → `artículos derivados del cáñamo`.
- **`trunk` → `cajuela`**, `glove compartment` → `guantera`, `utility compartment` →
  `compartimiento de utilidades` (`-044`).
- **`motorboat` → `lancha motora`**, "off-road recreational vehicle" → `vehículo recreativo
  todoterreno` (`-009`).
- **`over-steer` → `girar de más`** (`-029`); "weaves and drifts off the roadway" → `se bambolea y
  se desvía fuera de la carretera`; "slows reaction time" → `retrasa los reflejos`; "narrows
  peripheral vision" → `reduce la visión periférica`.
- **"public road / street / highway" → `carretera pública` / `calle pública`** — the glossary bans
  `vía`, so `vía pública` is never used.
- **"pleads guilty early" → `se declara culpable ... de forma temprana`** / option
  `con una declaración temprana de culpabilidad` (`-018`); "driving after dark" → `conducir después
  del anochecer`; "gravel road" → `camino de grava` (`-016`).
- **"the manual lists penalties as more severe"** (`-004` explanation) is rendered without naming
  the manual (`las sanciones se consideran más severas`) — no page reference, same fact.
- **"you" always `usted`** (no `tú`/`vos`, and no second-person imperative is needed in this topic
  since every card is a statement or a question); no `vía`, `hombro`, `crucero`, `rotonda`,
  `giro en U`, `señal de giro`, `intermitente`, `luces altas`, `patinar`, `dar el paso`, `Test`,
  `Cierto`, `Sabido`, `matrícula` or `placas` hits (glossary + own scan passed).

## Open questions for the second pass

1. **`la placa` (singular) for "license plates"** — forced by the `placas` ban in `i18n:qa`; confirm
   the wording the Spanish DPS manual uses (likely `placas`) and reconcile the glossary row.
2. **`bloqueo de encendido`** for "ignition interlock" — confirm against the Spanish manual's term
   (possible `dispositivo de bloqueo de encendido` or `inmovilizador de encendido`).
3. **`evaluación de consumo de sustancias`** for "chemical use assessment" — confirm the manual's
   noun phrase; alternative `evaluación de abuso de sustancias`.
4. **`señalizado para materiales peligrosos`** for "placarded hazmat vehicle" (`-039`, `-040`) —
   confirm the manual's wording; avoids the banned `placas` and the English abbreviation `hazmat`.
5. **`BAC` kept as the acronym** after the `-001` gloss — if the Spanish manual uses `CAS`
   (`concentración de alcohol en la sangre`) the acronym should be swapped repo-wide in a follow-up.
6. **`-030` and `-040` TF statements sit at 142/150** and `-005` was compressed to 136 to clear the
   cap; check they still read naturally.
7. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 28 questions, the 17 TF statements and the longest strings (`-031`
   question 152, `-001` explanation 298, `-042` option 78) before `"locales": ["es"]` is flipped.
