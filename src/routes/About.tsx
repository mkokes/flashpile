// Flashpile — About route (M2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";
import { DECK_INDEX } from "../data/decks.ts";

export function About() {
  const manual = DECK_INDEX.manual;

  return (
    <main className="screen-main">
      <div className="topline">
        <Link to="/">
          <span className="topline-back">&lsaquo; Decks</span>
        </Link>
        <span>About</span>
      </div>

      <h1 className="page-title">About Flashpile</h1>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>Sources</h4>
        <p style={{ margin: 0 }}>
          All cards are written from the{" "}
          <a href={manual.url}>
            {manual.title} ({manual.editionLabel})
          </a>
          , published by {manual.publisher}. Every card carries a page citation so you can verify
          any fact. No text is copied from the manual or from any third-party question bank &mdash;
          every card is original.
        </p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>Practice format disclaimer</h4>
        <p style={{ margin: 0 }}>
          The quiz mode uses a practice format of 40 questions with a pass mark of 80%. The 80%
          threshold comes from the manual (p.&nbsp;10) and state administrative rules. The
          40-question length follows a 2021 state audit of driver examination stations; it is not a
          DVS publication. The real test at a DPS exam station has no time limit. The timer is
          practice realism only.
        </p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>Card licence</h4>
        <p style={{ margin: 0 }}>
          All card content, the app code, and the deck data are GPL-3.0-or-later. You can read,
          share, and modify everything.
        </p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>Sign artwork</h4>
        <p style={{ margin: 0 }}>
          Road-sign artwork is drawn from the federal MUTCD public-domain designs (MUTCD 11th ed.
          §1D.06). The Interstate shield, 511 Travel Information pictograph, and National Scenic
          Byway graphic are expressly excluded per the MUTCD; no MnDOT-specific designs are used.
        </p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>Privacy</h4>
        <p style={{ margin: 0 }}>
          No accounts. No tracking. Your study progress lives in this browser and is never sent
          anywhere. If you clear your browser data or switch devices, your progress is lost.
        </p>
      </section>

      <div style={{ marginTop: "var(--space-5)" }}>
        <Link to="/">Back to decks</Link>
      </div>
    </main>
  );
}
