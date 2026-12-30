// Flashpile — i18n core: translate, translatePlural, catalog tables
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Locale } from "./locales.ts";
import { BCP47 } from "./locales.ts";
import { en, enPlurals, type MessageKey, type PluralKey } from "./en.ts";
import { es, esPlurals } from "./es.ts";

/** All message catalogs indexed by locale. */
export const catalogs: Record<Locale, Record<MessageKey, string>> = {
  en: en as unknown as Record<MessageKey, string>,
  es,
};

/** All plural catalogs indexed by locale. */
export const pluralCatalogs: Record<Locale, Record<PluralKey, { one: string; other: string }>> = {
  en: enPlurals as unknown as Record<PluralKey, { one: string; other: string }>,
  es: esPlurals,
};

/**
 * Translate a message key with optional variable interpolation.
 * Placeholders are `{name}`. Missing variables leave the placeholder
 * in the output and `console.warn` in dev builds.
 */
export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const catalog = catalogs[locale];
  let template = catalog[key];
  if (template === undefined) {
    if (import.meta.env.DEV) {
      console.warn(`[i18n] Missing key "${key}" for locale "${locale}"`);
    }
    return key;
  }

  if (vars) {
    template = template.replace(/\{(\w+)\}/g, (match, name: string) => {
      if (name in vars) return String(vars[name]!);
      if (import.meta.env.DEV) {
        console.warn(`[i18n] Missing variable "${name}" in key "${key}" for locale "${locale}"`);
      }
      return match;
    });
  }

  return template;
}

/**
 * Translate a plural message key. Uses `Intl.PluralRules` for the locale's BCP 47 tag.
 * Falls back to `n === 1` heuristic for `one` vs `other`.
 */
export function translatePlural(
  locale: Locale,
  key: PluralKey,
  n: number,
  vars?: Record<string, string | number>,
): string {
  const catalog = pluralCatalogs[locale];
  const forms = catalog[key];
  if (!forms) {
    if (import.meta.env.DEV) {
      console.warn(`[i18n] Missing plural key "${key}" for locale "${locale}"`);
    }
    return key;
  }

  let form: string;
  try {
    const rule = new Intl.PluralRules(BCP47[locale]).select(n);
    form = rule === "one" ? forms.one : forms.other;
  } catch {
    // Fallback: `n === 1` → one, else other
    form = n === 1 ? forms.one : forms.other;
  }

  const allVars: Record<string, string> = { n: String(n) };
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      allVars[k] = String(v);
    }
  }
  return form.replace(/\{(\w+)\}/g, (match, name: string) => {
    if (name in allVars) return allVars[name]!;
    if (import.meta.env.DEV) {
      console.warn(`[i18n] Missing variable "${name}" in plural key "${key}"`);
    }
    return match;
  });
}
