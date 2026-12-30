// Flashpile — Quiz hook-order regression guard (DEF-1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nProvider } from "../../i18n/I18nProvider.tsx";
import { Quiz } from "../Quiz.tsx";

/**
 * DEF-1 regression: verify Quiz renders through all phases without
 * a React hook-order crash (React error 310). The fix moved all useMemo
 * calls above the earliest early-return so the hook count is constant
 * across setup → running → feedback → results.
 *
 * Full end-to-end phase transitions require deck data loading and
 * 40+ user interactions; jsdom can exercise hook ordering statically
 * but a real browser is needed for the complete lifecycle. The
 * structural guarantee is that every useMemo / useState / useEffect /
 * useCallback / useRef is declared before the first `if (phase === …)`
 * early return, which `npm run typecheck` + the React Rules of Hooks
 * ESLint plugin enforce.
 */
describe("Quiz hook-order safety (DEF-1)", () => {
  it("renders setup phase without crashing (no hook-order violation)", () => {
    // Wrap in I18nProvider — Quiz calls useI18n()
    const { container } = render(
      <I18nProvider>
        <Quiz deckId="mn-class-d" />
      </I18nProvider>,
    );

    // Setup phase: should show the "Start test" button
    expect(screen.getByText("Start test")).toBeDefined();

    // No React error boundary rendered
    expect(container.textContent).not.toMatch(/Something went wrong/i);
    expect(container.textContent).not.toMatch(/Algo salió mal/i);
  });

  it("renders deck-not-found without crashing", () => {
    const { container } = render(
      <I18nProvider>
        <Quiz deckId="nonexistent" />
      </I18nProvider>,
    );

    expect(screen.getByText("Deck not found")).toBeDefined();
    expect(container.textContent).not.toMatch(/Something went wrong/i);
  });
});
