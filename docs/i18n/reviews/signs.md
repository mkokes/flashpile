# Spanish overlay — `signs` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.signs.json`
- **Topic:** `signs` — 85 cards (`signs-001` … `signs-088`, with the gaps 013, 033, 048)
- **sourceHash:** `451c2b9d` (`npm run i18n:hash -- signs`, run on `main` @ `76deaca`)
- **Card kinds in this topic:** 42 `kind: "sign"` (all MC, each with `sign.name` + `sign.alt`), 27 recall MC, 15 recall TF, 1 study-only (`signs-006`, `quiz: null`)
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; overlay `mn-class-d.es.signs.json` valid (85 cards); coverage `es: 85/495 (17%)` |
| `npm run i18n:report` | `es: 85/495 (17.2%)`, `signs: 85/85`, identical-to-English strings: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 778 KiB) |

Digit-bearing cards and their digit runs (validator compares the multiset per card, all matched): `signs-010` `1,000`; `signs-011` `15`; `signs-012` six `30`; `signs-020` `15`; `signs-021` `15`; `signs-024` three `30`; `signs-034` `500`; `signs-042` `300` (kept as "300 dólares", not rewritten as a word).

## Glossary notes / bends

- **`intermitente` → `parpadeante`.** The QA regex bans `intermitente` globally (it targets the turn-signal sense). The flashing-red light / flashing-yellow arrow / flashing hand cards (`signs-067`, `signs-069`, `signs-073`) therefore say "luz roja parpadeante", "flecha amarilla parpadeante", "mano levantada parpadeante". Same meaning, no QA hit.
- **`vía` avoided.** QA bans bare `vía` (lane sense). `signs-019` says "Si más de un par de vías cruza la carretera… muestra el número de vías" — the plural `vías` is not flagged and "cruce de vías del tren" stays the only "vía" usage.
- **`rebasar` chosen for "pass / passing"** (glossary has no row). Used consistently: "zona de no rebasar", "carril de rebase", "prohíbe rebasar".
- **`pass` in the sign sense** ("ahead, beside") translated as "más adelante" / "a su lado"; "let pass" as "dejar pasar".
- **"stop" as a verb** is "detenerse" (or "parar" in "parada de cuatro sentidos"); the sign itself and the phrase "letrero de ALTO" follow the glossary. Sign `name` fields use "Alto" (per plan §2.2 example); printed legend `STOP` is kept in every `alt`.
- **Printed legends kept in `alt`** wherever the English alt quotes them: `STOP`, `YIELD`, `DO NOT ENTER`, `WRONG WAY`, `SPEED LIMIT 30`, `ONE WAY`, `NO TURN ON RED`, `CENTER LANE`/`ONLY`, `REDUCED SPEED AHEAD`, `RAIL ROAD`, `SCHOOL`, `SCHOOL CROSSING`, `NO PASSING ZONE`, `ROUNDABOUT`, `AHEAD`. `sign.name` is translated, `sign.file` is never emitted.
- **Not in the glossary, chosen here** (second-pass reviewer should confirm): flagger = `banderillero`; median = `camellón`; front bumper = `defensa delantera`; whistle blast = `silbatazo`; four-way stop = `parada de cuatro sentidos`; zip/zipper merge = `incorporación en cremallera`; ramp meter = `medidor de rampa`; low clearance = `altura libre reducida`; narrow bridge = `puente angosto`; crossroad = `cruce de caminos`; side road = `camino lateral`; added lane = `carril adicional`; turn signal sense is `direccional` (unchanged); traffic signal = `semáforo`; "señal" is used for lane-control *signals* and pedestrian signals only, never for a sign.

## Open questions for the second pass

1. **Sign names vs the Spanish DPS manual.** The Spanish manual's own wording for a few signs may differ from the short `name` labels here — e.g. `Prohibido girar a la izquierda` (manual may print "NO DOBLE A LA IZQUIERDA"), `Prohibida la vuelta en U`, `Prohibido estacionar`, `Cruce de caminos` (vs "intersección"), `Alto más adelante`. The glossary does not fix sign names; verify against the Spanish PDF and let the manual win for the noun.
2. **`signs-020` "15 mph" in one distractor** is a made-up attributive figure in the English option; kept verbatim (digit gate) even though the explanation says only "lower posted limits may apply".
3. **`signs-060`** still references the manual's shape chart ("la tabla de formas de esa página") because the English explanation does. No page number was added; consider rewording to drop the page pointer in both languages at a later editorial pass.
4. **`signs-017` sign name** is exactly 40 chars (`Carril central: solo giro a la izquierda`) — at the cap. If the manual's label is shorter, prefer it.
5. **`signs-047` "high beams"** is rendered "faros altos" (QA bans `luces altas`); confirm "faros altos" is the manual's phrase, else "faros de carretera".
6. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking reader should skim the 42 `alt` strings (screen-reader text) and the TF statements before `"locales": ["es"]` is flipped.
