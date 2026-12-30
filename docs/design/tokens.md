# Design tokens — Direction C "Quiet Focus" (FP-8)

Source: `docs/design/direction-c.html` (Marty's pick). Values live **only** in `src/styles/tokens.css`; element defaults live in `src/styles/base.css`. Components and routes consume `var(--…)` — CI forbids `#hex` / `rgb(` in `src/components` and `src/routes`.

## Themes

- **Dark is default** (`:root` — obsidian `#101013`), matching the mock's dark-first approach; works with zero JS. `@media (prefers-color-scheme: dark)` also resolves to dark unless `data-theme="light"` is set.
- **Toggle:** set `data-theme` on `<html>` (`document.documentElement.dataset.theme = next` where `next` is `"light"` or `"dark"`). The mock persists it in `localStorage` under `flashpile-c-theme`; an inline pre-paint script in `index.html` can restore the attribute to avoid a flash. Removing `data-theme` returns to dark.
- `color-scheme` is set (`dark` / `light`) so native form controls and scrollbars match.

## Token table

| Token | Light | Dark (default) | Role |
|---|---|---|---|
| `--color-bg` | `#FAFAFC` (paper) | `#101013` (obsidian) | App canvas (`--phone` in mock) |
| `--color-surface` | `#F0F0F4` | `#17171C` | Raised fill, button hover, selected option |
| `--color-surface-2` | `#ECECEF` | `#09090B` | Recessed well / outer backdrop (`--board`) |
| `--color-text` | `#17171C` | `#F4F4F6` | Primary ink, progress-bar fill, focus ring |
| `--color-text-muted` | `#4F4F5C` | `#B0B0BC` | Secondary text, selected/hover borders |
| `--color-text-faint` | `#626270` | `#9898A5` | Citations, counters, key hints (still AA) |
| `--color-accent` | `#17171C` | `#F4F4F6` | Monochrome accent / primary button fill (`--btn-bg`) |
| `--color-accent-contrast` | `#FAFAFC` | `#101013` | Text on accent / primary button (`--btn-ink`) |
| `--color-good` | `#136B40` | `#7EE3AC` | "Know it" — sage (`--know`) |
| `--color-bad` | `#B42318` | `#FF968E` | "Don't know" — coral (`--dont`) |
| `--color-good-bg` | `rgba(19, 107, 64, 0.06)` | `rgba(126, 227, 172, 0.08)` | Grading button tint (from mock) |
| `--color-bad-bg` | `rgba(180, 35, 24, 0.06)` | `rgba(255, 150, 142, 0.08)` | Grading button tint (from mock) |
| `--border` | `#DCDCE4` | `#2A2A33` | Decorative 1px hairline (`--line`) — see note below |

- **No `--color-warn`:** the mock reserves colour for Know / Don't know grading only; warnings use text + `--color-text-muted` or `--color-bad` where they represent failure.
- **No interpolated hexes:** every hex above is verbatim from `direction-c.html`. The only derived surfaces are the mock's own `rgba()` tints (blended over `--color-bg` they compute to `#ECF1F1` / `#19211F` for good and `#F6EDEE` / `#231B1D` for bad).
- **`--border` non-text contrast:** hairlines are decorative (1.34:1 dark, 1.31:1 light). Interactive component boundaries and selected states must use `--color-text-muted` (7.73:1 / 8.85:1 vs bg) or `--color-text` on focus (WCAG 1.4.11 ≥3:1 satisfied). Never signal grading by colour alone — pair icon + label + colour (PLAN §6).

## Typography

System UI + UI mono stacks only — **no webfonts**.

- `--font-body` / `--font-display`: `-apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", Roboto, Helvetica, Arial, sans-serif` (Quiet Focus uses one family, differentiated by weight, size and tight tracking rather than two families).
- `--font-mono`: `ui-monospace, "SF Mono", "Cascadia Mono", Consolas, monospace` with `font-variant-numeric: tabular-nums` (`.mono` / counters / timers).

| Token | Value | Use in mock |
|---|---|---|
| `--text-xs` | `12px` | Metadata chips, citations, counters |
| `--text-sm` | `14px` | Subtitles, body notes (`14.5px`/`13px` round to these steps) |
| `--text-base` | `16px` | Pitch, answer explanation |
| `--text-lg` | `20px` | Quiz options (`19px` in mock) |
| `--text-xl` | `29px` | Quiet card question (`question-quiet`) |
| `--text-2xl` | `33px` | Quiet card answer (`answer-quiet`); h1 fallback |
| `--font-weight-quiet` / `--font-weight-quiet-fallback` | `350` / `400` | Questions & headings; fallback for non-variable fonts |
| `--font-weight-normal` | `400` | Answers & body text |
| `--font-weight-medium` | `450` | Buttons, chips, labels |
| `--font-weight-strong` | `550` | Primary buttons, wordmark |

**350 → 400 fallback:** variable system fonts (Segoe UI Variable, SF on newer OSes) render `350`; static system fonts without a 350 cut map it to the nearest installed weight per CSS font matching (often 400, or 300 on Segoe UI). `base.css` declares the pair `font-weight: var(--font-weight-quiet-fallback)` (`400`) followed by `font-weight: var(--font-weight-quiet)` (`350`) so engines that reject/round unsupported intermediate weights fall back to 400, and components that must pin non-variable fonts to 400 can set `--font-weight-quiet: var(--font-weight-quiet-fallback)` locally. (Score hero numerals use weight `300` where desired via component style.) Tracking tokens: `--tracking-tight: -0.03em`, `--tracking-caps: 0.06em`; leading: `--leading-tight: 1.2`, `--leading-body: 1.5`.

## Spacing, radii, shadows

- **Spacing (4px base):** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 24px`, `--space-6: 32px`.
- **Radii:** `--radius-sm: 8px` (small chips/inputs/links), `--radius: 14px` (buttons, options, inputs — mock `.btn`/`.opt`), `--radius-lg: 28px` (cards/sheets — mock `.phone`), `--radius-pill: 999px` (toggle pills). `--border-width: 1px`.
- **Shadows:** `--shadow: none`. Direction C is intentionally flat and border-defined; do not add drop shadows.
- **Targets & safe areas:** `--touch-target: 44px` (all buttons/inputs/summary meet ≥44px height); `--safe-top/right/bottom/left` wrap `env(safe-area-inset-*, 0px)` and pad `body`.

## Motion

| Token | Value | Role |
|---|---|---|
| `--duration-fast` | `150ms` | Hover, press, border/colour transitions |
| `--duration-flip` | `300ms` | Card 3D flip transition |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Calm ease-out curve |

`prefers-reduced-motion: reduce` (and `:root[data-reduced-motion="true"]`) zeroes both duration tokens and suppresses animations/transitions so face swaps are instant (PLAN §6).

## Contrast verification (WCAG 2.1 relative luminance)

Normal text ≥4.5:1, large text / UI ≥3:1. **Every text pair below passes AA** (most pass AAA ≥7:1).

| Pair | Dark | Light | Status |
|---|---|---|---|
| `--color-text` on `--color-bg` | 17.29:1 | 17.13:1 | Pass AAA |
| `--color-text` on `--color-surface` | 16.26:1 | 15.71:1 | Pass AAA |
| `--color-text-muted` on `--color-bg` | 8.85:1 | 7.73:1 | Pass AAA |
| `--color-text-muted` on `--color-surface` | 8.32:1 | 7.09:1 | Pass AA/AAA |
| `--color-text-faint` on `--color-bg` | 6.67:1 | 5.76:1 | Pass AA |
| `--color-text-faint` on `--color-surface` | 6.27:1 | 5.28:1 | Pass AA |
| `--color-text-faint` on `--color-surface-2` | 6.98:1 | 5.09:1 | Pass AA |
| `--color-accent-contrast` on `--color-accent` | 17.29:1 | 17.13:1 | Pass AAA |
| `--color-good` on `--color-bg` | 12.18:1 | 6.29:1 | Pass AA |
| `--color-bad` on `--color-bg` | 9.05:1 | 6.31:1 | Pass AA |
| `--color-good` on `--color-good-bg` (over bg) | 10.53:1 | 5.75:1 | Pass AA |
| `--color-bad` on `--color-bad-bg` (over bg) | 8.03:1 | 5.72:1 | Pass AA |
| Focus ring (`--color-text`) vs `--color-bg` / `--color-surface` | 17.29:1 / 16.26:1 | 17.13:1 / 15.71:1 | Pass (≥3:1) |
