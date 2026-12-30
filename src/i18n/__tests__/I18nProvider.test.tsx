// Flashpile — I18nProvider + LocaleToggle tests
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { I18nProvider, useI18n } from "../I18nProvider.tsx";
import { memoryBackend } from "../../kernel/storage.ts";
import type { StorageBackend } from "../../kernel/storage.ts";

afterEach(() => {
  cleanup();
  // Reset jsdom document state
  document.documentElement.lang = "en";
  document.documentElement.removeAttribute("data-locale");
});

/** Test component that displays the current locale and a string. */
function TestConsumer() {
  const { locale, setLocale, t } = useI18n();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="greeting">{t("app.error.title")}</span>
      <button data-testid="set-es" onClick={() => setLocale("es")}>
        Switch
      </button>
    </div>
  );
}

function renderWithProvider(storage?: StorageBackend) {
  return render(
    <I18nProvider storage={storage}>
      <TestConsumer />
    </I18nProvider>,
  );
}

describe("I18nProvider", () => {
  it("renders with default locale en", () => {
    const storage = memoryBackend();
    renderWithProvider(storage);
    expect(screen.getByTestId("locale").textContent).toBe("en");
    expect(screen.getByTestId("greeting").textContent).toBe("Something went wrong");
  });

  it("reads stored locale preference", () => {
    const storage = memoryBackend();
    storage.setItem("flashpile:v1:locale", '{"locale":"es"}');
    renderWithProvider(storage);
    expect(screen.getByTestId("locale").textContent).toBe("es");
    expect(screen.getByTestId("greeting").textContent).toBe("Algo sali\u00f3 mal");
  });

  it("toggles locale and persists preference", () => {
    const storage = memoryBackend();
    renderWithProvider(storage);
    expect(screen.getByTestId("locale").textContent).toBe("en");

    fireEvent.click(screen.getByTestId("set-es"));
    expect(screen.getByTestId("locale").textContent).toBe("es");
    expect(screen.getByTestId("greeting").textContent).toBe("Algo sali\u00f3 mal");

    // Verify persistence
    const raw = storage.getItem("flashpile:v1:locale");
    expect(raw).toBe('{"locale":"es"}');
  });

  it("sets document.documentElement.lang on locale change", () => {
    const storage = memoryBackend();
    renderWithProvider(storage);

    expect(document.documentElement.lang).toBe("en");

    fireEvent.click(screen.getByTestId("set-es"));
    expect(document.documentElement.lang).toBe("es-US");
  });

  it("sets document.documentElement.dataset.locale on locale change", () => {
    const storage = memoryBackend();
    renderWithProvider(storage);

    expect(document.documentElement.dataset.locale).toBe("en");

    fireEvent.click(screen.getByTestId("set-es"));
    expect(document.documentElement.dataset.locale).toBe("es");
  });

  it("updates meta description on locale change", () => {
    // Add a meta description element (jsdom doesn't have one by default)
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content = "";
    document.head.appendChild(meta);

    const storage = memoryBackend();
    renderWithProvider(storage);

    // English description
    expect(meta.content).toContain("Flashcards and practice tests");

    fireEvent.click(screen.getByTestId("set-es"));
    expect(meta.content).toContain("Tarjetas de estudio");
  });

  it("defaults to en when navigator has no Spanish", () => {
    const storage = memoryBackend();
    renderWithProvider(storage);
    expect(screen.getByTestId("locale").textContent).toBe("en");
  });
});

describe("useI18n throws outside provider", () => {
  it("throws when used without I18nProvider", () => {
    expect(() => render(<TestConsumer />)).toThrow(
      "useI18n() must be used within an <I18nProvider>",
    );
  });
});
