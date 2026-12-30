// Flashpile — deck validation CLI (PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { validateDeck } from "../src/data/validateDeck.ts";
import type { DeckIndex, Deck } from "../src/data/types.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const signsDir = resolve(repoRoot, "public", "signs");
const decksDir = resolve(repoRoot, "src", "data", "decks");

function signExists(file: string): boolean {
  return existsSync(resolve(signsDir, file));
}

function readJSON<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

const indexPath = resolve(decksDir, "index.json");
const index: DeckIndex = readJSON(indexPath);

let exitCode = 0;

for (const entry of index.decks) {
  if (!entry.live) continue;
  try {
    const deckPath = resolve(decksDir, entry.file);
    const deck: Deck = readJSON(deckPath);
    const isSeed = deck.cards.length < 400; // seed or partial WIP deck
    const issues = validateDeck(index, deck, signExists, { seedDeck: isSeed });

    if (issues.length > 0) {
      console.error(`Deck "${entry.id}" has ${issues.length} issue(s):`);
      for (const issue of issues) {
        const prefix = issue.cardId ? `[${issue.cardId}] ` : "";
        console.error(`  ${prefix}[${issue.code}] ${issue.message}`);
      }
      exitCode = 1;
    } else {
      console.log(`Deck "${entry.id}": valid (${deck.cards.length} cards)`);
    }
  } catch (err) {
    console.error(`Deck "${entry.id}" failed to load:`, err);
    exitCode = 1;
  }
}

process.exit(exitCode);
