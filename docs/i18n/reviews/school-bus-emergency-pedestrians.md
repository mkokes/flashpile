# Spanish overlay — `school-bus-emergency-pedestrians` (first pass)

- **File:** `src/data/decks/overlays/mn-class-d.es.school-bus-emergency-pedestrians.json`
- **Topic:** `school-bus-emergency-pedestrians` — 45 cards (`school-bus-emergency-pedestrians-001` … `-045`)
- **sourceHash:** `0dbf149a` (`npm run i18n:hash -- school-bus-emergency-pedestrians`, run on `feat/i18n-es-schoolbus` cut from `main` @ `86d14af`)
- **Card kinds in this topic:** no sign cards — 28 recall MC, 17 recall TF, 0 study-only (`quiz: null`); all 45 have a quiz
- **Locale:** `es` (US Spanish, `usted`, imperative for instructions, no voseo)

## Checks run

| Check | Result |
|---|---|
| `npm run validate:deck` | valid — deck 495 cards; overlay valid (45 cards); `es: 130/495 (26%)` |
| `npm run i18n:report` | `es: 130/495 (26.3%)`, `school-bus-emergency-pedestrians: 45/45`, strings identical to English: **none (0)** |
| `npm run i18n:qa` | glossary check passed — no banned variants; 0 identical strings |
| `npm run format` | clean (no diff after) |
| `npm run check` | green — oxlint, tsc, 294 tests (13 files), validate:deck, check:colors, i18n:qa |
| `npm run build` | green (PWA precache 98 entries, 811.29 KiB) |

Max lengths in this overlay (caps: 250 / 200 / 500 / 150 / 150): question 179 (`-011`), answer 191
(`-027`, `-040`), explanation 377, MC option 125, TF statement 134. The two 191-char answers are
9 chars from the cap — tighten if the reviewer edits them.

Digit-bearing cards (14). Per-card digit multisets match English exactly (validator
`overlay-number-mismatch` silent; the ES text was checked against EN run-for-run):
`-001` `20 ×3 / 10 / 50 / 100`; `-003` `20`; `-005` `100 / 35 / 300 / 100 / 35 / 50 / 200`;
`-007` `35 / 300 / 100 / 35 / 300 / 300 / 100 / 500 / 200`; `-009` `500 ×3 / 200 / 100 / 1,000`;
`-013` `169.444` (Statute kept as "la sección 169.444 de los estatutos de Minnesota");
`-026` `500 ×3`; `-028` `0.08`; `-030` `6` (Capítulo 6) `/ 100 / 10 / 10`; `-035` `5,000 / 10 /
20,000 / 7 / 14,000 / 3 / 1 / 5,000 / 1 / 1,000 / 5 / 10,000`; `-036` `10 / 20,000 / 10 / 20,000 / 7
/ 14,000 / 5 / 10,000 / 10 / 20,000 / 5 / 10,000 / 15 / 30,000`; `-042` `12 / 50`; `-044` `3 ×3`;
`-045` `3`. English spelled-out numbers with no digit stay spelled out (`four hours` → `cuatro
horas`, `twelve months` → `doce meses`, `three seconds` → `tres segundos`, `three feet` in `-044`
answer prose is digit-free in EN so the answer keeps `3 pies` where EN has `3 feet`).

## Identical-to-English strings

**None (0)** — `i18n:report` lists zero byte-identical strings; no field in this overlay equals its
English counterpart (checked per field: question/answer/explanation).

## Glossary notes / bends

