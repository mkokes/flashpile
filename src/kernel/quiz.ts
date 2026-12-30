// Flashpile — quiz engine (PLAN §5)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { Card, QuizSpec } from "../data/types.ts";
import type { CardProgress } from "./progress.ts";
import type { RNG } from "./rng.ts";
import { shuffleInPlace } from "./rng.ts";

export interface QuizConfig {
  questionCount: number;
  passPercent: number;
  timedMinutes: number;
}

export interface DrawnItem {
  cardId: string;
  item: QuizSpec;
  topic: string;
}

export interface Answer {
  cardId: string;
  selected: number | boolean; // 0-3 for mc, true/false for tf
}

export interface QuizScore {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
}

export function drawQuiz(
  cards: Card[],
  progress: Record<string, CardProgress>,
  cfg: QuizConfig,
  rng: RNG,
): DrawnItem[] {
  const pool = cards.filter((c) => c.quiz !== null);
  if (pool.length === 0) return [];

  // Topic stratification with largest-remainder, floor 1
  const topicIds = [...new Set(pool.map((c) => c.topic))];
  const topicCards = new Map<string, Card[]>();
  for (const t of topicIds) {
    topicCards.set(t, []);
  }
  for (const c of pool) {
    topicCards.get(c.topic)?.push(c);
  }

  // Allocate per topic
  const total = pool.length;
  const n = Math.min(cfg.questionCount, total);
  const alloc = new Map<string, number>();
  const remainders: { topic: string; rem: number }[] = [];

  for (const t of topicIds) {
    const eligible = topicCards.get(t)!.length;
    const raw = (eligible / total) * n;
    const floor = Math.max(1, Math.floor(raw));
    alloc.set(t, Math.min(floor, eligible));
    remainders.push({ topic: t, rem: raw - floor });
  }

  // Assign remainders until n reached
  let assigned = [...alloc.values()].reduce((a, b) => a + b, 0);
  remainders.sort((a, b) => b.rem - a.rem);
  for (const { topic, rem: _rem } of remainders) {
    if (assigned >= n) break;
    const have = topicCards.get(topic)!.length;
    const cur = alloc.get(topic)!;
    if (cur < have) {
      alloc.set(topic, cur + 1);
      assigned++;
    }
  }

  // Pick within each topic with weighting
  const drawn: DrawnItem[] = [];
  for (const t of topicIds) {
    const k = alloc.get(t) ?? 0;
    if (k === 0) continue;
    const candidates = [...topicCards.get(t)!];

    // Weighted selection: learning=3, unseen/know=2, retired=1
    const weighted: { card: Card; weight: number }[] = candidates.map((c) => {
      const p = progress[c.id];
      if (!p || p.status === "unseen") return { card: c, weight: 2 };
      if (p.status === "learning") return { card: c, weight: 3 };
      if (p.status === "retired") return { card: c, weight: 1 };
      return { card: c, weight: 2 }; // know
    });

    const picked: typeof weighted = [];
    const poolCopy = [...weighted];
    for (let i = 0; i < k && poolCopy.length > 0; i++) {
      const totalW = poolCopy.reduce((s, w) => s + w.weight, 0);
      let r = rng() * totalW;
      let idx = 0;
      for (let j = 0; j < poolCopy.length; j++) {
        r -= poolCopy[j]!.weight;
        if (r <= 0) {
          idx = j;
          break;
        }
      }
      picked.push(poolCopy[idx]!);
      poolCopy.splice(idx, 1);
    }

    for (const { card } of picked) {
      drawn.push({ cardId: card.id, item: card.quiz!, topic: card.topic });
    }
  }

  // Guarantee mix: at least 12 tf and 12 mc when pool allows
  const mcInDrawn = drawn.filter((d) => d.item.type === "mc");
  const tfInDrawn = drawn.filter((d) => d.item.type === "tf");
  const mcPool = pool.filter((c) => c.quiz?.type === "mc");
  const tfPool = pool.filter((c) => c.quiz?.type === "tf");

  if (tfInDrawn.length < 12 && tfPool.length >= 12 && mcInDrawn.length > 12) {
    const toSwap = mcInDrawn.slice(12);
    // pick from tf pool not yet drawn
    const drawnIds = new Set(drawn.map((d) => d.cardId));
    const extraTf = tfPool.filter((c) => !drawnIds.has(c.id));
    shuffleInPlace(extraTf, rng);
    for (let i = 0; i < Math.min(toSwap.length, extraTf.length, 12 - tfInDrawn.length); i++) {
      const old = toSwap[i]!;
      const newItem = extraTf[i]!;
      const idx = drawn.findIndex((d) => d.cardId === old.cardId);
      if (idx >= 0) {
        drawn[idx] = { cardId: newItem.id, item: newItem.quiz!, topic: newItem.topic };
      }
    }
  }

  if (mcInDrawn.length < 12 && mcPool.length >= 12) {
    const drawnIds = new Set(drawn.map((d) => d.cardId));
    const extraMc = mcPool.filter((c) => !drawnIds.has(c.id));
    shuffleInPlace(extraMc, rng);
    const tfIdx = drawn.filter((d) => d.item.type === "tf");
    const toSwap = tfIdx.slice(12);
    for (let i = 0; i < Math.min(toSwap.length, extraMc.length, 12 - mcInDrawn.length); i++) {
      const old = toSwap[i]!;
      const newItem = extraMc[i]!;
      const idx = drawn.findIndex((d) => d.cardId === old.cardId);
      if (idx >= 0) {
        drawn[idx] = { cardId: newItem.id, item: newItem.quiz!, topic: newItem.topic };
      }
    }
  }

  // Shuffle and avoid same-topic adjacency where possible
  shuffleInPlace(drawn, rng);
  avoidAdjacentTopics(drawn);

  return drawn.slice(0, n);
}

