// Flashpile — quiz item shuffler tests
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { shuffleQuizItem } from "../quizItem.ts";
import { mulberry32 } from "../../kernel/rng.ts";
import type { QuizSpec } from "../types.ts";

describe("shuffleQuizItem", () => {
  it("returns tf items unchanged", () => {
    const tf: QuizSpec = { type: "tf", statement: "The sky is blue", answer: true };
    const result = shuffleQuizItem(tf, mulberry32(1));
    expect(result).toEqual(tf);
  });

  it("shuffles mc options", () => {
    const mc: QuizSpec = {
      type: "mc",
      options: ["A", "B", "C", "D"],
      correct: 0,
    };
    const rng = mulberry32(42);
    const results = Array.from({ length: 5 }, () => {
      const r = shuffleQuizItem(mc, rng);
      if (r.type === "mc") return r.options;
      return null;
    });
    // At least one shuffle should differ from original order
    const hasChanged = results.some(
      (opts) => opts && (opts[0] !== "A" || opts[1] !== "B" || opts[2] !== "C" || opts[3] !== "D"),
    );
    expect(hasChanged).toBe(true);
  });

  it("preserves all four options", () => {
    const mc: QuizSpec = {
      type: "mc",
      options: ["Opt1", "Opt2", "Opt3", "Opt4"],
      correct: 2,
    };
    const result = shuffleQuizItem(mc, mulberry32(7));
    if (result.type === "mc") {
      const sorted = [...result.options].sort();
      expect(sorted).toEqual(["Opt1", "Opt2", "Opt3", "Opt4"]);
      // correct option should point to the right answer text
      expect(result.options[result.correct]).toBe("Opt3");
    }
  });

  it("is deterministic with same seed", () => {
    const mc: QuizSpec = {
      type: "mc",
      options: ["W", "X", "Y", "Z"],
      correct: 1,
    };
    const r1 = shuffleQuizItem(mc, mulberry32(99));
    const r2 = shuffleQuizItem(mc, mulberry32(99));
    expect(r1).toEqual(r2);
  });
});
