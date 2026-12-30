# Spanish overlay — `vehicle-equipment` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.vehicle-equipment.json`
- **Topic:** `vehicle-equipment` — 25 cards (`vehicle-equipment-001` … `vehicle-equipment-025`, manual pp. 22–25)
- **sourceHash:** `dad51fe6` (`npm run i18n:hash -- vehicle-equipment` → `vehicle-equipment: dad51fe6 (25 cards)`, on `feat/i18n-es-last` cut from `main` @ `5c53740`)
- **Card kinds in this topic:** no sign cards, no study-only cards — 16 recall MC, 9 recall TF; all 25 carry a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; `mn-class-d.es.vehicle-equipment.json: valid (25 cards)`; `es: 495/495 (100%)` |
| `npm run i18n:report` | `es: 495/495 (100.0%)`, `vehicle-equipment: 25/25`; identical-to-English strings: **none** for this topic (deck-wide only `conditions-freeways-026` option 2, `"Visual"`) |
| `npm run i18n:qa` | glossary check passed — no banned variants; this overlay adds 0 identical strings |
| `npm run format` | clean |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files, 97.4 % lines), validate:deck, check:colors, i18n:qa |
| `npm run build` | green — PWA precache 98 entries (1042.19 KiB); `index-*.js` 968.53 kB / 255.84 kB gzip (at 495/495, +89.8 kB gzip over the 166 kB English-only baseline, inside the +100 kB ceiling) |

The first full gate run passed on the first draft (0 validator issues, 0 number mismatches, 0
identical strings, 0 glossary hits), so this topic needed no rework loop. (The only pre-gate edit
was the `cruise control` wording below.)

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 102 (`-003`), answer 145
(`-014`), explanation 282 (`-001`), MC option 144 (`-014` option 1), TF statement 113 (`-016`).
Only one string sits within 8 chars of a cap: `-014` option 1 at 144/150.

## Digit-bearing cards (3)

Per-card digit multisets match English exactly (`overlay-number-mismatch` silent; ES checked against
EN run-for-run):

`-006` `150 / 250 / 350 / 350 / 500` (answer and option 1 both carry 350); `-008` `10 / 25 / 50 / 75 / 75`;
`-022` `1 / 20 / 50 / 1985`.

Spelled-out English numbers stay spelled out and no digit is added: `one-sixteenth of an inch` →
`una dieciseisava parte de pulgada`, with `one-eighth` / `three-sixteenths` / `one-quarter` → `una
octava parte` / `tres dieciseisavas partes` / `una cuarta parte` (`-021`); `three or more hours` →
`tres o más horas` (`-019`); `at least once a year` → `al menos una vez al año` (`-009`);
`those three uses` → `esos tres usos` (`-015`). `August 1, 1985` → `1 de agosto de 1985` keeps both
digits. Units stay imperial (`pies`, `mph` never appears here), no conversion; `75 percent` →
`75 por ciento` not the `%` sign.

## Identical-to-English strings

**None (0)** for this topic. Every option and answer was rendered with Spanish wording: the numeric
answers/options get `Hasta 75 por ciento` / `Al menos 350 pies` prefixes (`-006`, `-008`), the
`pickup`, `van` and `SUV` loanwords only appear inside Spanish sentences, and no bare-value MC option
collides with its English counterpart.

## Glossary notes / bends

- **Required terms used as briefed:** `faros` for headlights (`-001`, `-005`, `-006`, `-007`, `-008`,
  `-009`, `-021`), `direccionales` (`-001`, `-012`), `luces de emergencia` not used (no hazard lights
  card here), `cinturones de seguridad` (`-001`), `vehículos de emergencia autorizados` (`-013`,
  `-014`, `-015`), `autobuses escolares` (`-014`, `-015`), `acotamiento` not used (no shoulder card).
- **`high beam` / `low beam` → `luz alta` / `luz baja` (singular)** (`-005` answer and options,
  `-006` question/explanation) — the glossary regex bans the plural `luces altas`, so the singular
  is used exactly as in the `emergencies`, `parking-passengers` and `conditions-freeways` overlays;
  the plural forms are deliberately avoided.
- **`cruise control` → `control automático de velocidad`** (`-025`) — the common US-Spanish
  `control de crucero` trips the glossary regex `\bcrucero\b` (banned for "intersection"). Reworded
  instead of excusing it; see open question 2.
- **`parking lights` → `luces de estacionamiento`**, **`taillights` → `luces traseras`**,
  **`daytime running lights` → `luces diurnas`** (`-001`, `-010`).