function avoidAdjacentTopics(items: DrawnItem[]): void {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (let i = 1; i < items.length; i++) {
      if (items[i]!.topic === items[i - 1]!.topic) {
        // find a later item with a different topic
        for (let j = i + 1; j < items.length; j++) {
          if (
            items[j]!.topic !== items[i]!.topic &&
            (i === 0 || items[j]!.topic !== items[i - 1]!.topic)
          ) {
            const tmp = items[i]!;
            items[i] = items[j]!;
            items[j] = tmp;
            moved = true;
            break;
          }
        }
      }
    }
    if (!moved) break;
  }
}

export function scoreQuiz(answers: Answer[], items: DrawnItem[], passPercent: number): QuizScore {
  const itemMap = new Map(items.map((it) => [it.cardId, it]));
  let correct = 0;
  for (const a of answers) {
    const item = itemMap.get(a.cardId);
    if (!item) continue;
    const spec = item.item;
    if (spec.type === "mc") {
      if (a.selected === spec.correct) correct++;
    } else {
      if (a.selected === spec.answer) correct++;
    }
  }
  const total = answers.length;
  const percent = total === 0 ? 0 : (correct / total) * 100;
  const passed = total === 0 ? false : correct >= Math.ceil((passPercent / 100) * total);
  return { correct, total, percent: Math.round(percent * 100) / 100, passed };
}

export interface PerTopicRow {
  topic: string;
  name: string;
  correct: number;
  asked: number;
}

export function perTopicBreakdown(
  answers: Answer[],
  items: DrawnItem[],
  topicNames?: Map<string, string>,
): PerTopicRow[] {
  const itemMap = new Map(items.map((it) => [it.cardId, it]));
  const map = new Map<string, { correct: number; asked: number }>();
  for (const a of answers) {
    const item = itemMap.get(a.cardId);
    const topic = item?.topic ?? "unknown";
    const prev = map.get(topic) ?? { correct: 0, asked: 0 };
    prev.asked++;
    const spec = item?.item;
    if (spec) {
      if (spec.type === "mc" ? a.selected === spec.correct : a.selected === spec.answer) {
        prev.correct++;
      }
    }
    map.set(topic, prev);
  }
  return [...map.entries()].map(([topic, v]) => ({
    topic,
    name: topicNames?.get(topic) ?? topic,
    ...v,
  }));
}

export interface TimerState {
  kind: "countdown" | "countup";
  startedAt: number;
  totalSeconds: number;
}

export function tick(state: TimerState, now: number): number {
  // Returns elapsed ms as a pure function of startedAt and now
  return Math.max(0, now - state.startedAt);
}

export function timerRemaining(state: TimerState, now: number): number {
  const elapsed = now - state.startedAt;
  if (state.kind === "countdown") {
    return Math.max(0, state.totalSeconds * 1000 - elapsed);
  }
  return Math.max(0, elapsed);
}
