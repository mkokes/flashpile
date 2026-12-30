// Flashpile — LocaleToggle component (EN | ES toggle, sits left of ThemeToggle)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useI18n } from "../i18n/I18nProvider.tsx";
import { LOCALES, type Locale } from "../i18n/locales.ts";

const LABELS: Record<Locale, string> = {
  en: "EN",
  es: "ES",
};

export function LocaleToggle() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="locale-toggle" role="group" aria-label={t("a11y.language")}>
      {LOCALES.map((loc) => (
        <button
          key={loc}
          type="button"
          className={`locale-toggle-btn${loc === locale ? " locale-toggle-active" : ""}`}
          aria-pressed={loc === locale}
          onClick={() => setLocale(loc)}
        >
          {LABELS[loc]}
        </button>
      ))}
    </div>
  );
}
