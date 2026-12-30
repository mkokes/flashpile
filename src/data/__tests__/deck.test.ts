// Flashpile — real seed deck validation test (PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { loadDeckIndex, loadDeck } from "../decks.ts";
import { validateDeck } from "../validateDeck.ts";

const signFiles = ["stop.svg", "yield.svg", "do-not-enter.svg"];
function signExists(f: string) {
  return signFiles.includes(f);
}

describe("seed deck mn-class-d", () => {
  it("validates with no issues", () => {
    const index = loadDeckIndex();
    const deck = loadDeck("mn-class-d");
    const issues = validateDeck(index, deck, signExists, { seedDeck: true });
    expect(issues).toEqual([]);
  });
});
