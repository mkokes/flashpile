// Flashpile — app shell with error boundary, theme, toasts, i18n
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Component, type ReactNode } from "react";
import { useRoute } from "./router.tsx";
import { DeckPicker } from "./routes/DeckPicker.tsx";
import { DeckHome } from "./routes/DeckHome.tsx";
import { Study } from "./routes/Study.tsx";
import { Quiz } from "./routes/Quiz.tsx";
import { About } from "./routes/About.tsx";
import { NotFound } from "./routes/NotFound.tsx";
import { ToastProvider } from "./components/Toast.tsx";
import { ThemeToggle } from "./components/ThemeToggle.tsx";
import { LocaleToggle } from "./components/LocaleToggle.tsx";
import { I18nProvider, useI18n } from "./i18n/I18nProvider.tsx";
import type { MessageKey } from "./i18n/en.ts";

type TFunc = (key: MessageKey, vars?: Record<string, string | number>) => string;

class ErrorBoundary extends Component<{ children: ReactNode; t: TFunc }, { error: Error | null }> {
  constructor(props: { children: ReactNode; t: TFunc }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "var(--space-5)", textAlign: "center" }}>
          <h1>{this.props.t("app.error.title")}</h1>
          <p style={{ color: "var(--color-text-muted)" }}>{this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })}>
            {this.props.t("app.error.retry")}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "var(--space-2)",
          gap: "var(--space-2)",
        }}
      >
        <LocaleToggle />
        <ThemeToggle />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}

function Routes() {
  const { path, params: _params } = useRoute();

  if (path === "/") return <DeckPicker />;
  if (path === "/about") return <About />;
  if (path.startsWith("/decks/")) {
    const deckId = path.split("/")[2]!;
    return <DeckHome deckId={deckId} />;
  }
  if (path.startsWith("/study/")) {
    const deckId = path.split("/")[2]!;
    return <Study deckId={deckId} />;
  }
  if (path.startsWith("/quiz/")) {
    const deckId = path.split("/")[2]!;
    return <Quiz deckId={deckId} />;
  }

  return <NotFound />;
}

function AppShell() {
  const { t } = useI18n() as { t: TFunc };
  return (
    <ErrorBoundary t={t}>
      <ToastProvider>
        <Shell>
          <Routes />
        </Shell>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
