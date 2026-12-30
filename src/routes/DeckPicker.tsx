// Flashpile — DeckPicker placeholder (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function DeckPicker() {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>Flashpile</h1>
      <p>Flashcards and practice tests for real-world exams.</p>
      <ul>
        <li>
          <Link to="/decks/mn-class-d">Minnesota Class D</Link>
        </li>
      </ul>
      <p style={{ color: "var(--color-text-muted)" }}>More subjects coming.</p>
    </main>
  );
}
