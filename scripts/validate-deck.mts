// Flashpile — deck validation CLI (PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { validateDeck } from "../src/data/validateDeck.ts";
import { validateOverlay, checkCoverage } from "../src/data/validateOverlay.ts";
import { isOverlay } from "../src/data/overlay.ts";
import type { DeckIndex, Deck, DeckOverlay } from "../src/data/types.ts";
import type { Locale } from "../src/i18n/locales.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const signsDir = resolve(repoRoot, "public", "signs");
const decksDir = resolve(repoRoot, "src", "data", "decks");
const overlaysDir = resolve(decksDir, "overlays");

function signExists(file: string): boolean {
  return existsSync(resolve(signsDir, file));
}

function readJSON<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf-8")) as T;
}

const indexPath = resolve(decksDir, "index.json");
const index: DeckIndex = readJSON(indexPath);

let exitCode = 0;
const issuesByDeck = new Map<string, number>();

for (const entry of index.decks) {
  if (!entry.live) continue;
  try {
    const deckPath = resolve(decksDir, entry.file);
    const deck: Deck = readJSON(deckPath);
    const isSeed = deck.cards.length < 400;
    const issues = validateDeck(index, deck, signExists, { seedDeck: isSeed });

    if (issues.length > 0) {
      console.error(`Deck "${entry.id}" has ${issues.length} issue(s):`);
      for (const issue of issues) {
        const prefix = issue.cardId ? `[${issue.cardId}] ` : "";
        console.error(`  ${prefix}[${issue.code}] ${issue.message}`);
      }
      exitCode = 1;
      issuesByDeck.set(entry.id, (issuesByDeck.get(entry.id) ?? 0) + issues.length);
    } else {
      console.log(`Deck "${entry.id}": valid (${deck.cards.length} cards)`);
    }
  } catch (err) {
    console.error(`Deck "${entry.id}" failed to load:`, err);
    exitCode = 1;
  }
}

// ── Overlay validation ──

const listedLocales: Locale[] = (index.locales ?? []) as Locale[];

if (existsSync(overlaysDir)) {
  const overlayFiles = readdirSync(overlaysDir).filter((f) => f.endsWith(".json"));

  if (overlayFiles.length > 0) {
    console.log(`\nOverlays: ${overlayFiles.length} file(s)`);

    // Load all decks for overlay validation
    const deckCache = new Map<string, Deck>();
    for (const entry of index.decks) {
      if (!entry.live) continue;
      try {
        const deckPath = resolve(decksDir, entry.file);
        deckCache.set(entry.id, readJSON<Deck>(deckPath));
      } catch {
        // already reported above
      }
    }

    // Per-locale coverage tracking
    const coverageByLocale = new Map<string, { covered: number; total: number }>();
    const overlaysByLocale = new Map<string, DeckOverlay[]>();

    for (const filename of overlayFiles) {
      const ovPath = resolve(overlaysDir, filename);
      let overlay: DeckOverlay;
      try {
        overlay = readJSON<DeckOverlay>(ovPath);
      } catch (err) {
        console.error(`Overlay "${filename}" failed to parse:`, err);
        exitCode = 1;
        continue;
      }

      if (!isOverlay(overlay)) {
        console.error(`Overlay "${filename}" is not a valid DeckOverlay (missing required fields)`);
        exitCode = 1;
        continue;
      }

      const deck = deckCache.get(overlay.deckId);
      if (!deck) {
        console.error(`Overlay "${filename}" references unknown deck "${overlay.deckId}"`);
        exitCode = 1;
        continue;
      }

      const ovIssues = validateOverlay(index, deck, overlay, filename);
      if (ovIssues.length > 0) {
        console.error(`Overlay "${filename}" has ${ovIssues.length} issue(s):`);
        for (const issue of ovIssues) {
          const prefix = issue.cardId ? `[${issue.cardId}] ` : "";
          console.error(`  ${prefix}[${issue.code}] ${issue.message}`);
        }
        exitCode = 1;
      } else {
        console.log(`  ${filename}: valid (${Object.keys(overlay.cards).length} cards)`);
      }

      // Track coverage
      const loc = overlay.locale;
      if (!overlaysByLocale.has(loc)) overlaysByLocale.set(loc, []);
      overlaysByLocale.get(loc)!.push(overlay);
    }

    // Per-locale coverage report
    for (const [locale, ovs] of overlaysByLocale) {
      const deck = deckCache.get(ovs[0]?.deckId ?? "");
      if (!deck) continue;
      const cov = checkCoverage(index, deck, ovs);
      coverageByLocale.set(locale, { covered: cov.covered, total: cov.total });

      for (const issue of cov.issues) {
        console.error(`  [${issue.code}] ${issue.message}`);
        exitCode = 1;
      }
    }

    // Print per-locale coverage always
    console.log("");
    for (const [locale, cov] of coverageByLocale) {
      const pct = cov.total > 0 ? ((cov.covered / cov.total) * 100).toFixed(0) : "0";
      console.log(`  ${locale}: ${cov.covered}/${cov.total} (${pct}%)`);
    }

    // Hard-fail when a listed locale is incomplete
    for (const loc of listedLocales) {
      const cov = coverageByLocale.get(loc);
      if (!cov || cov.covered < cov.total) {
        const covered = cov?.covered ?? 0;
        const total = cov?.total ?? 0;
        console.error(
          `\nLocale "${loc}" is listed in index.locales but coverage is incomplete: ${covered}/${total}`,
        );
        exitCode = 1;
      }
    }
  }
}

process.exit(exitCode);
