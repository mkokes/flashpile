// Flashpile — storage tests (PLAN §4.4)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { readJSON, writeJSON, removeKey, memoryBackend } from "../storage.ts";

describe("storage", () => {
  it("writes and reads JSON", () => {
    const s = memoryBackend();
    writeJSON(s, "test-key", { foo: "bar" });
    const val = readJSON<{ foo: string }>(s, "test-key", { foo: "default" });
    expect(val.foo).toBe("bar");
  });

  it("returns fallback on missing key", () => {
    const s = memoryBackend();
    const val = readJSON(s, "nonexistent", { default: true });
    expect(val.default).toBe(true);
  });

  it("returns fallback on corrupt JSON", () => {
    const s = memoryBackend();
    s.setItem("flashpile:v1:bad", "{not json}");
    const val = readJSON(s, "bad", { ok: true });
    expect(val.ok).toBe(true);
  });

  it("handles write failures gracefully", () => {
    const broken = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {},
    };
    const ok = writeJSON(broken, "x", {});
    expect(ok).toBe(false);
  });

  it("removeKey clears stored value", () => {
    const s = memoryBackend();
    writeJSON(s, "k", { x: 1 });
    removeKey(s, "k");
    const val = readJSON(s, "k", null);
    expect(val).toBeNull();
  });

  it("removeKey survives broken backend", () => {
    const broken = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("broken");
      },
    };
    // Should not throw
    expect(() => removeKey(broken, "x")).not.toThrow();
  });

  it("namespaces keys with flashpile:v1:", () => {
    const s = memoryBackend();
    writeJSON(s, "ns-test", { v: 42 });
    const raw = s.getItem("flashpile:v1:ns-test");
    expect(raw).toBe('{"v":42}');
  });
});
