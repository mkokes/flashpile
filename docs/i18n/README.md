# Flashpile — i18n (internationalization) reference

## Schema

All UI chrome strings live in `src/i18n/`. The **source of truth** is `src/i18n/en.ts` — its keys define the `MessageKey` type, and every other locale file must satisfy `Record<MessageKey, string>`. A missing or extra key in `es.ts` is a `tsc` error.

Keys are flat dotted namespaces: `app.*`, `nav.*`, `picker.*`, `deck.*`, `study.*`, `quiz.*`, `about.*`, `card.*`, `a11y.*`, `toast.*`, `citation.*`, `meta.*`, `notFound.*`, `theme.*`, `locale.*`.

Plural keys live in `enPlurals` / `esPlurals` and use `{n}` as the count variable. Only `one` / `other` forms are needed (en + es). The runtime picks the form via `Intl.PluralRules`.

## Staleness gate

Each overlay carries a per-topic `sourceHash` of its English cards (`npm run i18n:hash -- <topic>`). `validateOverlay` fails with `overlay-stale` when an English edit changes a translatable field after translation, so there is no single `FREEZE_SHA` to maintain.

## Workflow

1. **Code strings** — edit `en.ts` (add/change/remove keys), then update `es.ts` to match. `tsc` enforces parity.
2. **Deck overlay** — one topic per run. The overlay JSON is validated by `npm run validate:deck` (shape, caps, numbers, hash, duplicates) and `npm run i18n:qa` (glossary banned-variant scan). A second-pass review samples every card with a digit plus ≥ 10 random others.
3. **Glossary** — `docs/i18n/glossary.md` is the terminology authority. Any term in its "Banned" column is flagged by `i18n:qa`.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | Includes `tsc` (key parity) and `validate:deck` (overlay shape + coverage) |
| `npm run i18n:hash -- signs` | Print the `sourceHash` for a topic (paste it into the overlay) |
| `npm run i18n:qa` | Scan overlays for banned glossary variants and identical-to-English strings |

## Adding a locale

1. Add the BCP 47 tag to `src/i18n/locales.ts` (`LOCALES` tuple + `BCP47` map).
2. Create `src/i18n/<locale>.ts` with `satisfies Record<MessageKey, string>` and the plural forms.
3. Register in `src/i18n/index.ts` catalogs.
4. The UI toggle picks up new `LOCALES` entries automatically.
