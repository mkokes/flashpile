// Flashpile — deck loader (bundled at build, PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Locale } from "../i18n/locales.ts";
import type { Deck, DeckIndex } from "./types.ts";
import { isOverlay, mergeCard } from "./overlay.ts";

const modules = import.meta.glob<{ default: unknown }>("./decks/*.json", { eager: true });

function isDeck(o: unknown): o is Deck {
  return typeof o === "object" && o !== null && "schemaVersion" in o && "cards" in o;
}

function isIndex(o: unknown): o is DeckIndex {
  return (
    typeof o === "object" && o !== null && "schemaVersion" in o && "manual" in o && "decks" in o
  );
}

let cachedIndex: DeckIndex | null = null;
const deckCache = new Map<string, Deck>();

export function loadDeckIndex(): DeckIndex {
  if (cachedIndex) return cachedIndex;
  const entry = modules["./decks/index.json"];
  if (!entry || !isIndex(entry.default)) {
    throw new Error("Deck index not found or invalid");
  }
  cachedIndex = entry.default;
  return cachedIndex;
}

export const DECK_INDEX: DeckIndex = loadDeckIndex();

// Support HMR by clearing caches during development
if (import.meta.hot) {
  import.meta.hot.accept((_m) => {
    cachedIndex = null;
    deckCache.clear();
    mergedCache.clear();
  });
}

/**
 * Load the raw English deck by id (no overlay merging).
 * Kept for backward compatibility — `loadDeck(id)` still works.
 */
export function loadDeck(id: string): Deck {
  const cached = deckCache.get(id);
  if (cached) return cached;

  const index = DECK_INDEX;
  const entry = index.decks.find((d) => d.id === id);
  if (!entry) throw new Error(`Deck "${id}" not found in index`);

  const modKey = `./decks/${entry.file}`;
  const mod = modules[modKey];
  if (!mod) throw new Error(`Deck file "${entry.file}" not found`);

  if (isDeck(mod.default)) {
    deckCache.set(id, mod.default);
    return mod.default;
  }
  throw new Error(`Deck file "${entry.file}" is not a valid Deck`);
}

// ── Overlay glob (eager — bundled at build, plan §2.1) ──

const overlayModules = import.meta.glob<{ default: unknown }>("./decks/overlays/*.json", {
  eager: true,
});

const mergedCache = new Map<string, Deck>();

/**
 * Load a deck, optionally merging overlay translations for the given locale.
 * `loadDeck(id, "en")` returns the English deck unchanged.
 * Merged decks are cached by `${id}:${locale}`.
 *
 * Missing translation → that one card stays English (silent at runtime;
 * CI enforces completeness once `locales` is populated in index.json).
 */
export function loadDeckLocale(id: string, locale: Locale = "en"): Deck {
  if (locale === "en") return loadDeck(id);

  const cacheKey = `${id}:${locale}`;
  const cached = mergedCache.get(cacheKey);
  if (cached) return cached;

  const enDeck = loadDeck(id);

  // Collect all overlays for this deck+locale
  const ovMap = new Map<string, import("./types.ts").OverlayCard>();

  for (const [_path, mod] of Object.entries(overlayModules)) {
    const raw = (mod as { default: unknown }).default;
    if (!isOverlay(raw)) continue;
    if (raw.deckId !== id || raw.locale !== locale) continue;
    for (const [cardId, ov] of Object.entries(raw.cards)) {
      ovMap.set(cardId, ov);
    }
  }

  // Merge: overlay cards win, missing cards stay English
  const mergedCards = enDeck.cards.map((c) => {
    const ov = ovMap.get(c.id);
    return ov ? mergeCard(c, ov) : c;
  });

  const merged: Deck = {
    ...enDeck,
    cards: mergedCards,
  };

  mergedCache.set(cacheKey, merged);
  return merged;
}
