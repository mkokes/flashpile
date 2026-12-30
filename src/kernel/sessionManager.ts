// Flashpile — session manager (sessionId minting, queue/cursor persistence)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { StorageBackend } from "./storage.ts";
import { readJSON, writeJSON, removeKey } from "./storage.ts";
import type { CardProgress } from "./progress.ts";
import { mulberry32, type RNG } from "./rng.ts";
import { nextStudyQueue, stillLearningQueue } from "./session.ts";

const SESSION_GAP_MS = 60 * 60 * 1000; // 60 minutes

export interface SessionMeta {
  sessionId: string;
  sessionStartedAt: number;
  lastSessionAt: number;
  queue?: string[];
  cursor?: number;
}

export function defaultMeta(): SessionMeta {
  return {
    sessionId: "",
    sessionStartedAt: 0,
    lastSessionAt: 0,
  };
}

let _idCounter = 0;
export function newSessionId(): string {
  return `${Date.now()}-${_idCounter++}`;
}

export function isNewSession(meta: SessionMeta, now: number): boolean {
  if (!meta.lastSessionAt) return true;
  return now - meta.lastSessionAt > SESSION_GAP_MS;
}

export function loadProgress(
  storage: StorageBackend,
  deckId: string,
): Record<string, CardProgress> {
  return readJSON<Record<string, CardProgress>>(storage, `${deckId}:progress`, {});
}

export function saveProgress(
  storage: StorageBackend,
  deckId: string,
  progress: Record<string, CardProgress>,
): boolean {
  return writeJSON(storage, `${deckId}:progress`, progress);
}

export function loadMeta(storage: StorageBackend, deckId: string): SessionMeta {
  return readJSON<SessionMeta>(storage, `${deckId}:meta`, defaultMeta());
}

export function saveMeta(storage: StorageBackend, deckId: string, meta: SessionMeta): boolean {
  return writeJSON(storage, `${deckId}:meta`, meta);
}

export function resetDeck(storage: StorageBackend, deckId: string): void {
  removeKey(storage, `${deckId}:progress`);
  removeKey(storage, `${deckId}:meta`);
}

export function buildQueue(
  progress: Record<string, CardProgress>,
  deckCardIds: string[],
  seed: number,
  mode: "normal" | "learning" | "ids",
  ids?: string[],
): string[] {
  const rng: RNG = mulberry32(seed);
  if (mode === "learning") {
    return stillLearningQueue(progress, rng);
  }
  if (mode === "ids" && ids) {
    // keep the specified order (shuffled by caller if desired)
    return ids.filter((id) => deckCardIds.includes(id));
  }
  return nextStudyQueue(progress, deckCardIds, rng);
}

export function resurfaceRetired(
  progress: Record<string, CardProgress>,
): Record<string, CardProgress> {
  const next: Record<string, CardProgress> = {};
  for (const [id, p] of Object.entries(progress)) {
    if (p.status === "retired") {
      next[id] = { ...p, status: "unseen", correctRecalls: 0 };
    } else {
      next[id] = { ...p };
    }
  }
  return next;
}
