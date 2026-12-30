// Flashpile — data model types (PLAN §2.2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Locale } from "../i18n/locales.ts";

export type CardKind = "recall" | "sign";

export interface Citation {
  edition: string;
  page: number;
  pages?: number;
}

export type QuizSpec =
  | { type: "mc"; options: [string, string, string, string]; correct: 0 | 1 | 2 | 3 }
  | { type: "tf"; statement: string; answer: boolean };

export interface Card {
  id: string;
  topic: string;
  kind: CardKind;
  question: string;
  answer: string;
  explanation: string;
  cite: Citation;
  tags: string[];
  quiz: QuizSpec | null;
  sign?: { file: string; alt: string; name: string };
}

export interface Deck {
  schemaVersion: 1;
  id: string;
  manual: { edition: string };
  cards: Card[];
}

/** Per-locale overrides for a deck index topic's display name. */
export type TopicI18n = Partial<Record<Locale, { name: string }>>;

export interface DeckIndexTopic {
  id: string;
  name: string;
  pages: string;
  cards: number;
  i18n?: TopicI18n;
}

/** Per-locale overrides for a deck entry's display strings. */
export type DeckEntryI18n = Partial<
  Record<Locale, { title: string; shortTitle: string; subject: string }>
>;

export interface DeckIndexEntry {
  id: string;
  title: string;
  shortTitle: string;
  subject: string;
  manualId: string;
  file: string;
  quiz: { questionCount: number; passPercent: number; timedMinutes: number };
  live: boolean;
  cardCount: number;
  topics: DeckIndexTopic[];
  i18n?: DeckEntryI18n;
}

/** Per-locale overrides for the manual metadata. */
export type ManualI18n = Partial<
  Record<Locale, { title: string; editionLabel: string; url: string }>
>;

export interface DeckIndex {
  schemaVersion: 1;
  manual: {
    id: string;
    title: string;
    publisher: string;
    edition: string;
    editionLabel: string;
    url: string;
    i18n?: ManualI18n;
  };
  decks: DeckIndexEntry[];
  /** Locales with complete overlay coverage (empty until task 24 flips the gate). */
  locales?: Locale[];
}

// ── Deck overlay types (i18n) ──

/** Translates only the text fields of a card; truth/cite/tags/sign.file stay English. */
export interface OverlayCard {
  question: string;
  answer: string;
  explanation: string;
  quiz?:
    | { type: "mc"; options: [string, string, string, string] }
    | { type: "tf"; statement: string }
    | null;
  sign?: { name: string; alt: string };
}

/** One overlay file = one topic translated into one locale. */
export interface DeckOverlay {
  schemaVersion: 1;
  deckId: string;
  locale: string;
  topic: string;
  sourceHash: string;
  cards: Record<string, OverlayCard>;
}
