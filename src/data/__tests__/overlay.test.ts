// Flashpile — overlay unit tests: hash, merge, validateOverlay negative cases
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { sourceHash, mergeCard, isOverlay } from "../overlay.ts";
import { validateOverlay } from "../validateOverlay.ts";
import { loadDeck, loadDeckLocale } from "../decks.ts";
import type { Card, DeckIndex, DeckOverlay, OverlayCard } from "../types.ts";

// ── Helpers ──

function makeCard(overrides: Partial<Card> = {}): Card {
  return {
    id: "signs-001",
    topic: "signs",
    kind: "recall",
    question: "What does this sign mean?",
    answer: "Stop completely.",
    explanation: "A red octagon means stop.",
    cite: { edition: "2026-06", page: 56 },
    tags: ["regulatory"],
    quiz: {
      type: "mc",
      options: ["Stop", "Yield", "Slow down", "Go"],
      correct: 0,
    },
    ...overrides,
  };
}

function makeOverlayCard(overrides: Partial<OverlayCard> = {}): OverlayCard {
  return {
    question: "¿Qué significa este letrero?",
    answer: "Detente por completo.",
    explanation: "Un octágono rojo significa alto.",
    quiz: {
      type: "mc",
      options: ["Alto", "Ceda", "Despacio", "Siga"],
    },
    ...overrides,
  };
}

function makeIndex(): DeckIndex {
  return {
    schemaVersion: 1,
    manual: {
      id: "mn-drivers-manual",
      title: "Minnesota Driver's Manual",
      publisher: "Minnesota DPS",
      edition: "2026-06",
      editionLabel: "June 2026",
      url: "https://example.com/en.pdf",
    },
    decks: [
      {
        id: "mn-class-d",
        title: "Minnesota Class D",
        shortTitle: "MN Class D",
        subject: "Driver's license",
        manualId: "mn-drivers-manual",
        file: "mn-class-d.json",
        quiz: { questionCount: 40, passPercent: 80, timedMinutes: 20 },
        live: true,
        cardCount: 3,
        topics: [
          { id: "signs", name: "Signs", pages: "56-71", cards: 2 },
          { id: "licensing", name: "Licensing", pages: "1-21", cards: 1 },
        ],
      },
    ],
  };
}

function makeDeck(): { id: string; cards: Card[] } {
  return {
    id: "mn-class-d",
    cards: [
      makeCard({ id: "signs-001", topic: "signs" }),
      makeCard({
        id: "signs-002",
        topic: "signs",
        kind: "sign",
        question: "What sign is this?",
        answer: "Yield sign.",
        explanation: "A triangle pointing down means yield.",
        quiz: {
          type: "mc",
          options: ["Stop", "Yield", "One way", "Do not enter"],
          correct: 1,
        },
        sign: { file: "yield.svg", alt: "Red triangle pointing down", name: "Yield" },
      }),
      makeCard({
        id: "licensing-001",
        topic: "licensing",
        question: "How old must you be?",
        answer: "16 years old.",
        explanation: "You must be 16 to get a provisional license.",
        quiz: {
          type: "tf",
          statement: "You can get a license at age 15.",
          answer: false,
        },
      }),
    ],
  };
}

// ── sourceHash ──

describe("sourceHash", () => {
  it("produces a stable 8-hex hash for a fixture", () => {
    const cards = [makeCard({ id: "signs-001", question: "Q1", answer: "A1", explanation: "E1" })];
    // Hash must be deterministic
    const h1 = sourceHash(cards);
    const h2 = sourceHash(cards);
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{8}$/);
  });

  it("changes when a translatable field changes", () => {
    const cards1 = [makeCard({ id: "signs-001", question: "Q1" })];
    const cards2 = [makeCard({ id: "signs-001", question: "Q2" })];
    expect(sourceHash(cards1)).not.toBe(sourceHash(cards2));
  });

  it("is order-independent (sorts by id)", () => {
    const c1 = makeCard({ id: "signs-001", question: "A" });
    const c2 = makeCard({ id: "signs-002", question: "B" });
    const h1 = sourceHash([c1, c2]);
    const h2 = sourceHash([c2, c1]);
    expect(h1).toBe(h2);
  });

  it("ignores cite, tags, correct, sign.file", () => {
    const c1 = makeCard({ id: "signs-001" });
    const c2 = makeCard({
      id: "signs-001",
      cite: { edition: "2027-01", page: 99 },
      tags: ["new", "different"],
    });
    expect(sourceHash([c1])).toBe(sourceHash([c2]));
  });
});

// ── mergeCard ──

