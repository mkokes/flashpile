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

export function applyKnow(p: CardProgress, now: number, sessionIsNew: boolean): CardProgress {
  const next = { ...p };
  next.correctRecalls += 1;
  next.lastResult = "know";
  next.lastSeenAt = now;
  if (sessionIsNew) {
    next.sessionCount += 1;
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
