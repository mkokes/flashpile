// Flashpile — theme toggle (data-theme on <html>, persisted in localStorage)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useEffect, useCallback } from "react";
import { useI18n } from "../i18n/I18nProvider.tsx";

const KEY = "flashpile-c-theme";

function getStored(): "dark" | "light" {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    // ignore
  }
  return "dark";
}

export function useTheme(): ["dark" | "light", () => void] {
  const [theme, setTheme] = useState<"dark" | "light">(getStored);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return [theme, toggle];
}

export function ThemeToggle() {
  const { t } = useI18n();
  const [theme, toggle] = useTheme();

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={theme === "dark" ? t("a11y.switchToLight") : t("a11y.switchToDark")}
    >
      {theme === "dark" ? t("theme.light") : t("theme.dark")}
    </button>
  );
}
