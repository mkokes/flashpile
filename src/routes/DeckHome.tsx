// Flashpile — DeckHome route (M2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useMemo } from "react";
import { Link } from "../router.tsx";
import { DECK_INDEX } from "../data/decks.ts";
import { ProgressBar } from "../components/ProgressBar.tsx";
import { localStorageBackend } from "../kernel/storage.ts";
import {
  loadProgress,
  loadMeta,
  resetDeck,
  resurfaceRetired,
  saveProgress,
} from "../kernel/sessionManager.ts";
import { hasLearningCards } from "../kernel/session.ts";
import { readJSON } from "../kernel/storage.ts";

export function DeckHome({ deckId }: { deckId: string }) {
  const storage = useMemo(() => localStorageBackend(), []);
  const [confirmReset, setConfirmReset] = useState(false);

  const entry = DECK_INDEX.decks.find((d) => d.id === deckId);
  if (!entry) {
    return (
      <main className="screen-main">
        <h1>Deck not found</h1>
        <p>
          <Link to="/">Go home</Link>
        </p>
      </main>
    );
  }

  const progress = useMemo(() => loadProgress(storage, deckId), [storage, deckId]);
  const meta = useMemo(() => loadMeta(storage, deckId), [storage, deckId]);

  const known = useMemo(() => {
    let count = 0;
    for (const p of Object.values(progress)) {
      if (p.status === "know" || p.status === "retired") count++;
    }
    return count;
  }, [progress]);

  const learning = hasLearningCards(progress);
  const hasQueue = meta.queue && meta.queue.length > 0;

  const handleResurface = () => {
    const next = resurfaceRetired(progress);
    saveProgress(storage, deckId, next);
    window.location.reload();
  };

  const handleReset = () => {
    resetDeck(storage, deckId);
    setConfirmReset(false);
    window.location.reload();
  };

  // Per-topic known counts
  const topicKnown = useMemo(() => {
    const map = new Map<string, { known: number; total: number }>();
    for (const t of entry.topics) {
      map.set(t.id, { known: 0, total: t.cards });
    }
    for (const [id, p] of Object.entries(progress)) {
      if (p.status === "know" || p.status === "retired") {
        const prefix = id.replace(/-\d{3}$/, "");
        const existing = map.get(prefix);
        if (existing) existing.known++;
      }
    }
    return map;
  }, [progress, entry.topics]);

  const historyEntries = useMemo(() => {
    return readJSON<
      {
        date: number;
        correct: number;
        total: number;
        percent: number;
        passed: boolean;
        timeMs: number;
      }[]
    >(storage, `${deckId}:quizHistory`, []);
  }, [storage, deckId]);

  const learningCount = Object.values(progress).filter((p) => p.status === "learning").length;

  return (
    <main className="screen-main">
      <div className="topline">
        <Link to="/">
          <span className="topline-back">&lsaquo; Decks</span>
        </Link>
        <span>{entry.shortTitle}</span>
      </div>

      <h1 className="page-title">{entry.title}</h1>
      <p className="page-subtitle">
        {entry.cardCount} cards &middot; {entry.topics.length} topics
      </p>

      <div style={{ margin: "var(--space-6) 0" }}>
        <div
          style={{
            fontSize: "var(--text-lg)",
            fontWeight: "var(--font-weight-normal)",
            letterSpacing: "var(--tracking-tight)",
            marginBottom: "var(--space-1)",
          }}
        >
          {known} of {entry.cardCount} known
        </div>
        <ProgressBar known={known} total={entry.cardCount} label="" />
      </div>

      <div className="actions-stack">
        <Link
          to={hasQueue ? `/study/${deckId}` : `/study/${deckId}`}
          className="icon-btn icon-btn-primary"
          style={{ textDecoration: "none", justifyContent: "space-between" }}
        >
          <span className="icon-btn-label">
            {hasQueue ? "Continue session" : "Study flashcards"}
          </span>
          <span className="icon-btn-sub">&rarr;</span>
        </Link>

        {learning ? (
          <Link
            to={`/study/${deckId}?pile=learning`}
            className="icon-btn"
            style={{
              textDecoration: "none",
              justifyContent: "space-between",
            }}
          >
            <span className="icon-btn-label">Still learning</span>
            <span className="icon-btn-sub">
              {learningCount} card{learningCount === 1 ? "" : "s"}
            </span>
          </Link>
        ) : (
          <button
            type="button"
            className="icon-btn"
            disabled
            style={{ justifyContent: "space-between" }}
          >
            <span className="icon-btn-label">Still learning</span>
            <span className="icon-btn-sub">Nothing in your Don&rsquo;t know pile</span>
          </button>
        )}

        <Link
          to={`/quiz/${deckId}`}
          className="icon-btn"
          style={{ textDecoration: "none", justifyContent: "space-between" }}
        >
          <span className="icon-btn-label">Practice test</span>
          <span className="icon-btn-sub">40 questions</span>
        </Link>
      </div>

      {/* Topic list */}
      <ul className="topic-list">
        {entry.topics.map((t) => (
          <li key={t.id} className="topic-list-item">
            <span className="topic-list-item-name">{t.name}</span>
            <span className="topic-list-item-count">
              {topicKnown.get(t.id)?.known ?? 0}/{t.cards}
            </span>
          </li>
        ))}
      </ul>

      {/* Quiz history */}
      <div style={{ marginBottom: "var(--space-5)" }}>
        <h4>Last quiz results</h4>
        {historyEntries.length === 0 ? (
          <p style={{ color: "var(--color-text-faint)", fontSize: "var(--text-sm)" }}>
            No quiz results yet. Take a practice test to see your scores here.
          </p>
        ) : (
          <ul className="quiz-history-list">
            {[...historyEntries].reverse().map((h, i) => (
              <li key={i} className="quiz-history-item">
                <span>
                  {h.correct}/{h.total} &middot; {h.percent}% {h.passed ? "PASS" : ""}
                </span>
                <span className="quiz-history-date">{new Date(h.date).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Foot */}
      <div className="deck-home-foot">
        <Link to="/about">About Flashpile</Link>
        <button type="button" onClick={handleResurface}>
          Resurface retired
        </button>
        <button type="button" onClick={() => setConfirmReset(true)}>
          Reset progress
        </button>
      </div>

      {/* Confirm dialog */}
      {confirmReset && (
        <div className="confirm-overlay" onClick={() => setConfirmReset(false)}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <p>
              Reset all progress for this deck? Your known cards and session state will be lost.
            </p>
            <div className="confirm-box-buttons">
              <button type="button" className="icon-btn" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button type="button" className="icon-btn icon-btn-primary" onClick={handleReset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
