// Flashpile — RNG tests
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { mulberry32, shuffleInPlace } from "../rng.ts";

describe("mulberry32", () => {
  it("produces deterministic output for the same seed", () => {
    const rng1 = mulberry32(42);
    const rng2 = mulberry32(42);
    const a = Array.from({ length: 10 }, () => rng1());
    const b = Array.from({ length: 10 }, () => rng2());
    expect(a).toEqual(b);
  });

  it("produces different output for different seeds", () => {
    const rng1 = mulberry32(1);
    const rng2 = mulberry32(9999);
    const a = rng1();
    const b = rng2();
    expect(a).not.toBe(b);
  });

  it("outputs values in [0, 1)", () => {
    const rng = mulberry32(12345);
    for (let i = 0; i < 100; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("shuffleInPlace", () => {
  it("does not lose elements", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const original = [...arr];
    shuffleInPlace(arr, mulberry32(42));
    expect(arr.sort((a, b) => a - b)).toEqual(original.sort((a, b) => a - b));
  });

  it("is deterministic with the same seed", () => {
    const a1 = [1, 2, 3, 4, 5];
    const a2 = [1, 2, 3, 4, 5];
    shuffleInPlace(a1, mulberry32(99));
    shuffleInPlace(a2, mulberry32(99));
    expect(a1).toEqual(a2);
  });
});
