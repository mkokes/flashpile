// Flashpile — session manager tests
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import {
  newSessionId,
  isNewSession,
  buildQueue,
  resurfaceRetired,
  resetDeck,
  loadProgress,
  saveProgress,
  loadMeta,
  saveMeta,
} from "../sessionManager.ts";
import { memoryBackend } from "../storage.ts";
import type { CardProgress } from "../progress.ts";
import { defaultProgress } from "../progress.ts";

describe("newSessionId", () => {
  it("produces unique ids", () => {
    const a = newSessionId();
    const b = newSessionId();
    expect(a).not.toBe(b);
  });

  it("contains a timestamp", () => {
    const id = newSessionId();
    expect(/\d+-\d+/.test(id)).toBe(true);
  });
});

describe("isNewSession", () => {
  it("returns true when no lastSessionAt", () => {
    const meta = { sessionId: "", sessionStartedAt: 0, lastSessionAt: 0 };
    expect(isNewSession(meta, Date.now())).toBe(true);
  });

  it("returns true when gap > 60 minutes", () => {
    const now = Date.now();
    const meta = {
      sessionId: "old",
      sessionStartedAt: 0,
      lastSessionAt: now - 61 * 60 * 1000,
    };
    expect(isNewSession(meta, now)).toBe(true);
  });

  it("returns false when gap < 60 minutes", () => {
    const now = Date.now();
    const meta = {
      sessionId: "recent",
      sessionStartedAt: 0,
      lastSessionAt: now - 10 * 60 * 1000,
    };
    expect(isNewSession(meta, now)).toBe(false);
  });
});

describe("buildQueue", () => {
  it("builds normal queue", () => {
    const progress: Record<string, CardProgress> = {
      a: {
        status: "unseen",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: null,
        lastSeenAt: null,
      },
      b: {
        status: "unseen",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: null,
        lastSeenAt: null,
      },
    };
    const q = buildQueue(progress, ["a", "b"], 42, "normal");
    expect(q.length).toBe(2);
    expect(q).toContain("a");
    expect(q).toContain("b");
  });

  it("builds learning queue", () => {
    const progress: Record<string, CardProgress> = {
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
    };
    const q = buildQueue(progress, ["a", "b"], 1, "learning");
    expect(q).toContain("a");
    expect(q).not.toContain("b");
  });

  it("builds ids queue", () => {
    const progress: Record<string, CardProgress> = {};
    const q = buildQueue(progress, ["x", "y", "z"], 1, "ids", ["x", "y", "z"]);
    expect(q).toEqual(["x", "y", "z"]);
  });
});

describe("resurfaceRetired", () => {
  it("moves retired cards to unseen", () => {
    const progress: Record<string, CardProgress> = {
      a: {
        status: "retired",
        correctRecalls: 3,
        sessionCount: 2,
        lastResult: "know",
        lastSeenAt: 1000,
      },
      b: {
        status: "know",
        correctRecalls: 1,
        sessionCount: 1,
        lastResult: "know",
        lastSeenAt: 500,
      },
    };
    const next = resurfaceRetired(progress);
    expect(next.a?.status).toBe("unseen");
    expect(next.a?.correctRecalls).toBe(0);
    expect(next.b?.status).toBe("know");
  });
});

describe("persistence", () => {
  it("saves and loads progress", () => {
    const s = memoryBackend();
    const progress: Record<string, CardProgress> = {
      a: {
        status: "learning",
        correctRecalls: 0,
        sessionCount: 0,
        lastResult: "dontknow",
        lastSeenAt: null,
      },
    };
    saveProgress(s, "test", progress);
    const loaded = loadProgress(s, "test");
    expect(loaded.a?.status).toBe("learning");
  });

  it("saves and loads meta", () => {
    const s = memoryBackend();
    const meta = {
      sessionId: "s1",
      sessionStartedAt: 1000,
      lastSessionAt: 2000,
      queue: ["a", "b"],
      cursor: 1,
    };
    saveMeta(s, "test", meta);
    const loaded = loadMeta(s, "test");
    expect(loaded.sessionId).toBe("s1");
    expect(loaded.cursor).toBe(1);
  });

  it("resetDeck clears data", () => {
    const s = memoryBackend();
    const progress: Record<string, CardProgress> = {
      a: defaultProgress(),
    };
    saveProgress(s, "test", progress);
    saveMeta(s, "test", { sessionId: "x", sessionStartedAt: 0, lastSessionAt: 0 });
    resetDeck(s, "test");
    expect(loadProgress(s, "test")).toEqual({});
    expect(loadMeta(s, "test").sessionId).toBe("");
  });
});
