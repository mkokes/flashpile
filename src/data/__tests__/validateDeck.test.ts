// Flashpile — validator unit tests (one failing case per rule, PLAN §3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { validateDeck } from "../validateDeck.ts";
import type { DeckIndex } from "../types.ts";

const signExists = (_f: string) => true;

const baseIndex: DeckIndex = {
  schemaVersion: 1,
  manual: {
    id: "mn-drivers-manual",
    title: "Minnesota Driver's Manual",
    publisher: "DPS",
    edition: "2026-06",
    editionLabel: "June 2026",
    url: "https://example.com",
  },
  decks: [
    {
      id: "test",
      title: "Test",
      shortTitle: "Test",
      subject: "Test",
      manualId: "mn-drivers-manual",
      file: "test.json",
      quiz: { questionCount: 40, passPercent: 80, timedMinutes: 20 },
      live: true,
      cardCount: 1,
      topics: [{ id: "signs", name: "Signs", pages: "1", cards: 1 }],
    },
  ],
};

function card(overrides: Record<string, unknown> = {}) {
  return {
    id: "signs-001",
    topic: "signs",
    kind: "recall" as const,
    question: "What is 2+2?",
    answer: "4",
    explanation: "Basic math.",
    cite: { edition: "2026-06", page: 10 },
    tags: ["math"],
    quiz: {
      type: "mc" as const,
      options: ["4", "5", "6", "7"] as [string, string, string, string],
      correct: 0 as const,
    },
    ...overrides,
  };
}

