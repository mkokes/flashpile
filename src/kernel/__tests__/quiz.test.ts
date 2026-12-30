// Flashpile — quiz engine tests (PLAN §5)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { drawQuiz, scoreQuiz, tick, timerRemaining, perTopicBreakdown } from "../quiz.ts";
import type { Card, QuizSpec } from "../../data/types.ts";
import type { CardProgress } from "../progress.ts";
import { mulberry32 } from "../rng.ts";

function makeCard(id: string, topic: string, quiz?: QuizSpec): Card {
  return {
    id,
    topic,
    kind: "recall",
    question: `Q: ${id}`,
    answer: `A: ${id}`,
    explanation: `E: ${id}`,
    cite: { edition: "2026-06", page: 10 },
    tags: [],
    quiz: quiz ?? null,
  };
}

function mcCard(id: string, topic: string): Card {
  return makeCard(id, topic, {
    type: "mc",
    options: [`opt-${id}-0`, `opt-${id}-1`, `opt-${id}-2`, `opt-${id}-3`],
    correct: 0,
  });
}

function tfCard(id: string, topic: string, answer: boolean = true): Card {
  return makeCard(id, topic, {
    type: "tf",
    statement: `Statement for ${id}`,
    answer,
  });
}

describe("drawQuiz", () => {
  it("returns the requested number of items", () => {
    const cards: Card[] = [];
    for (let i = 0; i < 50; i++) {
      cards.push(mcCard(`card-${i}`, "topic-a"));
    }
    const progress: Record<string, CardProgress> = {};
    const rng = mulberry32(42);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    expect(drawn.length).toBe(40);
  });

  it("includes items from every topic with eligible cards", () => {
    const cards: Card[] = [
      mcCard("a-001", "alpha"),
      mcCard("a-002", "alpha"),
      mcCard("b-001", "bravo"),
      mcCard("b-002", "bravo"),
      mcCard("c-001", "charlie"),
      mcCard("c-002", "charlie"),
    ];
    const progress: Record<string, CardProgress> = {};
    const rng = mulberry32(99);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 5, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    const topics = new Set(drawn.map((d) => d.topic));
    expect(topics.has("alpha")).toBe(true);
    expect(topics.has("bravo")).toBe(true);
    expect(topics.has("charlie")).toBe(true);
  });

  it("is reproducible with the same seed", () => {
    const cards: Card[] = [];
    for (let i = 0; i < 60; i++) {
      cards.push(mcCard(`card-${i}`, `topic-${i % 5}`));
    }
    const progress: Record<string, CardProgress> = {};
    const d1 = drawQuiz(
      cards,
      progress,
      { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      mulberry32(123),
    );
    const d2 = drawQuiz(
      cards,
      progress,
      { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      mulberry32(123),
    );
    expect(d1.map((d) => d.cardId)).toEqual(d2.map((d) => d.cardId));
  });

  it("favors learning cards over unseen/know over retired", () => {
    const cards: Card[] = [];
    // 30 learning, 30 unseen, 30 retired — all in same topic
    for (let i = 0; i < 30; i++) cards.push(mcCard(`learn-${i}`, "t"));
    for (let i = 0; i < 30; i++) cards.push(mcCard(`unseen-${i}`, "t"));
    for (let i = 0; i < 30; i++) cards.push(mcCard(`retired-${i}`, "t"));

    const progress: Record<string, CardProgress> = {};
    for (let i = 0; i < 30; i++) {
      progress[`learn-${i}`] = {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: null,
      };
      progress[`retired-${i}`] = {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 2000,
      };
    }

    const rng = mulberry32(555);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 20, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    const learnCount = drawn.filter((d) => d.cardId.startsWith("learn")).length;
    const retiredCount = drawn.filter((d) => d.cardId.startsWith("retired")).length;
    expect(learnCount).toBeGreaterThan(retiredCount);
  });

  it("includes at least 12 mc and 12 tf when pool allows", () => {
    const cards: Card[] = [];
    for (let i = 0; i < 40; i++) cards.push(mcCard(`mc-${i}`, "t"));
    for (let i = 0; i < 40; i++) cards.push(tfCard(`tf-${i}`, "t"));
    const progress: Record<string, CardProgress> = {};
    const rng = mulberry32(777);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    const mcCount = drawn.filter((d) => d.item.type === "mc").length;
    const tfCount = drawn.filter((d) => d.item.type === "tf").length;
    expect(mcCount).toBeGreaterThanOrEqual(12);
    expect(tfCount).toBeGreaterThanOrEqual(12);
  });

  it("triggers TF swap when initial draw has too few tf", () => {
    // Many mc, exactly 12 tf — stratification may yield <12 tf initially
    const cards: Card[] = [];
    for (let i = 0; i < 60; i++) cards.push(mcCard(`mc-${i}`, "t"));
    for (let i = 0; i < 12; i++) cards.push(tfCard(`tf-${i}`, "t"));
    const progress: Record<string, CardProgress> = {};
    for (let seed = 0; seed < 20; seed++) {
      const rng = mulberry32(seed);
      const drawn = drawQuiz(
        cards,
        progress,
        { questionCount: 40, passPercent: 80, timedMinutes: 20 },
        rng,
      );
      const tfCount = drawn.filter((d) => d.item.type === "tf").length;
      expect(tfCount).toBeGreaterThanOrEqual(12);
    }
  });

  it("triggers MC swap when initial draw has too few mc", () => {
    // Many tf, exactly 12 mc
    const cards: Card[] = [];
    for (let i = 0; i < 12; i++) cards.push(mcCard(`mc-${i}`, "t"));
    for (let i = 0; i < 60; i++) cards.push(tfCard(`tf-${i}`, "t"));
    const progress: Record<string, CardProgress> = {};
    for (let seed = 0; seed < 20; seed++) {
      const rng = mulberry32(seed);
      const drawn = drawQuiz(
        cards,
        progress,
        { questionCount: 40, passPercent: 80, timedMinutes: 20 },
        rng,
      );
      const mcCount = drawn.filter((d) => d.item.type === "mc").length;
      expect(mcCount).toBeGreaterThanOrEqual(12);
    }
  });

  it("does not include study-only cards", () => {
    const cards: Card[] = [mcCard("a-001", "t"), makeCard("noquiz-001", "t")];
    const progress: Record<string, CardProgress> = {};
    const rng = mulberry32(1);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 1, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    expect(drawn.every((d) => d.cardId !== "noquiz-001")).toBe(true);
  });

  it("draws from know-status cards", () => {
    const cards: Card[] = [mcCard("know-001", "t")];
    const progress: Record<string, CardProgress> = {
      "know-001": {
        status: "know",
        correctRecalls: 1,
        sessionCount: 1,
        lastResult: "know",
        lastSeenAt: 1000,
      },
    };
    const rng = mulberry32(1);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 1, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    expect(drawn.length).toBe(1);
    expect(drawn[0]!.cardId).toBe("know-001");
  });
});

describe("scoreQuiz", () => {
  function makeDrawnItem(
    cardId: string,
    spec: QuizSpec,
    topic = "t",
  ): { cardId: string; item: QuizSpec; topic: string } {
    return { cardId, item: spec, topic };
  }

  it("passes at ceil(80% of total) with a 40-question set", () => {
    const items = Array.from({ length: 40 }, (_, i) =>
      makeDrawnItem(`c-${i}`, {
        type: "mc",
        options: ["A", "B", "C", "D"],
        correct: 0 as 0 | 1 | 2 | 3,
      }),
    );
    const answers = items.map((it, i) => ({
      cardId: it.cardId,
      selected: i < 32 ? (0 as number) : (1 as number),
    }));
    const s = scoreQuiz(answers, items, 80);
    expect(s.correct).toBe(32);
    expect(s.total).toBe(40);
    expect(s.percent).toBe(80);
    expect(s.passed).toBe(true);
  });

  it("fails at 31 of 40", () => {
    const items = Array.from({ length: 40 }, (_, i) =>
      makeDrawnItem(`c-${i}`, {
        type: "mc",
        options: ["A", "B", "C", "D"],
        correct: 0 as 0 | 1 | 2 | 3,
      }),
    );
    const answers = items.map((it, i) => ({
      cardId: it.cardId,
      selected: i < 31 ? (0 as number) : (1 as number),
    }));
    const s = scoreQuiz(answers, items, 80);
    expect(s.passed).toBe(false);
  });

  it("handles empty answers", () => {
    const s = scoreQuiz([], [], 80);
    expect(s.total).toBe(0);
    expect(s.percent).toBe(0);
    expect(s.passed).toBe(false);
  });

  it("uses passPercent from config (70% threshold)", () => {
    // 10 items, 70% → ceil(7) = 7 needed
    const items = Array.from({ length: 10 }, (_, i) =>
      makeDrawnItem(`c-${i}`, {
        type: "mc",
        options: ["A", "B", "C", "D"],
        correct: 0 as 0 | 1 | 2 | 3,
      }),
    );
    const answers = items.map((it, i) => ({
      cardId: it.cardId,
      selected: i < 7 ? (0 as number) : (1 as number),
    }));
    const s = scoreQuiz(answers, items, 70);
    expect(s.correct).toBe(7);
    expect(s.passed).toBe(true);
  });

  it("handles TF answers", () => {
    const items = [
      makeDrawnItem("tf-1", { type: "tf", statement: "S1", answer: true }),
      makeDrawnItem("tf-2", { type: "tf", statement: "S2", answer: false }),
    ];
    const answers = [
      { cardId: "tf-1", selected: true as boolean },
      { cardId: "tf-2", selected: false as boolean },
    ];
    const s = scoreQuiz(answers, items, 80);
    expect(s.correct).toBe(2);
  });
});

describe("perTopicBreakdown", () => {
  it("rolls up per topic", () => {
    const items = [
      {
        cardId: "a-1",
        item: {
          type: "mc" as const,
          options: ["A", "B", "C", "D"] as [string, string, string, string],
          correct: 0 as 0 | 1 | 2 | 3,
        },
        topic: "signs",
      },
      {
        cardId: "a-2",
        item: {
          type: "mc" as const,
          options: ["A", "B", "C", "D"] as [string, string, string, string],
          correct: 0 as 0 | 1 | 2 | 3,
        },
        topic: "signs",
      },
      {
        cardId: "b-1",
        item: { type: "tf" as const, statement: "S", answer: true },
        topic: "speed",
      },
    ];
    const answers = [
      { cardId: "a-1", selected: 0 as number },
      { cardId: "a-2", selected: 1 as number },
      { cardId: "b-1", selected: true as boolean },
    ];
    const rows = perTopicBreakdown(answers, items);
    const signs = rows.find((r) => r.topic === "signs")!;
    const speed = rows.find((r) => r.topic === "speed")!;
    expect(signs.correct).toBe(1);
    expect(signs.asked).toBe(2);
    expect(speed.correct).toBe(1);
    expect(speed.asked).toBe(1);
  });

  it("uses topic names when provided", () => {
    const items = [
      {
        cardId: "c-1",
        item: {
          type: "mc" as const,
          options: ["A", "B", "C", "D"] as [string, string, string, string],
          correct: 0 as 0 | 1 | 2 | 3,
        },
        topic: "signs",
      },
    ];
    const answers = [{ cardId: "c-1", selected: 0 as number }];
    const names = new Map([["signs", "Signs & Signals"]]);
    const rows = perTopicBreakdown(answers, items, names);
    expect(rows[0]!.name).toBe("Signs & Signals");
  });
});

describe("tick and timerRemaining", () => {
  it("counts elapsed time", () => {
    const state = { kind: "countdown" as const, startedAt: 1000, totalSeconds: 1200 };
    const elapsed = tick(state, 106000);
    expect(elapsed).toBe(105000);
  });

  it("countdown remaining decreases", () => {
    const state = { kind: "countdown" as const, startedAt: 0, totalSeconds: 60 };
    const remaining = timerRemaining(state, 30000);
    expect(remaining).toBe(30000);
  });

  it("countdown remaining bottoms at zero", () => {
    const state = { kind: "countdown" as const, startedAt: 0, totalSeconds: 10 };
    expect(timerRemaining(state, 20000)).toBe(0);
  });

  it("countup shows elapsed", () => {
    const state = { kind: "countup" as const, startedAt: 0, totalSeconds: 0 };
    expect(timerRemaining(state, 45000)).toBe(45000);
  });

  it("countdown expiry: remaining hits 0", () => {
    const state = { kind: "countdown" as const, startedAt: 0, totalSeconds: 10 };
    const remaining = timerRemaining(state, 15000);
    expect(remaining).toBe(0);
  });

  it("ticks at real-world rate (1 wall second = 1 game second)", () => {
    const state = { kind: "countdown" as const, startedAt: 0, totalSeconds: 60 };
    // Simulate 1-second intervals: every tick should advance by ~1 second
    const t0 = tick(state, 0);
    expect(t0).toBe(0);
    const t1 = tick(state, 1000);
    expect(t1).toBe(1000);
    const t2 = tick(state, 2000);
    expect(t2).toBe(2000);
    // No quadratic accumulation
    const t3 = tick(state, 3100);
    expect(t3).toBe(3100);
  });

  it("FP-9-04: timerRemaining returns 0 when countdown has elapsed", () => {
    // The timer expires when Date.now() passes startedAt + totalSeconds*1000
    const state = { kind: "countdown" as const, startedAt: 0, totalSeconds: 10 };
    // At 10,000 ms the timer has exactly 0 remaining
    expect(timerRemaining(state, 10000)).toBe(0);
    // At 15,000 ms the timer is past due, still 0
    expect(timerRemaining(state, 15000)).toBe(0);
    // Before expiry it's positive
    expect(timerRemaining(state, 5000)).toBe(5000);
  });
});

describe("short pool", () => {
  it("draws all available when pool < questionCount", () => {
    const cards: Card[] = [];
    for (let i = 0; i < 10; i++) {
      cards.push(mcCard(`card-${i}`, "topic-x"));
    }
    const progress: Record<string, CardProgress> = {};
    const rng = mulberry32(1);
    const drawn = drawQuiz(
      cards,
      progress,
      { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      rng,
    );
    expect(drawn.length).toBe(10);
  });

  it("80% pass threshold works on short pool", () => {
    // 10 items, 80% → ceil(8) = 8 needed
    const items = Array.from({ length: 10 }, (_, i) => ({
      cardId: `c-${i}`,
      item: {
        type: "mc" as const,
        options: ["A", "B", "C", "D"] as [string, string, string, string],
        correct: 0 as 0 | 1 | 2 | 3,
      },
      topic: "t",
    }));
    const answers = items.map((it, i) => ({
      cardId: it.cardId,
      selected: i < 8 ? (0 as number) : (1 as number),
    }));
    const s = scoreQuiz(answers, items, 80);
    expect(s.correct).toBe(8);
    expect(s.total).toBe(10);
    expect(s.percent).toBe(80);
    expect(s.passed).toBe(true);
  });

  it("7 of 10 is a fail", () => {
    const items = Array.from({ length: 10 }, (_, i) => ({
      cardId: `c-${i}`,
      item: {
        type: "mc" as const,
        options: ["A", "B", "C", "D"] as [string, string, string, string],
        correct: 0 as 0 | 1 | 2 | 3,
      },
      topic: "t",
    }));
    const answers = items.map((it, i) => ({
      cardId: it.cardId,
      selected: i < 7 ? (0 as number) : (1 as number),
    }));
    const s = scoreQuiz(answers, items, 80);
    expect(s.passed).toBe(false);
  });
});

import { shuffleQuizItem } from "../../data/quizItem.ts";

describe("FP-9-05: option shuffling", () => {
  it("produces independent permutations per item (not gated on id length)", () => {
    // 40 MC items, all with same-length card ids
    const items = Array.from({ length: 40 }, (_, i) => ({
      cardId: `signs-${String(i + 1).padStart(3, "0")}`,
      item: {
        type: "mc" as const,
        options: ["A", "B", "C", "D"] as [string, string, string, string],
        correct: 0 as 0 | 1 | 2 | 3,
      },
      topic: "signs",
    }));

    const seed = 42;
    const shuffled = items.map((d, i) => ({
      ...d,
      item: shuffleQuizItem(d.item, mulberry32(seed + i * 7919)),
    }));

    const positions = shuffled.map((d) => (d.item as { type: "mc"; correct: number }).correct);
    // All correct positions should NOT be the same constant
    const unique = new Set(positions);
    expect(unique.size).toBeGreaterThan(1);
  });

  it("shuffle is deterministic for same seed+index", () => {
    const item = {
      type: "mc" as const,
      options: ["one", "two", "three", "four"] as [string, string, string, string],
      correct: 2 as 0 | 1 | 2 | 3,
    };
    const a = shuffleQuizItem(item, mulberry32(123));
    const b = shuffleQuizItem(item, mulberry32(123));
    expect(a).toEqual(b);
  });
});
