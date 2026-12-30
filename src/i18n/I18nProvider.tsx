// Flashpile — I18nProvider: React context + useI18n() hook + DOM side effects
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { localStorageBackend, type StorageBackend } from "../kernel/storage.ts";
import { BCP47, type Locale } from "./locales.ts";
import { writeLocalePref, resolveLocale } from "./locale.ts";
import { translate, translatePlural } from "./index.ts";
import type { MessageKey, PluralKey } from "./en.ts";

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  tn: (key: PluralKey, n: number, vars?: Record<string, string | number>) => string;
  bcp47: string;
  /** Format a date in the current locale's date order (e.g. es-US → MM/DD/YYYY). */
  formatDate: (date: Date | number) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n() must be used within an <I18nProvider>");
  }
  return ctx;
}

export function I18nProvider({
  children,
  storage,
}: {
  children: ReactNode;
  storage?: StorageBackend;
}) {
  const store = useMemo(() => storage ?? localStorageBackend(), [storage]);
  const [locale, setLocaleState] = useState<Locale>(() => resolveLocale(store));

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      writeLocalePref(store, next);
    },
    [store],
  );

  const bcp47 = BCP47[locale];

  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );

  const tn = useCallback(
    (key: PluralKey, n: number, vars?: Record<string, string | number>) =>
      translatePlural(locale, key, n, vars),
    [locale],
  );

  const formatDate = useCallback(
    (date: Date | number) => {
      const d = typeof date === "number" ? new Date(date) : date;
      return d.toLocaleDateString(bcp47);
    },
    [bcp47],
  );

  // DOM side effects
  useEffect(() => {
    document.documentElement.lang = bcp47;
    document.documentElement.dataset.locale = locale;
    // Update <meta name="description">
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) {
      meta.content = translate(locale, "meta.description");
    }
    // Title stays "Flashpile" per I6
  }, [locale, bcp47]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, tn, bcp47, formatDate }),
    [locale, setLocale, t, tn, bcp47, formatDate],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
