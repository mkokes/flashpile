// Flashpile — locale preference persistence (read/write via kernel/storage.ts)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readJSON, writeJSON } from "../kernel/storage.ts";
import type { StorageBackend } from "../kernel/storage.ts";
import { detectLocale as detectLocaleFromLangs, isLocale, type Locale } from "./locales.ts";

const LOCALE_KEY = "locale";

/**
 * Read the stored locale preference.
 * Returns the stored value if valid, otherwise null.
 */
export function readLocalePref(storage: StorageBackend): Locale | null {
  const raw = readJSON<{ locale: string } | null>(storage, LOCALE_KEY, null);
  if (raw && typeof raw.locale === "string" && isLocale(raw.locale)) {
    return raw.locale;
  }
  return null;
}

/**
 * Write the locale preference to storage.
 * An explicit user choice is never overridden by browser detection again.
 */
export function writeLocalePref(storage: StorageBackend, locale: Locale): boolean {
  return writeJSON(storage, LOCALE_KEY, { locale });
}

/**
 * Resolve the effective locale: stored preference first, then browser detection,
 * falling back to "en".
 */
export function resolveLocale(storage: StorageBackend): Locale {
  const stored = readLocalePref(storage);
  if (stored) return stored;

  const browserLangs: string[] =
    "languages" in navigator && Array.isArray(navigator.languages)
      ? (navigator.languages as string[])
      : "language" in navigator && typeof navigator.language === "string"
        ? [navigator.language]
        : [];

  return detectLocaleFromLangs(browserLangs);
}

export { detectLocaleFromLangs as detectLocale };