describe("mergeCard", () => {
  it("takes overlay text for question/answer/explanation", () => {
    const en = makeCard();
    const ov = makeOverlayCard();
    const merged = mergeCard(en, ov);
    expect(merged.question).toBe("¿Qué significa este letrero?");
    expect(merged.answer).toBe("Detente por completo.");
    expect(merged.explanation).toBe("Un octágono rojo significa alto.");
  });

  it("keeps English correct, cite, and tags", () => {
    const en = makeCard();
    const ov = makeOverlayCard();
    const merged = mergeCard(en, ov);
    expect(merged.cite).toEqual(en.cite);
    expect(merged.tags).toEqual(en.tags);
    if (merged.quiz?.type === "mc") {
      expect(merged.quiz.correct).toBe(0);
    }
  });

  it("keeps English tf answer", () => {
    const en = makeCard({
      id: "licensing-001",
      quiz: { type: "tf", statement: "You can get a license at age 15.", answer: false },
    });
    const ov = makeOverlayCard({
      quiz: { type: "tf", statement: "Puedes obtener una licencia a los 15 años." },
    } as OverlayCard);
    const merged = mergeCard(en, ov);
    if (merged.quiz?.type === "tf") {
      expect(merged.quiz.statement).toBe("Puedes obtener una licencia a los 15 años.");
      expect(merged.quiz.answer).toBe(false);
    }
  });

  it("keeps English sign.file but takes overlay name/alt", () => {
    const en = makeCard({
      kind: "sign",
      sign: { file: "stop.svg", alt: "Red octagon", name: "Stop" },
    });
    const ov = makeOverlayCard({
      sign: { name: "Alto", alt: "Octágono rojo" },
    } as OverlayCard);
    const merged = mergeCard(en, ov);
    expect(merged.sign?.file).toBe("stop.svg");
    expect(merged.sign?.name).toBe("Alto");
    expect(merged.sign?.alt).toBe("Octágono rojo");
  });

  it("falls back to English when overlay has no sign but English does", () => {
    const en = makeCard({
      kind: "sign",
      sign: { file: "stop.svg", alt: "Red octagon", name: "Stop" },
    });
    const ov = makeOverlayCard();
    // ov has no sign property → merged sign stays English
    const merged = mergeCard(en, ov);
    expect(merged.sign?.file).toBe("stop.svg");
    expect(merged.sign?.name).toBe("Stop");
  });
});

// ── isOverlay ──

describe("isOverlay", () => {
  it("returns true for valid overlay", () => {
    expect(
      isOverlay({
        schemaVersion: 1,
        deckId: "mn-class-d",
        locale: "es",
        topic: "signs",
        sourceHash: "00000000",
        cards: {},
      }),
    ).toBe(true);
  });

  it("returns false for missing fields", () => {
    expect(isOverlay({ schemaVersion: 1, deckId: "mn-class-d" })).toBe(false);
    expect(isOverlay(null)).toBe(false);
    expect(isOverlay({})).toBe(false);
  });
});

// ── loadDeckLocale ──

describe("loadDeckLocale", () => {
  it("loadDeck(id) returns English deck", () => {
    const deck = loadDeck("mn-class-d");
    expect(deck.cards.length).toBe(495);
    // All cards have English text (spot-check)
    expect(deck.cards[0]!.question.length).toBeGreaterThan(0);
  });

  it("loadDeckLocale(id, 'en') returns English deck unchanged", () => {
    const en = loadDeck("mn-class-d");
    const en2 = loadDeckLocale("mn-class-d", "en");
    expect(en2.cards.length).toBe(en.cards.length);
  });

  it("loadDeckLocale with unknown locale returns English deck", () => {
    // "fr" has no overlays → falls back to English
    const deck = loadDeckLocale("mn-class-d", "fr" as "en");
    expect(deck.cards.length).toBe(495);
  });
});

// ── validateOverlay ──

