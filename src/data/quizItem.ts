// Flashpile — quiz item shuffler (PLAN §2.3)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { QuizSpec } from "./types.ts";
import { shuffleInPlace, type RNG } from "../kernel/rng.ts";

export interface ShuffledQuizItem {
  type: "mc";
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  originalIndex: number; // where the correct answer moved to
}

export function shuffleQuizItem(quiz: QuizSpec, rng: RNG): ShuffledQuizItem | QuizSpec {
  if (quiz.type === "tf") return quiz; // no shuffling for tf

  const options: [string, string, string, string] = [...quiz.options];
  const correctIdx = quiz.correct;

  // Create index permutation
  const indices = [0, 1, 2, 3];
  shuffleInPlace(indices, rng);

  const shuffled: [string, string, string, string] = [
    options[indices[0]!]!,
    options[indices[1]!]!,
    options[indices[2]!]!,
    options[indices[3]!]!,
  ];
  const newCorrect = indices.indexOf(correctIdx) as 0 | 1 | 2 | 3;

  return {
    type: "mc",
    options: shuffled,
    correct: newCorrect,
    originalIndex: newCorrect,
  };
}
