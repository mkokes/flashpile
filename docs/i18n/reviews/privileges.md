# Spanish overlay — `privileges` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.privileges.json`
- **Topic:** `privileges` — 20 cards (`privileges-001` … `privileges-020`, manual pp. 88–90)
- **sourceHash:** `2f0d6980` (`npm run i18n:hash -- privileges` → `privileges: 2f0d6980 (20 cards)`, on `feat/i18n-es-last` cut from `main` @ `5c53740`)
- **Card kinds in this topic:** no sign cards, no study-only cards — 13 recall MC, 7 recall TF; all 20 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.privileges.json: valid (20 cards)`; `es: 495/495 (100%)` |
| `npm run i18n:report` | `es: 495/495 (100.0%)`, `privileges: 20/20`; identical-to-English strings: **none** for this topic (deck-wide only `conditions-freeways-026` option 2, `"Visual"`) |
| `npm run i18n:qa` | glossary check passed — no banned variants; this overlay adds 0 identical strings |
| `npm run format` | clean |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files, 97.4 % lines), validate:deck, check:colors, i18n:qa |
| `npm run build` | green — PWA precache 98 entries (1042.19 KiB); `index-*.js` 968.53 kB / 255.84 kB gzip (at 495/495, +89.8 kB gzip over the 166 kB English-only baseline, inside the +100 kB ceiling) |

First full gate run passed with 0 validator issues, 0 number mismatches, 0 identical strings and 0
glossary hits. One pre-gate trim: `-016` TF statement was drafted at 167/150 chars and shortened to
140 (`A veces, quienes tuvieron una licencia revocada o suspendida pueden obtener una licencia
limitada tras cumplir cualquier espera obligatoria.`) before the validators ran.

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 166 (`-006`), answer 91
(`-016`), explanation 248 (`-010`), MC option 78 (`-012` option 1), TF statement 140 (`-016`). No
string sits within 8 chars of a cap.

## Digit-bearing cards (5)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-003` `30`; `-005` `18 / 21 / 60`; `-007` `90`; `-010` `60`; `-012` `30 / 60 / 60 / 60 / 60 / 90`
(answer, explanation, options 1 and 3 each carry 60).

Spelled-out English numbers stay spelled out and no digit is added: `Five years` / `Two` / `Three` /
`Ten years` → `cinco` / `dos` / `tres` / `diez años` (`-006`); `within one year` → `dentro de un
año`, `Three` / `Two` / `Four` / `Five` → `tres` / `dos` / `cuatro` / `cinco` (`-009`).
`60 days` stays `60 días` in full (never `sesenta`), `30 days` stays `30 días`, `90 days` stays `90
días`; `under 21` → `menor de 21 años`, `under 18` → `menor de 18 años`. No unit conversions.

## Identical-to-English strings

**None (0)** for this topic. Even the one-word MC options were translated: `Cancellation` →
`Cancelación`, `Revocation` → `Revocación`, `Suspension` → `Suspensión`, `Impoundment` →
`Embargo`, `Three`/`Two`/`Four`/`Five` → `Tres`/`Dos`/`Cuatro`/`Cinco`, and the `Yes.` answers of
`-017`, `-018`, `-019`, `-020` render as `Sí.` (with the explanation sentence in `-018`/`-019`).
`DPS` / `DVS` appear only inside full Spanish sentences, never as bare strings.

## Glossary notes / bends

- **Required terms used as briefed:** `revocación`, `suspensión`, `cancelación` throughout
  (`-001`, `-002`, `-008`, `-010`, `-012`, `-013`, `-016`, `-017`, `-020`); `reinstalación` for
  reinstatement (`-001`, `-008`, `-014`, `-015`); `licencia de conducir` (`-001`, `-006`),
  `licencia limitada` (`-011`, `-016`), `permiso` for permit (`-005`), `autobús escolar` (`-006`),
  `privilegios de conducir` (`-014`, `-016`, `-019`).
- **`withdrawal` → `retiro`**, `withdrawal notice` → `aviso de retiro` (`-001`, `-013`, `-014`);
  `withdraw (v)` → `retirar` (`-001`, `-014`).
