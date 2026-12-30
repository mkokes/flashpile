// Flashpile — Citation component tests
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { I18nProvider } from "../../i18n/I18nProvider.tsx";
import { memoryBackend } from "../../kernel/storage.ts";
import type { StorageBackend } from "../../kernel/storage.ts";
import { Citation } from "../Citation.tsx";

afterEach(() => {
  cleanup();
  document.documentElement.lang = "en";
  document.documentElement.removeAttribute("data-locale");
});

function renderCitation(page: number, storage?: StorageBackend) {
  return render(
    <I18nProvider storage={storage}>
      <Citation page={page} />
    </I18nProvider>,
  );
}

function renderCitationWithLocale(
  page: number,
  locale: Parameters<typeof Citation>[0]["locale"],
  storage?: StorageBackend,
) {
  return render(
    <I18nProvider storage={storage}>
      <Citation page={page} locale={locale} />
    </I18nProvider>,
  );
}

const ENGLISH_URL = "https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf";
const SPANISH_URL = "https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-spanish.pdf";

describe("Citation", () => {
  it("renders English citation text and links the English PDF", () => {
    renderCitation(56);
    const link = screen.getByRole("link");
    expect(link.textContent).toBe("Minnesota Driver's Manual (June 2026), p. 56");
    expect(link.getAttribute("href")).toBe(ENGLISH_URL);
    expect(link.getAttribute("title")).toBe("Open the manual (PDF)");
  });

  it("renders Spanish citation text and links the Spanish PDF", () => {
    const storage = memoryBackend();
    storage.setItem("flashpile:v1:locale", '{"locale":"es"}');
    renderCitation(56, storage);
    const link = screen.getByRole("link");
    expect(link.textContent).toBe(
      "Manual del conductor de Minnesota (junio de 2026), pág. 56 (numeración del manual en inglés)",
    );
    expect(link.getAttribute("href")).toBe(SPANISH_URL);
    expect(link.getAttribute("title")).toBe("Abrir el manual en español (PDF)");
  });

  it("uses English text for page 1 (singular)", () => {
    renderCitation(1);
    const link = screen.getByRole("link");
    expect(link.textContent).toBe("Minnesota Driver's Manual (June 2026), p. 1");
  });

  it("uses Spanish text for page 1 (singular)", () => {
    const storage = memoryBackend();
    storage.setItem("flashpile:v1:locale", '{"locale":"es"}');
    renderCitation(1, storage);
    const link = screen.getByRole("link");
    expect(link.textContent).toBe(
      "Manual del conductor de Minnesota (junio de 2026), pág. 1 (numeración del manual en inglés)",
    );
  });

  describe("locale prop override", () => {
    it("renders in Spanish when locale=es even though the provider is English", () => {
      renderCitationWithLocale(56, "es");
      const link = screen.getByRole("link");
      expect(link.textContent).toBe(
        "Manual del conductor de Minnesota (junio de 2026), pág. 56 (numeración del manual en inglés)",
      );
      expect(link.getAttribute("href")).toBe(SPANISH_URL);
    });

    it("renders in English when locale=en even though the provider is Spanish", () => {
      const storage = memoryBackend();
      storage.setItem("flashpile:v1:locale", '{"locale":"es"}');
      renderCitationWithLocale(56, "en", storage);
      const link = screen.getByRole("link");
      expect(link.textContent).toBe("Minnesota Driver's Manual (June 2026), p. 56");
      expect(link.getAttribute("href")).toBe(ENGLISH_URL);
    });
  });
});
