// Flashpile — Citation component (§3): manual page citation with locale-aware link
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useI18n } from "../i18n/I18nProvider.tsx";
import { DECK_INDEX } from "../data/decks.ts";
import { localizedManual } from "../i18n/helpers.ts";

interface CitationProps {
  page: number;
}

/**
 * Renders a manual page citation with a locale-aware link.
 * EN: "Minnesota Driver's Manual (June 2026), p. 56" → English PDF
 * ES: "Manual del conductor de Minnesota (junio de 2026), pág. 56 del manual en inglés" → Spanish PDF
 */
export function Citation({ page }: CitationProps) {
  const { locale, t } = useI18n();
  const manual = localizedManual(DECK_INDEX, locale);

  return (
    <span className="citation">
      <a href={manual.url} target="_blank" rel="noopener noreferrer" title={t("citation.link")}>
        {t("citation.full", {
          manual: manual.title,
          edition: manual.editionLabel,
          page: String(page),
        })}
      </a>
    </span>
  );
}