- **`parking brake` → `freno de estacionamiento`**, **`emergency brake` → `freno de emergencia`**
  (`-002`), **`foot brake` → `freno de pie`**.
- **`plate` → `placa` (singular)** (`-001` `placa iluminada`, `-011`); the banned variant is the
  plural `placas`, which is not used anywhere. `rear plate` → `placa trasera`.
- **`muffler` → `silenciador`** (`-001`, `-016`), `exhaust` → `escape`, `carbon monoxide` →
  `monóxido de carbono`, `cabin` → `cabina` (`-016`); `horn` → `claxon` (`-001`, `-004`).
- **`wipers` → `limpiaparabrisas`**, `defrosters` → `desempañadores`, `windshield` → `parabrisas`
  (`-001`, `-008`, `-023`).
- **`tires` → `llantas`**, `tread` → `bandas de rodadura` (`-018`) / `banda de rodadura` (`-021`),
  `fenders or wheel guards` → `guardafangos o protectores de ruedas` (`-018`), `spare` → `repuesto`
  / `llanta de repuesto` (`-024`), `trunk` → `cajuela` (`-024`, `-025`).
- **`bumpers` → `parachoques`**, `side mirror` → `espejo lateral`, `rearview mirror` → `espejo
  retrovisor`, `visor` → `visera` (`-001`, `-011`, `-017`).
- **`strobe lamps` → `lámparas estroboscópicas`** (`-015`), option `-003` 4 `luz estroboscópica
  orientada hacia atrás`; `snowplows` / `snow removal` → `quitanieves` / `retirar nieve`;
  `tow trucks` → `grúas`; `mail carriers` → `carteros`; `road maintenance` → `mantenimiento de
  caminos`; `farm equipment` → `equipo agrícola`.
- **`tint` → `tinte`**, `limousine` → `limusina`, `funeral home vehicle` → `vehículo de funeraria`,
  `pickup` kept as `pickup`, `van` kept as `van`, `SUV` kept as `SUV` (`-022`).
- **`penny test` → `prueba del centavo`**, `Lincoln's head` → `la cabeza de Lincoln` (`-021`).
- **`overdrive gears` → `marchas de sobremarcha`**, `jack-rabbit starts` → `arranques bruscos`,
  `tuned engine` → `motor afinado` (`-025`).
- **"you" always `usted`** (`usted pagó`, `usted está frenando`, `usted usa más`, `detrás de
  usted`), instructions in imperative (`limpie`, `ponga`, `lleve`, `revise`, `cambiar`), no
  `tú`/`vos`. No `vía`, `hombro`, `intermitente`, `señal de giro`, `patinar`, `matrícula`, `placas`,
  `crucero`, `Test`, `Cierto`, `Sabido`, `luces altas` hits (glossary check passed).

## Open questions for the second pass

1. **`-014` option 1 at 144/150 chars** — three long lists in one option (`Autobuses escolares,
   vehículos de emergencia autorizados, grúas, vehículos de servicio, equipo agrícola y cuadrillas de
   mantenimiento de caminos`); English is 116 chars. Shortening would drop words and facts; keep as
   is unless the second pass finds a shorter faithful list.
2. **`-025` `control automático de velocidad`** — `control de crucero` is the common US-Spanish idiom
   but the `crucero` glossary regex (meant for "intersection") blocks it. If the second pass wants the
   idiom, add an allow-list rule (`control de crucero` is not an intersection) to `check-glossary.mts`
   rather than loosening the bare `\bcrucero\b`; otherwise this wording stands.
3. **`-003` option 4 `luz estroboscópica orientada hacia atrás`** for "rear-facing strobe lamp" and
   `-001` option 2 `Vidrio plano común` for "Ordinary plate glass" — rare-term judgement calls, both
   faithful; confirm wording on the terminology pass.
4. **`-011` `placa` (singular) for "plate"** — the banned glossary entry is the plural `placas`; the
   singular is the US-Spanish term used in the manual. Confirm the reviewer accepts singular without
   an allow-list note.
5. **`-006` `¿A qué distancia debe iluminar la luz alta los objetos delante del vehículo?`** — the
   singular `luz alta` is chosen only because `luces altas` is banned; confirm the plural-beams stem
   is not needed for naturalness.
6. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 16 quiz questions, 9 TF statements and the longest strings (`-003`
   question 102, `-014` answer 145 / option 144, `-001` explanation 282, `-016` statement 113)
   before `"locales": ["es"]` is flipped.
