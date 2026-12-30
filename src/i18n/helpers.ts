// Flashpile — i18n helpers: localized deck/topic names
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Locale } from "./locales.ts";
import type { DeckIndexEntry, DeckIndex } from "../data/types.ts";

/**
 * Return the deck title for a locale, falling back to the English default.
 */
export function deckTitle(entry: DeckIndexEntry, locale: Locale): string {
  return entry.i18n?.[locale]?.title ?? entry.title;
}

/**
 * Return the deck short-title for a locale, falling back to the English default.
 */
export function deckShortTitle(entry: DeckIndexEntry, locale: Locale): string {
  return entry.i18n?.[locale]?.shortTitle ?? entry.shortTitle;
}

/**
 * Return a topic's display name for a locale, falling back to the English default.
 */
export function localizedTopic(entry: DeckIndexEntry, topicId: string, locale: Locale): string {
  const topic = entry.topics.find((t) => t.id === topicId);
  return topic?.i18n?.[locale]?.name ?? topic?.name ?? topicId;
}

/**
 * Return the manual metadata for a locale, falling back to the English defaults.
 */
export function localizedManual(
  index: DeckIndex,
  locale: Locale,
): { title: string; editionLabel: string; url: string } {
  const m = index.manual;
  const i18n = m.i18n?.[locale];
  return {
    title: i18n?.title ?? m.title,
    editionLabel: i18n?.editionLabel ?? m.editionLabel,
    url: i18n?.url ?? m.url,
  };
}
