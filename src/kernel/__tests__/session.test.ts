// Flashpile — session queue tests (PLAN §4.3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { nextStudyQueue, stillLearningQueue, hasLearningCards } from "../session.ts";
import type { CardProgress } from "../progress.ts";
import { mulberry32 } from "../rng.ts";

describe("nextStudyQueue", () => {
  it("puts learning cards first", () => {
    const cards: Record<string, CardProgress> = {
      a: {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: null,
      },
      b: {
        status: "unseen",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: null,
        lastSeenAt: null,
      },
      c: {
        status: "know",
        correctRecalls: 1,
        sessionCount: 1,
        lastResult: "know",
        lastSeenAt: 1000,
      },
      d: {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 2000,
      },
    };
    const rng = mulberry32(123);
    const deckCardIds = ["a", "b", "c", "d"];
    const queue = nextStudyQueue(cards, deckCardIds, rng);
    // learning cards (a) come before unseen+know (b, c)
    expect(queue.indexOf("a")).toBeLessThan(queue.indexOf("b"));
    expect(queue.indexOf("a")).toBeLessThan(queue.indexOf("c"));
    // retired (d) is excluded
    expect(queue).not.toContain("d");
    expect(queue.length).toBe(3);
  });

  it("is reproducible with the same seed", () => {
    const cards: Record<string, CardProgress> = {};
    for (let i = 0; i < 10; i++) {
      cards[`card-${i}`] = {
        status: "unseen",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: null as "know" | "dontknow" | null,
        lastSeenAt: null,
      };
    }
    const deckCardIds = Object.keys(cards);
    const q1 = nextStudyQueue(cards, deckCardIds, mulberry32(42));
    const q2 = nextStudyQueue(cards, deckCardIds, mulberry32(42));
    expect(q1).toEqual(q2);
  });

  it("FP-9-01: empty progress produces queue from deck card IDs", () => {
    const cards: Record<string, CardProgress> = {};
    const deckCardIds = ["a", "b", "c", "d", "e"];
    const rng = mulberry32(1);
    const queue = nextStudyQueue(cards, deckCardIds, rng);
    expect(queue.length).toBe(5);
    expect(queue).toContain("a");
    expect(queue).toContain("b");
    expect(queue).toContain("c");
    expect(queue).toContain("d");
    expect(queue).toContain("e");
  });

  it("returns empty queue when all cards are retired", () => {
    const cards: Record<string, CardProgress> = {};
    for (const id of ["a", "b", "c"]) {
      cards[id] = {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 2000,
      };
    }
    const rng = mulberry32(1);
    const queue = nextStudyQueue(cards, ["a", "b", "c"], rng);
    expect(queue.length).toBe(0);
  });
});

describe("stillLearningQueue", () => {
  it("includes learning and retired cards", () => {
    const cards: Record<string, CardProgress> = {
      a: {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: null,
      },
      b: {
        status: "unseen",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: null,
        lastSeenAt: null,
      },
      c: {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 2000,
      },
    };
    const rng = mulberry32(1);
    const queue = stillLearningQueue(cards, rng);
    expect(queue).toContain("a");
    expect(queue).toContain("c");
    expect(queue).not.toContain("b");
    expect(queue.length).toBe(2);
  });
});

describe("hasLearningCards", () => {
  it("returns true when learning cards exist", () => {
    const cards: Record<string, CardProgress> = {
      a: {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: null,
      },
    };
    expect(hasLearningCards(cards)).toBe(true);
  });

  it("returns false when no learning cards", () => {
    const cards: Record<string, CardProgress> = {
      a: {
        status: "know",
        correctRecalls: 1,
        sessionCount: 1,
        lastResult: "know",
        lastSeenAt: 1000,
      },
    };
    expect(hasLearningCards(cards)).toBe(false);
  });
});
