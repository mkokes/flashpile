// Flashpile — i18n core tests (key parity, interpolation, plurals, detectLocale)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { en, type MessageKey, type PluralKey } from "../en.ts";
import { es } from "../es.ts";
import { translate, translatePlural } from "../index.ts";
import { detectLocale } from "../locales.ts";

// ── Key parity ──

describe("key parity en \u2194 es", () => {
  const enKeys = new Set(Object.keys(en));
  const esKeys = new Set(Object.keys(es));

  it("es has every en key", () => {
    const missing = [...enKeys].filter((k) => !esKeys.has(k));
    expect(missing).toEqual([]);
  });

  it("es has no extra keys", () => {
    const extra = [...esKeys].filter((k) => !enKeys.has(k));
    expect(extra).toEqual([]);
  });

  it("es has no empty values", () => {
    const empty: string[] = [];
    for (const [k, v] of Object.entries(es)) {
      if (v.trim() === "") empty.push(k);
    }
    expect(empty).toEqual([]);
  });
});

// ── Placeholder parity ──

function placeholders(template: string): Set<string> {
  const set = new Set<string>();
  for (const m of template.matchAll(/\{(\w+)\}/g)) {
    set.add(m[1]!);
  }
  return set;
}

describe("placeholder parity", () => {
  for (const key of Object.keys(en) as MessageKey[]) {
    it(`key "${key}" has matching placeholders`, () => {
      const enPH = placeholders(en[key]);
      const esPH = placeholders(es[key]);
      expect([...esPH].sort()).toEqual([...enPH].sort());
    });
  }
});

// ── translate ──

describe("translate", () => {
  it("returns English string for en locale", () => {
    expect(translate("en", "app.error.title")).toBe("Something went wrong");
  });

  it("returns Spanish string for es locale", () => {
    expect(translate("es", "app.error.title")).toBe("Algo sali\u00f3 mal");
  });

  it("interpolates variables", () => {
    expect(translate("en", "card.counter", { n: "3", m: "10" })).toBe("3 of 10");
    expect(translate("es", "card.counter", { n: "3", m: "10" })).toBe("3 de 10");
  });

  it("leaves missing variable placeholder and warns in dev", () => {
    const msg = translate("en", "card.counter", { n: "3" } as Record<string, string | number>);
    expect(msg).toContain("{m}");
  });

  it("returns the key itself for unknown key", () => {
    expect(translate("en", "__nonexistent__" as MessageKey)).toBe("__nonexistent__");
  });
});

// ── translatePlural ──

describe("translatePlural", () => {
  it("plural: one form in English", () => {
    expect(translatePlural("en", "cards.count", 1)).toBe("1 card");
  });

  it("plural: other form in English", () => {
    expect(translatePlural("en", "cards.count", 3)).toBe("3 cards");
    expect(translatePlural("en", "cards.count", 0)).toBe("0 cards");
  });

  it("plural: one form in Spanish", () => {
    expect(translatePlural("es", "cards.count", 1)).toBe("1 tarjeta");
  });

  it("plural: other form in Spanish", () => {
    expect(translatePlural("es", "cards.count", 3)).toBe("3 tarjetas");
    expect(translatePlural("es", "cards.count", 0)).toBe("0 tarjetas");
  });

  it("plural with extra vars", () => {
    expect(translatePlural("en", "study.stillLearning", 3)).toBe("Still learning (3 cards)");
  });

  it("returns key for unknown plural key", () => {
    expect(translatePlural("en", "__bad__" as PluralKey, 5)).toBe("__bad__");
  });
});

// ── detectLocale ──

describe("detectLocale", () => {
  it("returns 'en' for empty input", () => {
    expect(detectLocale([])).toBe("en");
  });

  it("returns 'es' for es-MX", () => {
    expect(detectLocale(["es-MX"])).toBe("es");
  });

  it("returns 'es' for es-419", () => {
    expect(detectLocale(["es-419"])).toBe("es");
  });

  it("returns 'es' for es-US", () => {
    expect(detectLocale(["es-US"])).toBe("es");
  });

  it("returns 'es' for plain es", () => {
    expect(detectLocale(["es"])).toBe("es");
  });

  it("returns first match for mixed list", () => {
    expect(detectLocale(["en-US", "es"])).toBe("en");
  });

  it("returns 'es' when es comes first in mixed list", () => {
    expect(detectLocale(["es-MX", "en-US"])).toBe("es");
  });

  it("ignores unrelated tags", () => {
    expect(detectLocale(["fr-FR", "de-DE"])).toBe("en");
  });

  it("handles es_419 underscore variant", () => {
    expect(detectLocale(["es_419"])).toBe("es");
  });
});
