// Flashpile — About placeholder (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";

export function About() {
  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>About Flashpile</h1>
      <p>Free, offline-capable flashcards and practice tests.</p>
      <p>
        Built from the{" "}
        <a href="https://assets.dps.mn.gov/files/dvs/dvs-class-d-drivers-manual-english.pdf">
          Minnesota Driver's Manual (June 2026)
        </a>
        . All cards are original — no text copied from the manual or any third-party question bank.
        Sign artwork is drawn from the federal MUTCD public-domain designs (11th ed. §1D.06).
      </p>
      <p>No accounts. No tracking. Your progress stays in this browser.</p>
      <p>
        <Link to="/">Back to decks</Link>
      </p>
    </main>
  );
}
