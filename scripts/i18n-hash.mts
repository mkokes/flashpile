// Flashpile — i18n hash: compute sourceHash for a topic (plan §5)
// Usage: npm run i18n:hash -- signs
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sourceHash } from "../src/data/overlay.ts";
import type { Deck } from "../src/data/types.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const decksDir = resolve(repoRoot, "src", "data", "decks");

const topic = process.argv[2];
if (!topic) {
  console.error("Usage: npm run i18n:hash -- <topic>");
  console.error("Example: npm run i18n:hash -- signs");
  process.exit(1);
}

const deckPath = resolve(decksDir, "mn-class-d.json");
const deck: Deck = JSON.parse(readFileSync(deckPath, "utf-8"));

const topicCards = deck.cards.filter((c) => c.topic === topic);
if (topicCards.length === 0) {
  console.error(`Topic "${topic}" not found in mn-class-d.json`);
  const topics = [...new Set(deck.cards.map((c) => c.topic))];
  console.error(`Available topics: ${topics.join(", ")}`);
  process.exit(1);
}

const hash = sourceHash(topicCards);
console.log(`${topic}: ${hash} (${topicCards.length} cards)`);
