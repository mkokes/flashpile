// Flashpile — progress state machine (PLAN §4)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

export type CardStatus = "unseen" | "learning" | "know" | "retired";

export interface CardProgress {
  status: CardStatus;
  correctRecalls: number;
  sessionCount: number;
  lastResult: "know" | "dontknow" | null;
  lastSeenAt: number | null;
  /** Set to the sessionId that last bumped sessionCount.  Used so a
   *  card only counts once per distinct session (NEW-2). */
  lastSessionId?: string;
}

export function defaultProgress(): CardProgress {
  return {
    status: "unseen",
    correctRecalls: 0,
    sessionCount: 0,
    lastResult: null,
    lastSeenAt: null,
  };
}

export function applyKnow(p: CardProgress, now: number, sessionId: string | null): CardProgress {
  const next = { ...p };
  next.correctRecalls += 1;
  next.lastResult = "know";
  next.lastSeenAt = now;

  // NEW-2: sessionCount bumps only once per distinct session,
  // keyed by sessionId rather than a continuously-refreshed timestamp.
  const sessionIsNew = sessionId !== null && p.lastSessionId !== sessionId;
  if (sessionIsNew) {
    next.sessionCount += 1;
    next.lastSessionId = sessionId;
  }

  if (next.status === "unseen" || next.status === "learning") {
    next.status = "know";
  }
  if (next.correctRecalls >= 3 && next.sessionCount >= 2 && next.status === "know") {
    next.status = "retired";
  }
  return next;
}

export function applyDontKnow(p: CardProgress): CardProgress {
  return {
    ...p,
    status: "learning",
    correctRecalls: 0,
    lastResult: "dontknow",
  };
}

export function knownCount(cards: CardProgress[]): number {
  let count = 0;
  for (const c of cards) {
    if (c.status === "know" || c.status === "retired") {
      count++;
    }
  }
  return count;
}
