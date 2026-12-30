// Flashpile — data model types (PLAN §2.2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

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

export interface DeckIndexTopic {
  id: string;
  name: string;
  pages: string;
  cards: number;
}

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
}

export interface DeckIndex {
  schemaVersion: 1;
  manual: {
    id: string;
    title: string;
    publisher: string;
    edition: string;
    editionLabel: string;
    url: string;
  };
  decks: DeckIndexEntry[];
}
