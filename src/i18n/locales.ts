// Flashpile — locale definitions and detection helpers
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

export const LOCALES = ["en", "es"] as const;

export type Locale = (typeof LOCALES)[number];

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}

/** BCP 47 language tags mapped from our short locale codes. */
export const BCP47: Record<Locale, string> = {
  en: "en",
  es: "es-US",
};

/**
 * Detect the user's preferred locale from `navigator.languages`.
 * Matches the first tag starting with one of our locale codes.
 * Returns the first match or `"en"`.
 */
export function detectLocale(langs: readonly string[] = []): Locale {
  for (const lang of langs) {
    const tag = lang.toLowerCase();
    for (const locale of LOCALES) {
      // Match "es", "es-MX", "es-419", "es-US", etc.
      if (tag === locale || tag.startsWith(`${locale}-`) || tag.startsWith(`${locale}_`)) {
        return locale;
      }
    }
  }
  return "en";
}
