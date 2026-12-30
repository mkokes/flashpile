// Flashpile — i18n report: coverage, per-topic counts, identical-to-English scan
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Deck, DeckOverlay } from "../src/data/types.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const decksDir = resolve(repoRoot, "src", "data", "decks");
const overlaysDir = resolve(decksDir, "overlays");

const deckPath = resolve(decksDir, "mn-class-d.json");
const deck: Deck = JSON.parse(readFileSync(deckPath, "utf-8"));

const englishById = new Map(deck.cards.map((c) => [c.id, c]));

if (!existsSync(overlaysDir)) {
  console.log("No overlays directory found.");
  console.log(`\nCoverage: 0/${deck.cards.length} (0%)`);
  process.exit(0);
}

const overlayFiles = readdirSync(overlaysDir).filter((f) => f.endsWith(".json"));

if (overlayFiles.length === 0) {
  console.log("No overlay files found.");
  console.log(`\nCoverage: 0/${deck.cards.length} (0%)`);
  process.exit(0);
}

// Group by locale
const byLocale = new Map<string, DeckOverlay[]>();
for (const filename of overlayFiles) {
  const ovPath = resolve(overlaysDir, filename);
  const ov: DeckOverlay = JSON.parse(readFileSync(ovPath, "utf-8"));
  if (!byLocale.has(ov.locale)) byLocale.set(ov.locale, []);
  byLocale.get(ov.locale)!.push(ov);
}

console.log("=== i18n Coverage Report ===\n");

let totalIdentical = 0;

for (const [locale, overlays] of byLocale) {
  const allIds = new Set<string>();
  const perTopic: Record<string, number> = {};

  for (const ov of overlays) {
    const count = Object.keys(ov.cards).length;
    perTopic[ov.topic] = count;
    for (const id of Object.keys(ov.cards)) allIds.add(id);
  }

  const pct = ((allIds.size / deck.cards.length) * 100).toFixed(1);
  console.log(`${locale}: ${allIds.size}/${deck.cards.length} (${pct}%)`);

  // Per-topic
  for (const [topic, count] of Object.entries(perTopic).sort()) {
    const total = deck.cards.filter((c) => c.topic === topic).length;
    console.log(`  ${topic}: ${count}/${total}`);
  }

  // Identical-to-English scan
  console.log(`\n  Strings identical to English (byte-for-byte):`);
  let localeIdentical = 0;
  for (const ov of overlays) {
    for (const [cardId, oc] of Object.entries(ov.cards)) {
      const en = englishById.get(cardId);
      if (!en) continue;

      const checks: [string, string, string][] = [
        ["question", en.question, oc.question],
        ["answer", en.answer, oc.answer],
        ["explanation", en.explanation, oc.explanation],
      ];

      if (en.quiz?.type === "mc" && oc.quiz?.type === "mc") {
        for (let i = 0; i < 4; i++) {
          checks.push([`mc option ${i + 1}`, en.quiz.options[i]!, oc.quiz.options[i]!]);
        }
      } else if (en.quiz?.type === "tf" && oc.quiz?.type === "tf") {
        checks.push(["tf statement", en.quiz.statement, oc.quiz.statement]);
      }

      if (en.sign && oc.sign) {
        checks.push(["sign name", en.sign.name, oc.sign.name]);
        checks.push(["sign alt", en.sign.alt, oc.sign.alt]);
      }

      for (const [field, enVal, ovVal] of checks) {
        if (enVal === ovVal && enVal.length > 0) {
          console.log(
            `    ${cardId} ${field}: "${enVal.slice(0, 60)}${enVal.length > 60 ? "..." : ""}"`,
          );
          localeIdentical++;
        }
      }
    }
  }

  totalIdentical += localeIdentical;
  if (localeIdentical === 0) console.log("    (none)");
  console.log(`  Total identical strings: ${localeIdentical}\n`);
}

console.log(`Total identical strings across all locales: ${totalIdentical}`);
