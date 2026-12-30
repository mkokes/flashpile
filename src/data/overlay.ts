// Flashpile — deck overlay helpers: sourceHash, mergeCard (pure, browser-safe)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Card, DeckOverlay, OverlayCard } from "./types.ts";

// ── FNV-1a 32-bit hash (browser-safe, pure JS) ──

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

function fnv1a(s: string): number {
  let h = FNV_OFFSET;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME);
  }
  return h >>> 0;
}

// ── sourceHash ──

/**
 * Compute a stable 8-hex FNV-1a hash over a topic's translatable English fields.
 * Fields hashed in order: question, answer, explanation, quiz options/statement,
 * sign name, sign alt. Cards sorted by id for determinism.
 */
export function sourceHash(cards: Card[]): string {
  const parts: string[] = [];
  const sorted = [...cards].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of sorted) {
    parts.push(c.question, c.answer, c.explanation);
    if (c.quiz) {
      if (c.quiz.type === "mc") {
        parts.push(...c.quiz.options);
      } else {
        parts.push(c.quiz.statement);
      }
    }
    if (c.sign) {
      parts.push(c.sign.name, c.sign.alt);
    }
  }
  const hash = fnv1a(parts.join("\x00"));
  return hash.toString(16).padStart(8, "0");
}

// ── mergeCard ──

/**
 * Merge an overlay card onto an English card.
 * Overlay text wins for question/answer/explanation/quiz options/statement/sign name+alt.
 * `correct`, tf `answer`, `cite`, `tags`, `sign.file` stay from the English card.
 */
export function mergeCard(en: Card, ov: OverlayCard): Card {
  const merged: Card = {
    ...en,
    question: ov.question,
    answer: ov.answer,
    explanation: ov.explanation,
  };

  // Quiz: overlay carries options/statement, English carries truth
  if (en.quiz && ov.quiz) {
    if (en.quiz.type === "mc" && ov.quiz.type === "mc") {
      merged.quiz = {
        type: "mc",
        options: ov.quiz.options,
        correct: en.quiz.correct,
      };
    } else if (en.quiz.type === "tf" && ov.quiz.type === "tf") {
      merged.quiz = {
        type: "tf",
        statement: ov.quiz.statement,
        answer: en.quiz.answer,
      };
    }
  } else if (ov.quiz === null && en.quiz !== null) {
    merged.quiz = null;
  }
  // ov.quiz === undefined → keep English quiz

  // Sign: overlay carries name + alt only; file stays English
  if (en.sign && ov.sign) {
    merged.sign = {
      file: en.sign.file,
      alt: ov.sign.alt,
      name: ov.sign.name,
    };
  }

  return merged;
}

// ── Type guard ──

export function isOverlay(o: unknown): o is DeckOverlay {
  return (
    typeof o === "object" &&
    o !== null &&
    "schemaVersion" in o &&
    "deckId" in o &&
    "locale" in o &&
    "topic" in o &&
    "cards" in o
  );
}
