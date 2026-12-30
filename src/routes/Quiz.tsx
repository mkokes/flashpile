// Flashpile — Quiz placeholder (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function Quiz({ deckId }: { deckId: string }) {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>Practice Quiz: {deckId}</h1>
      <p>Quiz mode — coming in M3.</p>
      <p>
        <Link to={`/decks/${deckId}`}>Back to deck</Link>
      </p>
    </main>
  );
}
