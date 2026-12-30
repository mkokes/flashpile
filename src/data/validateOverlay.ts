// Flashpile — overlay validator (plan §2.4)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Card, DeckIndex, DeckOverlay } from "./types.ts";
import { sourceHash } from "./overlay.ts";
import { LOCALES } from "../i18n/locales.ts";

export interface Issue {
  cardId?: string;
  code: string;
  message: string;
}

/**
 * Normalize text for duplicate detection: lowercase, collapse whitespace,
 * strip punctuation.
 */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\w\s]/g, "")
    .trim();
}

/**
 * Detect HTML/markdown in text.
 */
function hasMarkup(text: string): boolean {
  if (/[<>&]/.test(text)) return true;
  if (/`/.test(text)) return true;
  if (/\*\*|__/.test(text)) return true;
  if (/\[.*\]/.test(text)) return true;
  if (/^#/m.test(text)) return true;
  if (/http/i.test(text)) return true;
  return false;
}

/**
 * Extract the multiset of digit runs from text.
 * Returns a sorted, joined string for easy comparison.
 */
function digitRuns(text: string): string {
  const runs = text.match(/\d+(?:[.,]\d+)*/g) ?? [];
  // Sort numerically then stringify for stable comparison
  const nums = runs.map((r) => parseFloat(r.replace(",", ".")));
  nums.sort((a, b) => a - b);
  return nums.join(",");
}

/**
 * Validate a single overlay file against the index and English deck.
 * Pure — no side effects.
 */
export function validateOverlay(
  index: DeckIndex,
  deck: { id: string; cards: Card[] },
  overlay: DeckOverlay,
  filename: string,
): Issue[] {
  const issues: Issue[] = [];
  const { cards } = deck;

  // ── Identity checks ──

  const idxEntry = index.decks.find((d) => d.id === overlay.deckId);
  if (!idxEntry) {
    issues.push({
      code: "overlay-deck-id",
      message: `deckId "${overlay.deckId}" is not a live deck in the index`,
    });
    // Can't validate further without index entry
    return issues;
  }

  if (!(LOCALES as readonly string[]).includes(overlay.locale)) {
    issues.push({
      code: "overlay-locale",
      message: `locale "${overlay.locale}" is not a known locale (${LOCALES.join(", ")})`,
    });
  }
  if (overlay.locale === "en") {
    issues.push({
      code: "overlay-locale",
      message: `locale is "en" — overlays are for non-English locales only`,
    });
  }

  const topicEntry = idxEntry.topics.find((t) => t.id === overlay.topic);
  if (!topicEntry) {
    issues.push({
      code: "overlay-topic",
      message: `topic "${overlay.topic}" not found in deck "${overlay.deckId}"`,
    });
  }

  // Filename convention check
  const expectedFile = `${overlay.deckId}.${overlay.locale}.${overlay.topic}.json`;
  if (filename !== expectedFile) {
    issues.push({
      code: "overlay-topic",
      message: `filename "${filename}" does not match expected "${expectedFile}"`,
    });
  }

  // ── sourceHash staleness ──

  if (topicEntry) {
    const topicCards = cards.filter((c) => c.topic === overlay.topic);
    const expectedHash = sourceHash(topicCards);
    if (overlay.sourceHash !== expectedHash) {
      issues.push({
        code: "overlay-stale",
        message: `sourceHash "${overlay.sourceHash}" does not match current English hash "${expectedHash}" — topic may have been edited since translation`,
      });
    }
  }

  // ── Card id coverage ──

  const topicCards = cards.filter((c) => c.topic === overlay.topic);
  const topicIds = new Set(topicCards.map((c) => c.id));
  const overlayIds = new Set(Object.keys(overlay.cards));

  for (const id of topicIds) {
    if (!overlayIds.has(id)) {
      issues.push({
        cardId: id,
        code: "overlay-missing-id",
        message: `Card "${id}" exists in English deck but is missing from overlay`,
      });
    }
  }
  for (const id of overlayIds) {
    if (!topicIds.has(id)) {
      issues.push({
        cardId: id,
        code: "overlay-extra-id",
        message: `Card "${id}" in overlay does not exist in English deck topic "${overlay.topic}"`,
      });
    }
  }

  // ── Per-card validation ──

  const englishById = new Map(cards.map((c) => [c.id, c]));

  for (const [cardId, ov] of Object.entries(overlay.cards)) {
    const en = englishById.get(cardId);
    if (!en) continue; // already flagged as overlay-extra-id

    // Field presence
    if (!ov.question || ov.question.trim().length === 0) {
      issues.push({
        cardId,
        code: "overlay-field-missing",
        message: "question is missing or blank",
      });
    }
    if (!ov.answer || ov.answer.trim().length === 0) {
      issues.push({
        cardId,
        code: "overlay-field-missing",
        message: "answer is missing or blank",
      });
    }
    if (!ov.explanation || ov.explanation.trim().length === 0) {
      issues.push({
        cardId,
        code: "overlay-field-missing",
        message: "explanation is missing or blank",
      });
    }

    // Markup
    const textFields: string[] = [ov.question, ov.answer, ov.explanation];
    if (ov.quiz) {
      if (ov.quiz.type === "mc") {
        textFields.push(...ov.quiz.options);
      } else {
        textFields.push(ov.quiz.statement);
      }
    }
    if (ov.sign) {
      textFields.push(ov.sign.name, ov.sign.alt);
    }
    for (const tf of textFields) {
      if (hasMarkup(tf)) {
        issues.push({
          cardId,
          code: "overlay-markup",
          message: `Text contains HTML or markdown: "${tf.slice(0, 60)}..."`,
        });
        break; // one per card
      }
    }

    // Length caps
    if (ov.question.length > 250) {
      issues.push({
        cardId,
        code: "overlay-too-long",
        message: `Question too long: ${ov.question.length}/250`,
      });
    }
    if (ov.answer.length > 200) {
      issues.push({
        cardId,
        code: "overlay-too-long",
        message: `Answer too long: ${ov.answer.length}/200`,
      });
    }
    if (ov.explanation.length > 500) {
      issues.push({
        cardId,
        code: "overlay-too-long",
        message: `Explanation too long: ${ov.explanation.length}/500`,
      });
    }
    if (ov.quiz?.type === "mc") {
      for (let i = 0; i < ov.quiz.options.length; i++) {
        if (ov.quiz.options[i]!.length > 150) {
          issues.push({
            cardId,
            code: "overlay-too-long",
            message: `MC option ${i + 1} too long: ${ov.quiz.options[i]!.length}/150`,
          });
        }
      }
    }
    if (ov.quiz?.type === "tf" && ov.quiz.statement.length > 150) {
      issues.push({
        cardId,
        code: "overlay-too-long",
        message: `TF statement too long: ${ov.quiz.statement.length}/150`,
      });
    }
    if (ov.sign) {
      if (ov.sign.alt.length > 120) {
        issues.push({
          cardId,
          code: "overlay-too-long",
          message: `Sign alt too long: ${ov.sign.alt.length}/120`,
        });
      }
      if (ov.sign.name.length > 40) {
        issues.push({
          cardId,
          code: "overlay-too-long",
          message: `Sign name too long: ${ov.sign.name.length}/40`,
        });
      }
    }

    // Quiz type must match English
    if (en.quiz !== null) {
      if (!ov.quiz) {
        issues.push({
          cardId,
          code: "overlay-quiz-type",
          message: `English card has quiz type "${en.quiz.type}" but overlay has no quiz`,
        });
      } else if (ov.quiz.type !== en.quiz.type) {
        issues.push({
          cardId,
          code: "overlay-quiz-type",
          message: `Quiz type mismatch: English is "${en.quiz.type}", overlay is "${ov.quiz.type}"`,
        });
      }
    } else if (ov.quiz && ov.quiz !== null) {
      issues.push({
        cardId,
        code: "overlay-quiz-type",
        message: "English card has no quiz but overlay does",
      });
    }

    // MC options: exactly 4, distinct
    if (ov.quiz?.type === "mc") {
      if (ov.quiz.options.length !== 4) {
        issues.push({
          cardId,
          code: "overlay-mc-options",
          message: `MC quiz has ${ov.quiz.options.length} options, expected 4`,
        });
      } else {
        const blankOpt = ov.quiz.options.findIndex((o) => !o || o.trim().length === 0);
        if (blankOpt >= 0) {
          issues.push({
            cardId,
            code: "overlay-mc-options",
            message: `MC option ${blankOpt + 1} is blank`,
          });
        }
        const normOpts = ov.quiz.options.map(normalize);
        if (new Set(normOpts).size < 4) {
          issues.push({
            cardId,
            code: "overlay-mc-options",
            message: "MC options are not distinct after normalization",
          });
        }
      }
      // correct must not be in overlay
      if ("correct" in ov.quiz) {
        issues.push({
          cardId,
          code: "overlay-mc-correct-field",
          message: "Overlay MC quiz has 'correct' field — truth must come from English",
        });
      }
    }

    // TF: answer must not be in overlay
    if (ov.quiz?.type === "tf" && "answer" in ov.quiz) {
      issues.push({
        cardId,
        code: "overlay-tf-answer-field",
        message: "Overlay TF quiz has 'answer' field — truth must come from English",
      });
    }

    // Sign: present iff English card is a sign
    if (en.kind === "sign") {
      if (!ov.sign) {
        issues.push({
          cardId,
          code: "overlay-sign-missing",
          message: "English card is a sign but overlay has no sign object",
        });
      } else {
        if (!ov.sign.name || ov.sign.name.trim().length === 0) {
          issues.push({
            cardId,
            code: "overlay-sign-missing",
            message: "Overlay sign missing name",
          });
        }
        if (!ov.sign.alt || ov.sign.alt.trim().length === 0) {
          issues.push({
            cardId,
            code: "overlay-sign-missing",
            message: "Overlay sign missing alt",
          });
        }
        // file must not be in overlay
        if ("file" in ov.sign) {
          issues.push({
            cardId,
            code: "overlay-sign-file",
            message: "Overlay sign has 'file' field — must come from English",
          });
        }
      }
    } else if (ov.sign) {
      issues.push({
        cardId,
        code: "overlay-sign-extra",
        message: "Non-sign English card has sign in overlay",
      });
    }

    // Number mismatch: digit runs multiset must equal English
    const enFields = [en.question, en.answer, en.explanation];
    if (en.quiz) {
      if (en.quiz.type === "mc") enFields.push(...en.quiz.options);
      else enFields.push(en.quiz.statement);
    }
    const ovFields = [ov.question, ov.answer, ov.explanation];
    if (ov.quiz) {
      if (ov.quiz.type === "mc") ovFields.push(...ov.quiz.options);
      else ovFields.push(ov.quiz.statement);
    }
    const enDigits = digitRuns(enFields.join(" "));
    const ovDigits = digitRuns(ovFields.join(" "));
    if (enDigits !== ovDigits) {
      issues.push({
        cardId,
        code: "overlay-number-mismatch",
        message: `Digit runs differ: English [${enDigits}], overlay [${ovDigits}]`,
      });
    }
  }

  // ── Duplicate detection within overlay ──

  const normQs = new Map<string, string>();
  const normExs = new Map<string, string>();
  for (const [cardId, ov] of Object.entries(overlay.cards)) {
    const nq = normalize(ov.question);
    if (normQs.has(nq)) {
      issues.push({
        cardId,
        code: "overlay-duplicate",
        message: `Duplicate question (first seen in ${normQs.get(nq)})`,
      });
    } else {
      normQs.set(nq, cardId);
    }
    const ne = normalize(ov.explanation);
    if (normExs.has(ne)) {
      issues.push({
        cardId,
        code: "overlay-duplicate",
        message: `Duplicate explanation (first seen in ${normExs.get(ne)})`,
      });
    } else {
      normExs.set(ne, cardId);
    }
  }

  return issues;
}

/**
 * Check deck-level overlay coverage for a locale.
 * Returns the count of covered cards vs total, and any gap issues.
 */
export function checkCoverage(
  _index: DeckIndex,
  deck: { id: string; cards: Card[] },
  overlays: DeckOverlay[],
): { covered: number; total: number; issues: Issue[] } {
  const issues: Issue[] = [];
  const allIds = new Set(deck.cards.map((c) => c.id));
  const coveredIds = new Set<string>();

  for (const ov of overlays) {
    for (const id of Object.keys(ov.cards)) {
      coveredIds.add(id);
    }
  }

  // Check for duplicates across overlays
  const seen = new Map<string, string>();
  for (const ov of overlays) {
    for (const id of Object.keys(ov.cards)) {
      const prev = seen.get(id);
      if (prev) {
        issues.push({
          cardId: id,
          code: "overlay-coverage",
          message: `Card "${id}" appears in multiple overlays: "${prev}" and "${ov.topic}"`,
        });
      }
      seen.set(id, ov.topic);
    }
  }

  return {
    covered: coveredIds.size,
    total: allIds.size,
    issues,
  };
}