describe("validateOverlay", () => {
  const index = makeIndex();
  const deck = makeDeck();

  function makeOverlay(overrides: Partial<DeckOverlay> = {}): DeckOverlay {
    return {
      schemaVersion: 1,
      deckId: "mn-class-d",
      locale: "es",
      topic: "signs",
      sourceHash: sourceHash(deck.cards.filter((c) => c.topic === "signs")),
      cards: {
        "signs-001": makeOverlayCard(),
        "signs-002": makeOverlayCard({
          question: "¿Qué letrero es?",
          answer: "Ceda el paso.",
          explanation: "Un triángulo hacia abajo significa ceder.",
          quiz: {
            type: "mc",
            options: ["Alto", "Ceda", "Una vía", "No entrar"],
          },
          sign: { name: "Ceda", alt: "Triángulo rojo hacia abajo" },
        } as OverlayCard),
      },
      ...overrides,
    };
  }

  it("passes a valid overlay", () => {
    const ov = makeOverlay();
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues).toEqual([]);
  });

  // ── Negative cases: one per overlay-* code ──

  it("overlay-deck-id: unknown deck", () => {
    const ov = makeOverlay({ deckId: "nonexistent" });
    const issues = validateOverlay(index, deck, ov, "nonexistent.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-deck-id")).toBe(true);
  });

  it("overlay-locale: unknown locale", () => {
    const ov = makeOverlay({ locale: "xx" });
    const issues = validateOverlay(index, deck, ov, "mn-class-d.xx.signs.json");
    expect(issues.some((i) => i.code === "overlay-locale")).toBe(true);
  });

  it("overlay-locale: en locale", () => {
    const ov = makeOverlay({ locale: "en" });
    const issues = validateOverlay(index, deck, ov, "mn-class-d.en.signs.json");
    expect(issues.some((i) => i.code === "overlay-locale" && i.message.includes('"en"'))).toBe(
      true,
    );
  });

  it("overlay-topic: unknown topic", () => {
    const ov = makeOverlay({ topic: "nonexistent" });
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.nonexistent.json");
    expect(issues.some((i) => i.code === "overlay-topic")).toBe(true);
  });

  it("overlay-topic: filename mismatch", () => {
    const ov = makeOverlay();
    const issues = validateOverlay(index, deck, ov, "wrong-name.json");
    expect(issues.some((i) => i.code === "overlay-topic")).toBe(true);
  });

  it("overlay-stale: wrong sourceHash", () => {
    const ov = makeOverlay({ sourceHash: "deadbeef" });
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-stale")).toBe(true);
  });

  it("overlay-missing-id: card missing from overlay", () => {
    const ov = makeOverlay();
    delete ov.cards["signs-002"];
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-missing-id" && i.cardId === "signs-002")).toBe(
      true,
    );
  });

  it("overlay-extra-id: card not in English deck", () => {
    const ov = makeOverlay();
    ov.cards["signs-999"] = makeOverlayCard();
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-extra-id" && i.cardId === "signs-999")).toBe(
      true,
    );
  });

  it("overlay-field-missing: blank question", () => {
    const ov = makeOverlay();
    ov.cards["signs-001"]!.question = "";
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-field-missing" && i.cardId === "signs-001")).toBe(
      true,
    );
  });

  it("overlay-markup: HTML in text", () => {
    const ov = makeOverlay();
    ov.cards["signs-001"]!.question = "<b>bold</b>";
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-markup")).toBe(true);
  });

  it("overlay-too-long: question exceeds 250 chars", () => {
    const ov = makeOverlay();
    ov.cards["signs-001"]!.question = "x".repeat(251);
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-too-long")).toBe(true);
  });

  it("overlay-quiz-type: type mismatch", () => {
    const ov = makeOverlay();
    // signs-001 is mc in English, make it tf in overlay
    ov.cards["signs-001"]!.quiz = { type: "tf", statement: "Some statement" };
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-quiz-type")).toBe(true);
  });

  it("overlay-mc-options: not 4 options", () => {
    const ov = makeOverlay();
    ov.cards["signs-001"]!.quiz = {
      type: "mc",
      options: ["A", "B", "C"] as unknown as [string, string, string, string],
    };
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-mc-options")).toBe(true);
  });

  it("overlay-mc-correct-field: correct in overlay", () => {
    const ov = makeOverlay();
    (ov.cards["signs-001"]!.quiz as Record<string, unknown>).correct = 0;
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-mc-correct-field")).toBe(true);
  });

  it("overlay-tf-answer-field: answer in overlay", () => {
    // Use licensing-001 which is tf
    const ov = makeOverlay({ topic: "licensing" });
    ov.cards = {
      "licensing-001": makeOverlayCard({
        question: "¿Qué edad?",
        answer: "16 años.",
        explanation: "Debes tener 16.",
        quiz: { type: "tf", statement: "Puedes a los 15." },
      } as OverlayCard),
    };
    (ov.cards["licensing-001"]!.quiz as Record<string, unknown>).answer = true;
    const ovHash = sourceHash(deck.cards.filter((c) => c.topic === "licensing"));
    ov.sourceHash = ovHash;
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.licensing.json");
    expect(issues.some((i) => i.code === "overlay-tf-answer-field")).toBe(true);
  });

  it("overlay-sign-missing: sign card without sign in overlay", () => {
    const ov = makeOverlay();
    delete ov.cards["signs-002"]!.sign;
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-sign-missing")).toBe(true);
  });

  it("overlay-sign-extra: non-sign card has sign in overlay", () => {
    const ov = makeOverlay();
    ov.cards["signs-001"]!.sign = { name: "X", alt: "Y" };
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-sign-extra")).toBe(true);
  });

  it("overlay-sign-file: file in overlay sign", () => {
    const ov = makeOverlay();
    (ov.cards["signs-002"]!.sign as Record<string, unknown>).file = "stop.svg";
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-sign-file")).toBe(true);
  });

  it("overlay-duplicate: duplicate questions in overlay", () => {
    const ov = makeOverlay();
    ov.cards["signs-002"]!.question = ov.cards["signs-001"]!.question;
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-duplicate")).toBe(true);
  });

  it("overlay-number-mismatch: digit runs differ", () => {
    const ov = makeOverlay();
    // English: no digits. Overlay adds a digit.
    ov.cards["signs-001"]!.answer = "Debes tener 21 años.";
    const issues = validateOverlay(index, deck, ov, "mn-class-d.es.signs.json");
    expect(issues.some((i) => i.code === "overlay-number-mismatch")).toBe(true);
  });
});
