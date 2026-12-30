// Flashpile — deck loader (bundled at build, PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Deck, DeckIndex } from "./types.ts";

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
  });
}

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
