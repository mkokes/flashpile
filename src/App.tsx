// Flashpile — app shell with error boundary and theme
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

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  constructor(props: { children: ReactNode }) {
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
          <h1>Something went wrong</h1>
          <p style={{ color: "var(--color-text-muted)" }}>{this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const stored = localStorage.getItem("flashpile-c-theme");
  const initial = stored === "light" || stored === "dark" ? stored : "dark";
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = initial;
  }

  return <>{children}</>;
}

function Routes() {
  const { path, params: _params } = useRoute();

  // Match static routes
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

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Routes />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
