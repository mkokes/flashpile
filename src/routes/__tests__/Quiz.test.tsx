// Flashpile — Quiz route tests (hook-order safety + keyboard access + full phase transition)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { I18nProvider } from "../../i18n/I18nProvider.tsx";
import { Quiz } from "../Quiz.tsx";

// A single drawn MC item drives every phase deterministically (a8/A1).
const DRAWN = [
  {
    cardId: "licensing-001",
    item: {
      type: "mc" as const,
      options: ["15 years old", "14 years old", "16 years old", "15 and a half years old"],
      correct: 0 as const,
    },
    topic: "licensing",
  },
];

vi.mock("../../kernel/quiz.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../kernel/quiz.ts")>();
  return {
    ...actual,
    drawQuiz: vi.fn(() => DRAWN),
  };
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.lang = "en";
  document.documentElement.removeAttribute("data-locale");
});

function renderQuiz() {
  return render(
    <I18nProvider>
      <Quiz deckId="mn-class-d" />
    </I18nProvider>,
  );
}

/**
 * DEF-1 regression: verify Quiz renders through all phases without
 * a React hook-order crash (React error 310). The fix moved all useMemo
 * calls above the earliest early-return so the hook count is constant
 * across setup → running → feedback → results. This test drives the full
 * transition that crashed, which a setup-only render cannot guard.
 */
describe("Quiz hook-order safety (DEF-1)", () => {
  it("renders setup phase without crashing (no hook-order violation)", () => {
    const { container } = renderQuiz();

    expect(screen.getByText("Start test")).toBeDefined();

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

  it("drives answer → feedback → results without a hook-order crash", async () => {
    const { container } = renderQuiz();

    fireEvent.click(screen.getByRole("button", { name: "Start test" }));

    // running: four radio options appear
    const radios = await screen.findAllByRole("radio");
    expect(radios).toHaveLength(4);

    radios[0]!.focus();
    fireEvent.keyDown(document.activeElement!, { key: "2" });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });

    // feedback phase
    const next = await screen.findByRole("button", { name: "See results" });
    fireEvent.click(next);

    // results phase
    await screen.findByRole("button", { name: "Retake" });
    expect(container.textContent).not.toMatch(/Something went wrong/i);
    expect(container.textContent).not.toMatch(/Algo salió mal/i);
  });
});

describe("Quiz keyboard access (A1)", () => {
  it("lets the keyboard enter the group and answer 1-4 + Enter", async () => {
    renderQuiz();

    fireEvent.click(screen.getByRole("button", { name: "Start test" }));

    const radios = await screen.findAllByRole("radio");

    // roving tabindex: with nothing selected the FIRST option is the tab stop
    expect(radios[0]!.tabIndex).toBe(0);
    expect(radios[1]!.tabIndex).toBe(-1);
    expect(radios[2]!.tabIndex).toBe(-1);
    expect(radios[3]!.tabIndex).toBe(-1);

    // Tab can enter the group
    radios[0]!.focus();
    expect(document.activeElement).toBe(radios[0]);

    // "2" selects the second option even though a button holds focus
    fireEvent.keyDown(radios[0]!, { key: "2" });
    expect(screen.getAllByRole("radio")[1]!.getAttribute("aria-checked")).toBe("true");

    // arrow navigation moves the selection (and focus) within the group
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getAllByRole("radio")[2]!.getAttribute("aria-checked")).toBe("true");

    // Enter on the radio group submits the selection → feedback phase appears
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    await screen.findByRole("button", { name: "See results" });
  });
});

describe("Quiz history persistence (a8)", () => {
  it("stores per-topic ids (locale-independent), not display names", async () => {
    renderQuiz();

    fireEvent.click(screen.getByRole("button", { name: "Start test" }));
    const radios = await screen.findAllByRole("radio");

    radios[0]!.focus();
    fireEvent.keyDown(document.activeElement!, { key: "2" });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });

    const next = await screen.findByRole("button", { name: "See results" });
    fireEvent.click(next);
    await screen.findByRole("button", { name: "Retake" });

    const raw = localStorage.getItem("flashpile:v1:mn-class-d:quizHistory");
    expect(raw).not.toBeNull();
    const history = JSON.parse(raw!) as {
      perTopic: { topicId: string; correct: number; asked: number }[];
    }[];
    const last = history[history.length - 1]!;
    expect(last.perTopic).toHaveLength(1);
    expect(last.perTopic[0]!.topicId).toBe("licensing");
  });
});
