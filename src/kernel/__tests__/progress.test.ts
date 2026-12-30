// Flashpile — progress state machine tests (PLAN §4)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { applyKnow, applyDontKnow, knownCount, defaultProgress } from "../progress.ts";
import type { CardProgress } from "../progress.ts";

describe("applyKnow", () => {
  it("moves unseen to know and increments", () => {
    const p = defaultProgress();
    const now = Date.now();
    const result = applyKnow(p, now, "s1");
    expect(result.status).toBe("know");
    expect(result.correctRecalls).toBe(1);
    expect(result.sessionCount).toBe(1);
    expect(result.lastSessionId).toBe("s1");
    expect(result.lastResult).toBe("know");
    expect(result.lastSeenAt).toBe(now);
  });

  it("moves learning to know", () => {
    const p: CardProgress = {
      status: "learning",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: "dontknow",
      lastSeenAt: null,
    };
    const result = applyKnow(p, 1000, "s1");
    expect(result.status).toBe("know");
    expect(result.correctRecalls).toBe(1);
  });

  it("keeps know status at 1 recall", () => {
    const p: CardProgress = {
      status: "know",
      correctRecalls: 1,
      sessionCount: 1,
      lastResult: "know",
      lastSeenAt: 1000,
      lastSessionId: "s1",
    };
    const result = applyKnow(p, 2000, null);
    expect(result.status).toBe("know");
    expect(result.correctRecalls).toBe(2);
  });

  it("retires after 3 correct recalls across 2 sessions", () => {
    let p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
    };
    // Session 1: two recalls
    p = applyKnow(p, 1000, "s1");
    expect(p.correctRecalls).toBe(1);
    expect(p.sessionCount).toBe(1);
    expect(p.lastSessionId).toBe("s1");
    p = applyKnow(p, 2000, "s1");
    expect(p.correctRecalls).toBe(2);
    expect(p.sessionCount).toBe(1);
    expect(p.status).toBe("know");

    // Session 2: third recall
    p = applyKnow(p, 3000, "s2");
    expect(p.correctRecalls).toBe(3);
    expect(p.sessionCount).toBe(2);
    expect(p.lastSessionId).toBe("s2");
    expect(p.status).toBe("retired");
  });

  it("does not retire with 3 recalls in same session", () => {
    let p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
    };
    p = applyKnow(p, 1000, "s1"); // session 1, recall 1
    p = applyKnow(p, 2000, "s1"); // same session, recall 2
    p = applyKnow(p, 3000, "s1"); // same session, recall 3
    expect(p.correctRecalls).toBe(3);
    expect(p.sessionCount).toBe(1);
    expect(p.status).toBe("know"); // not retired — only 1 session
  });

  it("does not retire at 2 recalls even across 2 sessions", () => {
    let p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
    };
    p = applyKnow(p, 1000, "s1"); // session 1
    p = applyKnow(p, 2000, "s2"); // session 2, recall 2
    expect(p.correctRecalls).toBe(2);
    expect(p.sessionCount).toBe(2);
    expect(p.status).toBe("know");
  });

  it("does not increment sessionCount when sessionId is null", () => {
    const p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
    };
    const r1 = applyKnow(p, 1000, "s1");
    expect(r1.sessionCount).toBe(1);
    const r2 = applyKnow(r1, 2000, null);
    expect(r2.sessionCount).toBe(1);
  });

  // NEW-2 regression: sessionCount bumps only once per distinct sessionId
  it("NEW-2: sessionCount increments once per distinct sessionId", () => {
    let p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
    };
    // First session — bumps
    p = applyKnow(p, 1000, "abc-123");
    expect(p.sessionCount).toBe(1);
    expect(p.lastSessionId).toBe("abc-123");
    // Same session again — no bump
    p = applyKnow(p, 2000, "abc-123");
    expect(p.sessionCount).toBe(1);
    // Different session — bumps
    p = applyKnow(p, 3000, "def-456");
    expect(p.sessionCount).toBe(2);
    expect(p.lastSessionId).toBe("def-456");
  });

  it("NEW-2: old records without lastSessionId count as new session", () => {
    const p: CardProgress = {
      status: "unseen",
      correctRecalls: 0,
      sessionCount: 0,
      lastResult: null,
      lastSeenAt: null,
      // no lastSessionId — migrated record
    };
    const result = applyKnow(p, 1000, "s1");
    expect(result.sessionCount).toBe(1);
    expect(result.lastSessionId).toBe("s1");
  });
});

describe("applyDontKnow", () => {
  it("resets to learning with zero correctRecalls", () => {
    const p: CardProgress = {
      status: "know",
      correctRecalls: 2,
      sessionCount: 1,
      lastResult: "know",
      lastSeenAt: 1000,
    };
    const result = applyDontKnow(p);
    expect(result.status).toBe("learning");
    expect(result.correctRecalls).toBe(0);
    expect(result.lastResult).toBe("dontknow");
  });

  it("moves retired to learning", () => {
    const p: CardProgress = {
      status: "retired",
      correctRecalls: 3,
      sessionCount: 2,
      lastResult: "know",
      lastSeenAt: 1000,
    };
    const result = applyDontKnow(p);
    expect(result.status).toBe("learning");
    expect(result.correctRecalls).toBe(0);
  });
});

describe("knownCount", () => {
  it("counts know and retired cards", () => {
    const cards: CardProgress[] = [
      { status: "unseen", correctRecalls: 0, sessionCount: 0, lastResult: null, lastSeenAt: null },
      {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: 1000,
      },
      { status: "know", correctRecalls: 2, sessionCount: 1, lastResult: "know", lastSeenAt: 2000 },
      {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 3000,
      },
    ];
    expect(knownCount(cards)).toBe(2);
  });

  it("returns 0 for empty array", () => {
    expect(knownCount([])).toBe(0);
  });
});