describe("validateDeck", () => {
  it("detects duplicate ids", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card(), card()] },
      signExists,
    );
    expect(issues.some((i) => i.code === "id-duplicate")).toBe(true);
  });

  it("detects bad id format", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ id: "bad_id" })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "id-format")).toBe(true);
  });

  it("detects id-topic-mismatch", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ id: "other-001", topic: "signs" })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "id-topic-mismatch")).toBe(true);
  });

  it("detects cite-missing", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ cite: undefined })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "cite-missing")).toBe(true);
  });

  it("detects cite-edition mismatch", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ cite: { edition: "2024-12", page: 10 } })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "cite-edition")).toBe(true);
  });

  it("detects cite-page-range out of bounds", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ cite: { edition: "2026-06", page: 999 } })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "cite-page-range")).toBe(true);
  });

  it("detects topic-unknown", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ topic: "nonexistent" })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "topic-unknown")).toBe(true);
  });

  it("detects topic-count mismatch", () => {
    const idx = {
      ...baseIndex,
      decks: [
        {
          ...baseIndex.decks[0]!,
          cardCount: 2,
          topics: [{ id: "signs", name: "Signs", pages: "1", cards: 2 }],
        },
      ],
    };
    const issues = validateDeck(
      idx,
      { id: "test", manual: { edition: "2026-06" }, cards: [card()] },
      signExists,
    );
    expect(issues.some((i) => i.code === "topic-count")).toBe(true);
  });

  it("detects total-count mismatch", () => {
    const idx = {
      ...baseIndex,
      decks: [
        {
          ...baseIndex.decks[0]!,
          cardCount: 99,
          topics: [{ id: "signs", name: "Signs", pages: "1", cards: 99 }],
        },
      ],
    };
    const issues = validateDeck(
      idx,
      { id: "test", manual: { edition: "2026-06" }, cards: [card()] },
      signExists,
    );
    expect(issues.some((i) => i.code === "total-count")).toBe(true);
  });

  it("detects question-duplicate", () => {
    const c = card();
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [c, card({ id: "signs-002" })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "question-duplicate")).toBe(true);
  });

  it("detects explanation-duplicate", () => {
    const c = card();
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [c, card({ id: "signs-002", question: "Different?" })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "explanation-duplicate")).toBe(true);
  });

  it("detects markup-in-text with HTML", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ question: "What is <b>2+2</b>?" })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "markup-in-text")).toBe(true);
  });

  it("detects markup-in-text with markdown", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ explanation: "**Bold** text" })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "markup-in-text")).toBe(true);
  });

  it("detects too-long question", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ question: "x".repeat(201) })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "too-long" && i.message.includes("Question"))).toBe(true);
  });

  it("detects too-long answer", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ answer: "x".repeat(161) })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "too-long" && i.message.includes("Answer"))).toBe(true);
  });

  it("detects too-long explanation", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ explanation: "x".repeat(401) })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "too-long" && i.message.includes("Explanation"))).toBe(
      true,
    );
  });

  it("detects too many tags", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ tags: ["a", "b", "c", "d", "e"] })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "too-long" && i.message.includes("tags"))).toBe(true);
  });

  it("detects quiz-coverage below 90%", () => {
    const c1 = card({ id: "signs-001", quiz: null });
    const c2 = card({ id: "signs-002", quiz: null, question: "Q2", explanation: "E2" });
    const c3 = card({ id: "signs-003", quiz: null, question: "Q3", explanation: "E3" });
    const c4 = card({ id: "signs-004", quiz: null, question: "Q4", explanation: "E4" });
    const oneWith = card({ id: "signs-005", question: "Q5", explanation: "E5" });
    const idx = {
      ...baseIndex,
      decks: [
        {
          ...baseIndex.decks[0]!,
          cardCount: 5,
          topics: [{ id: "signs", name: "Signs", pages: "1", cards: 5 }],
        },
      ],
    };
    const issues = validateDeck(
      idx,
      { id: "test", manual: { edition: "2026-06" }, cards: [c1, c2, c3, c4, oneWith] },
      signExists,
    );
    expect(issues.some((i) => i.code === "quiz-coverage")).toBe(true);
  });

  it("detects mc-options with duplicates", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ quiz: { type: "mc", options: ["a", "a", "b", "c"], correct: 0 } })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "mc-options")).toBe(true);
  });

  it("detects tf-shape with no statement", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ quiz: { type: "tf", statement: "", answer: true } })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "tf-shape")).toBe(true);
  });

  it("detects sign-quiz-type when sign card uses tf", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [
          card({
            kind: "sign",
            sign: { file: "stop.svg", alt: "Stop", name: "Stop" },
            quiz: { type: "tf", statement: "Something", answer: true },
          }),
        ],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "sign-quiz-type")).toBe(true);
  });

  it("detects sign-missing on sign card", () => {
    const issues = validateDeck(
      baseIndex,
      { id: "test", manual: { edition: "2026-06" }, cards: [card({ kind: "sign" })] },
      signExists,
    );
    expect(issues.some((i) => i.code === "sign-missing")).toBe(true);
  });

  it("detects sign-file-missing", () => {
    const noSign = (_f: string) => false;
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ kind: "sign", sign: { file: "nope.svg", alt: "X", name: "X" } })],
      },
      noSign,
    );
    expect(issues.some((i) => i.code === "sign-file-missing")).toBe(true);
  });

  it("detects sign-unexpected on non-sign card", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [card({ kind: "recall", sign: { file: "stop.svg", alt: "Stop", name: "Stop" } })],
      },
      signExists,
    );
    expect(issues.some((i) => i.code === "sign-unexpected")).toBe(true);
  });

  it("detects sign-forbidden slugs", () => {
    const issues = validateDeck(
      baseIndex,
      {
        id: "test",
        manual: { edition: "2026-06" },
        cards: [
          card({ kind: "sign", sign: { file: "interstate-94.svg", alt: "I-94", name: "I-94" } }),
        ],
      },
      (_f: string) => true,
    );
    expect(issues.some((i) => i.code === "sign-forbidden")).toBe(true);
  });

  it("detects quiz-pool-too-small", () => {
    // Need enough cards to trigger non-seed path
    const cards = Array.from({ length: 100 }, (_, i) =>
      card({
        id: `signs-${String(i + 1).padStart(3, "0")}`,
        question: `Q${i}`,
        explanation: `E${i}`,
      }),
    );
    const idx = {
      ...baseIndex,
      decks: [
        {
          ...baseIndex.decks[0]!,
          cardCount: 100,
          topics: [{ id: "signs", name: "Signs", pages: "1", cards: 100 }],
        },
      ],
    };
    const issues = validateDeck(
      idx,
      { id: "test", manual: { edition: "2026-06" }, cards },
      signExists,
    );
    expect(issues.some((i) => i.code === "quiz-pool-too-small")).toBe(true);
  });
});
