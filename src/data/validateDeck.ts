// Flashpile — deck validator (PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Card, DeckIndex } from "./types.ts";

export interface Issue {
  cardId?: string;
  code: string;
  message: string;
}

const ID_RE = /^[a-z][a-z-]*-\d{3}$/;
const FORBIDDEN_SLUGS = ["interstate", "511", "byway", "mndot"];

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\w\s]/g, "")
    .trim();
}

function hasMarkup(text: string): boolean {
  if (/[<>&]/.test(text)) return true;
  if (/`/.test(text)) return true;
  if (/\*\*|__/.test(text)) return true;
  if (/\[.*\]/.test(text)) return true;
  if (/^#/m.test(text)) return true;
  if (/http/i.test(text)) return true;
  return false;
}

export interface ValidateOpts {
  seedDeck?: boolean;
}

export function validateDeck(
  index: DeckIndex,
  deck: { id: string; manual: { edition: string }; cards: Card[] },
  signExists: (file: string) => boolean,
  opts?: ValidateOpts,
): Issue[] {
  const issues: Issue[] = [];
  const { cards } = deck;
  const idxEntry = index.decks.find((d) => d.id === deck.id);
  const seedDeck = opts?.seedDeck ?? false;

  // id checks
  const seenIds = new Set<string>();
  for (const card of cards) {
    if (seenIds.has(card.id)) {
      issues.push({
        cardId: card.id,
        code: "id-duplicate",
        message: `Duplicate card id: ${card.id}`,
      });
    }
    seenIds.add(card.id);

    if (!ID_RE.test(card.id)) {
      issues.push({
        cardId: card.id,
        code: "id-format",
        message: `Card id "${card.id}" does not match pattern <topic>-nnn`,
      });
    }

    const prefix = card.id.replace(/-\d{3}$/, "");
    if (prefix !== card.topic) {
      issues.push({
        cardId: card.id,
        code: "id-topic-mismatch",
        message: `Card id prefix "${prefix}" does not match topic "${card.topic}"`,
      });
    }
  }

  // cite checks
  for (const card of cards) {
    if (!card.cite || card.cite.edition === undefined || card.cite.page === undefined) {
      issues.push({ cardId: card.id, code: "cite-missing", message: "Card is missing a citation" });
    } else {
      if (card.cite.edition !== deck.manual.edition) {
        issues.push({
          cardId: card.id,
          code: "cite-edition",
          message: `Citation edition "${card.cite.edition}" does not match deck edition "${deck.manual.edition}"`,
        });
      }
      if (!Number.isInteger(card.cite.page) || card.cite.page < 1 || card.cite.page > 102) {
        issues.push({
          cardId: card.id,
          code: "cite-page-range",
          message: `Citation page ${card.cite.page} is not an integer in 1–102`,
        });
      }
    }
  }

  // topic checks
  if (idxEntry) {
    const topicLookup = new Map(idxEntry.topics.map((t) => [t.id, t]));
    for (const card of cards) {
      if (!topicLookup.has(card.topic)) {
        issues.push({
          cardId: card.id,
          code: "topic-unknown",
          message: `Topic "${card.topic}" not in index`,
        });
      }
    }
    for (const t of idxEntry.topics) {
      const count = cards.filter((c) => c.topic === t.id).length;
      if (count !== t.cards) {
        issues.push({
          code: "topic-count",
          message: `Topic "${t.id}" has ${count} cards, index says ${t.cards}`,
        });
      }
    }
    if (cards.length !== idxEntry.cardCount) {
      issues.push({
        code: "total-count",
        message: `Deck has ${cards.length} cards, index says ${idxEntry.cardCount}`,
      });
    }
  }

  // duplicate checks
  const normQs = new Map<string, string>();
  const normExs = new Map<string, string>();
  for (const card of cards) {
    const nq = normalize(card.question);
    if (normQs.has(nq)) {
      issues.push({
        cardId: card.id,
        code: "question-duplicate",
        message: `Duplicate question (first seen in ${normQs.get(nq)})`,
      });
    } else {
      normQs.set(nq, card.id);
    }
    const ne = normalize(card.explanation);
    if (normExs.has(ne)) {
      issues.push({
        cardId: card.id,
        code: "explanation-duplicate",
        message: `Duplicate explanation (first seen in ${normExs.get(ne)})`,
      });
    } else {
      normExs.set(ne, card.id);
    }
  }

  // markup and length
  for (const card of cards) {
    if (hasMarkup(card.question) || hasMarkup(card.answer) || hasMarkup(card.explanation)) {
      issues.push({
        cardId: card.id,
        code: "markup-in-text",
        message: "Text contains HTML or markdown",
      });
    }
    if (card.question.length > 200) {
      issues.push({
        cardId: card.id,
        code: "too-long",
        message: `Question too long: ${card.question.length}/200`,
      });
    }
    if (card.answer.length > 160) {
      issues.push({
        cardId: card.id,
        code: "too-long",
        message: `Answer too long: ${card.answer.length}/160`,
      });
    }
    if (card.explanation.length > 400) {
      issues.push({
        cardId: card.id,
        code: "too-long",
        message: `Explanation too long: ${card.explanation.length}/400`,
      });
    }
    if (card.tags.length > 4) {
      issues.push({
        cardId: card.id,
        code: "too-long",
        message: `Too many tags: ${card.tags.length}/4`,
      });
    }
  }

  // quiz checks
  const quizCards = cards.filter((c) => c.quiz !== null);
  if (!seedDeck && cards.length > 0 && quizCards.length / cards.length < 0.9) {
    issues.push({
      code: "quiz-coverage",
      message: `Quiz coverage ${((quizCards.length / cards.length) * 100).toFixed(1)}% is below 90%`,
    });
  }

  for (const card of quizCards) {
    const q = card.quiz!;
    if (q.type === "mc") {
      const opts = new Set(q.options);
      if (opts.size < 4) {
        issues.push({
          cardId: card.id,
          code: "mc-options",
          message: "MC quiz does not have 4 distinct options",
        });
      }
    }
    if (q.type === "tf") {
      if (!q.statement || q.statement.trim().length === 0) {
        issues.push({
          cardId: card.id,
          code: "tf-shape",
          message: "TF quiz is missing a statement",
        });
      }
    }
  }

  // sign checks
  for (const card of cards) {
    if (card.kind === "sign") {
      if (!card.sign) {
        issues.push({
          cardId: card.id,
          code: "sign-missing",
          message: "Sign card missing sign object",
        });
      } else {
        if (!signExists(card.sign.file)) {
          issues.push({
            cardId: card.id,
            code: "sign-file-missing",
            message: `Sign file "${card.sign.file}" not found in public/signs/`,
          });
        }
        if (!card.sign.file.endsWith(".svg")) {
          issues.push({
            cardId: card.id,
            code: "sign-file-missing",
            message: `Sign file "${card.sign.file}" is not .svg`,
          });
        }
        if (card.quiz && card.quiz.type === "tf") {
          issues.push({
            cardId: card.id,
            code: "sign-quiz-type",
            message: "Sign cards must use mc quiz type, not tf",
          });
        }
        const lowerFile = card.sign.file.toLowerCase();
        for (const slug of FORBIDDEN_SLUGS) {
          if (lowerFile.includes(slug)) {
            issues.push({
              cardId: card.id,
              code: "sign-forbidden",
              message: `Sign file name contains forbidden slug "${slug}"`,
            });
          }
        }
      }
    } else {
      if (card.sign) {
        issues.push({
          cardId: card.id,
          code: "sign-unexpected",
          message: "Non-sign card has sign object",
        });
      }
    }
  }

  // quiz pool check — skip for seed decks
  if (!seedDeck && !(deck.id === "mn-class-d" && cards.length < 100)) {
    const mcCount = quizCards.filter((c) => c.quiz?.type === "mc").length;
    const tfCount = quizCards.filter((c) => c.quiz?.type === "tf").length;
    if (mcCount < 40) {
      issues.push({
        code: "quiz-pool-too-small",
        message: `Only ${mcCount} mc quiz cards; need at least 40`,
      });
    }
    if (tfCount < 40) {
      issues.push({
        code: "quiz-pool-too-small",
        message: `Only ${tfCount} tf quiz cards; need at least 40`,
      });
    }
  }

  return issues;
}