- **`no-fault coverage` stays `cobertura de no-fault`** (`-010`), option `-013` 3 `prueba de seguro
  de no-fault`; no glossary entry exists and US Spanish keeps the term.
- **`child support` → `manutención de los hijos`** (`-004`); `court appearance` / `court date` →
  `comparecencia ante el tribunal` / `fecha requerida ante el tribunal` (`-004`, `-019`);
  `court-ordered` → `ordenada por el tribunal`; `forfeit bail` → `renuncia a la fianza` (`-009`);
  `traffic violation` → `infracción de tráfico`; `violation` → `infracción` (`-005`, `-007`, `-009`,
  `-018`).
- **`forfeiture` → `decomiso`**, `impoundment` → `embargo`, `probation` → `libertad condicional`
  (`-001` options 2–4, `-002` option 4, `-008` option 4); `misdemeanor` → `delito menor` (`-010`);
  `chemical dependency` → `dependencia química` (`-011`).
- **`stop-arm` → `brazo de parada`** (`-006`); `red lights flashing` → `luces rojas parpadeando`
  (periphrastic, avoiding the banned `intermitente`); `skipping a stopped school bus` → `saltarse
  un autobús escolar detenido`.
- **`license tabs` → `calcomanías del registro`** (`-004` option 2) — avoids the banned `placas` and
  `matrícula`; `registration` = `registro` as glossary.
- **`driving record` → `historial de manejo`** (`-013`, `-018`); `driving test` → `examen de manejo`;
  `written test` → `examen escrito`; `road test` → `examen de manejo` (`-003`, `-005`, `-007`,
  `-013`, `-017`). `driving privilege` → `privilegio de conducir` (`-014`); `privileges` →
  `privilegios de conducción` (`-016`).
- **`trip` → `viaje`** (`-011`), `weekend camping trip` → `viaje de campamento de fin de semana`;
  `limited license` purposes → `trabajo, tratamiento, escuela y transporte de dependientes del hogar`.
- **`DPS` / `DVS` kept as acronyms** (`-001`, `-002`, `-004`, `-007`, `-008`, `-012`, `-013`,
  `-014`, `-016`, `-017`, `-018`, `-020`); no `DWI` / `Class D` card in this topic.
- **"you" always `usted`** (`si usted permite`, `si usted rechaza`, `lo deja incapaz`, `usted es
  dueño`, `que usted recibe`, `aprueba … solicita`), instructions in imperative (`Pagar`,
  `Esperar`, `Volver a tomar`, `Debe volver a tomar`), no `tú`/`vos`. No `vía`, `hombro`,
  `intermitente`, `señal de giro`, `patinar`, `placas`, `matrícula`, `Test`, `Cierto`, `Sabido`
  hits; glossary check passed.

## Open questions for the second pass

1. **`-006` question at 166 chars** — the longest question here, a single long conditional clause.
   `pasar por alto el brazo de parada` may read more naturally than `omitir el brazo de parada`;
   length headroom exists (166/250 either way). Content faithful as written.
2. **`-010` `opera a sabiendas un vehículo`** for "knowingly operates a vehicle" — `conduce a
   sabiendas` is plainer; keep or swap at the second pass, both true to the English.
3. **`-001` option 2 `Advertencia, libertad condicional o decomiso`** — "probation" in a license
   withdrawal list is rendered `libertad condicional` (the licence sense would be `licencia
   provisional`); the English is a distractor list and the glossary's `licencia provisional` is not
   at stake. Confirm wording.
4. **`-004` option 2 `calcomanías del registro`** — "license tabs" is Minnesota registration-sticker
   usage; no glossary entry exists. A Spanish-speaking reader should confirm the phrase reads
   naturally in Minnesota.
5. **`-012` `lo que tome más tiempo`** repeated in all four options for "whichever takes longer" —
   reads naturally and keeps the options parallel; confirm.
6. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 13 quiz questions, 7 TF statements and the longest strings (`-006`
   question 166, `-016` answer 91 / statement 140, `-010` explanation 248, `-012` option 78) before
   `"locales": ["es"]` is flipped.
