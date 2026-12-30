// Flashpile — DeckHome placeholder (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function DeckHome({ deckId }: { deckId: string }) {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>Deck: {deckId}</h1>
      <p>
        <Link to={`/study/${deckId}`}>Study</Link>
      </p>
      <p>
        <Link to={`/quiz/${deckId}`}>Practice Quiz</Link>
      </p>
      <p>
        <Link to="/">Back to decks</Link>
      </p>
    </main>
  );
}
