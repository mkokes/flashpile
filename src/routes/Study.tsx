// Flashpile — Study placeholder (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function Study({ deckId }: { deckId: string }) {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>Study: {deckId}</h1>
      <p>Study mode — coming in M2.</p>
      <p>
        <Link to={`/decks/${deckId}`}>Back to deck</Link>
      </p>
    </main>
  );
}