- **Flashing lights → `parpadeante`.** QA bans `intermitente` (turn-signal sense); every "red /
  yellow / amber flashing" phrase here uses `luces rojas parpadeantes`, `luces amarillas
  parpadeantes`, `luces de advertencia parpadeantes` (matches the `signs` overlay).
- **`stop arm` → `brazo de parada`** (not in the glossary; consistent across `-001`, `-003`,
  `-007`, `-012`, `-013`). Alternative in the Spanish manual may be "brazo de alto"/"brazo de
  detención" — see open questions.
- **`Move Over Law` → `Ley Move-Over` / `Ley Ted Foss Move-Over`** (`-004`, `-027`), kept as a
  proper-name loan because Minnesota names the statute (Ted Foss); verb sense is rendered as
  "cambiar de carril" / "cambiarse al carril más alejado". Not in the glossary.
- **Penalty ladder (not in glossary, chosen here):** misdemeanor → `delito menor`; gross
  misdemeanor → `delito menor grave`; petty misdemeanor → `infracción menor`; felony → `delito
  grave`; `sanciones` for "penalties"; `multa` for "fine"; `condena` for "conviction".
- **`student safety patrol` → `patrulla de seguridad estudiantil`** (`-014`, `-015`);
  `adult crossing guards` → `guardias de cruce adultos`; `flagger` → `banderillero` (same choice as
  the `signs` overlay); `stop sign or flag` → `letrero de ALTO o una bandera`.
- **`median` → `camellón`** (same choice as `signs`); `physical barrier` → `barrera física`;
  `divided highway` → `autopista dividida`; `undivided roadway` → `carretera no dividida`.
- **`traffic citation` → `citación de tránsito`** (`-034`); `traffic stop` → `parada de tránsito`
  (`-032`); `pull over` → `orillarse` (`-024`, `-025`, `-031`); `curb` sense in `-023` option is
  "Solo orillarse a la derecha".
- **`state plates` avoided** — QA bans `placas`/`matrícula`; `-027` distractor reads "Solo los
  vehículos con registro del estado de Minnesota" (the glossary term `registro del vehículo` was
  repurposed to carry the "registered in Minnesota" sense).
- **`rebasar` for pass/passing** — consistent with the `signs` overlay: `rebasar un autobús
  escolar por su lado derecho`, `zona de no rebasar` (`-045`), `al rebasar a un ciclista` (`-044`).
- **`WALK signal` → `señal CAMINE`** (`-041`), uppercase as a printed/displayed legend; other
  traffic signals are `señales de control del tráfico` / `semáforos`.
- **`gross misdemeanor` "jail time"** rendered as `posible cárcel` (`-015`); `great bodily harm` →
  `lesiones corporales graves`, `substantial bodily harm` → `lesiones corporales sustanciales`
  (`-035`, `-036`).
- **"you" always `usted`**, instructions in imperative (`deténgase`, `ceda el paso`, `espere`,
  `avance`, `quédese`); no `tú`/`vos`. No `vía`, `hombro`, `crucero`, `señal de pare`, `dar el
  paso`, `intermitente` or `Test` hits (glossary check passed).

## Open questions for the second pass

1. **`brazo de parada`** — check the Spanish DPS manual's term for "stop arm" (possibly "brazo de
   alto" / "señal de pare" / "brazo de detención"). Glossary has no row; the Spanish manual should
   win the noun.
2. **`Ley Move-Over`** — the English body prose names "the Move Over Law" and "The Ted Foss
   Move-Over Law". Confirm the Spanish manual's rendering (possibly "Ley para ceder el paso a
   vehículos de emergencia" / "Ley Ted Foss"); if the manual prints a full Spanish name, prefer it
   in `-004` and `-027`.
3. **Penalty ladder nouns** (`delito menor` / `delito menor grave` / `infracción menor` / `delito
   grave`) — no glossary rows; confirm the Spanish manual / MN DPS Spanish wording, especially
   whether "petty misdemeanor" is printed as "infracción menor" vs "delito leve".
4. **`señal CAMINE`** — confirm the Spanish manual's word for the WALK signal ("CAMINE" vs
   "camine" vs "señal de caminar"); `-041` uses the uppercase form.
5. **`-014` `bandera`** for a guard's "flag" and **`-016` `banderillero`** / **`predio escolar`**
   for "school grounds" are judgement calls; watch that `banderillero` does not imply a flag
   waver where MN means "school bus flagger" (a person who stops traffic for buses).
6. **`-027` distractor** "state plates" was reworded to avoid banned `placas`; confirm the
   distractor still reads as a plausible wrong answer (it does not change the correct option).
7. **`-030` "Chapter 6"** kept as `Capítulo 6` (digit gate requires the `6`; no page number was
   added). Consider dropping the chapter pointer in both languages at a later editorial pass, as
   flagged for `signs-060`.
8. **`-013` `sección 169.444 de los estatutos de Minnesota`** — confirm that "Minnesota Statute
   169.444" is best rendered as "sección" vs "estatuto 169.444"; the digit run is preserved either
   way.
9. **Native-speaker gap still stands.** No native reviewer has read this file; a Spanish-speaking
   reader should skim the 45 questions, the 17 TF statements and the `-040` MC option (quoted at
   125 chars) before `"locales": ["es"]` is flipped.
