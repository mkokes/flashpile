// Flashpile — study session queue and undo (PLAN §4.3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { CardProgress } from "./progress.ts";
import { defaultProgress } from "./progress.ts";
import type { RNG } from "./rng.ts";
import { shuffleInPlace } from "./rng.ts";

export interface Snapshot {
  cardId: string;
  previous: CardProgress;
}

export function nextStudyQueue(
  progress: Record<string, CardProgress>,
  deckCardIds: string[],
  rng: RNG,
): string[] {
  const learning: string[] = [];
  const rest: string[] = [];

  for (const id of deckCardIds) {
    const p = progress[id] ?? defaultProgress();
    if (p.status === "learning") {
      learning.push(id);
    } else if (p.status === "unseen" || p.status === "know") {
      rest.push(id);
    }
    // retired cards are not in a normal pass
  }

  shuffleInPlace(learning, rng);
  shuffleInPlace(rest, rng);

  return [...learning, ...rest];
}

export function stillLearningQueue(cards: Record<string, CardProgress>, rng: RNG): string[] {
  const ids = Object.entries(cards)
    .filter(([, p]) => p.status === "learning" || p.status === "retired")
    .map(([id]) => id);
  shuffleInPlace(ids, rng);
  return ids;
}

export function hasLearningCards(cards: Record<string, CardProgress>): boolean {
  for (const p of Object.values(cards)) {
    if (p.status === "learning") return true;
  }
  return false;
}
