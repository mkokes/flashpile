// Flashpile — Citation component (§3): manual page citation with locale-aware link
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useI18n } from "../i18n/I18nProvider.tsx";
import { DECK_INDEX } from "../data/decks.ts";
import { localizedManual } from "../i18n/helpers.ts";
import type { Locale } from "../i18n/locales.ts";
import { translate } from "../i18n/index.ts";

interface CitationProps {
  page: number;
  /** Override the live locale (e.g. to pin a quiz's locale). */
  locale?: Locale;
}

/**
 * Renders a manual page citation with a locale-aware link.
 * EN: "Minnesota Driver's Manual (June 2026), p. 56" → English PDF
 * ES: "Manual del conductor de Minnesota (junio de 2026), pág. 56 del manual en inglés" → Spanish PDF
 */
export function Citation({ page, locale }: CitationProps) {
  const { locale: liveLocale } = useI18n();
  const effectiveLocale = locale ?? liveLocale;
  const manual = localizedManual(DECK_INDEX, effectiveLocale);

  return (
    <span className="citation">
      <a
        href={manual.url}
        target="_blank"
        rel="noopener noreferrer"
        title={translate(effectiveLocale, "citation.link")}
      >
        {translate(effectiveLocale, "citation.full", {
          manual: manual.title,
          edition: manual.editionLabel,
          page: String(page),
        })}
      </a>
    </span>
  );
}
