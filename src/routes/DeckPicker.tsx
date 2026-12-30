// Flashpile — DeckPicker route (M2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useMemo, useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { Link } from "../router.tsx";
import { DECK_INDEX } from "../data/decks.ts";
import { ProgressBar } from "../components/ProgressBar.tsx";
import { useToast } from "../components/Toast.tsx";
import { localStorageBackend } from "../kernel/storage.ts";

export function DeckPicker() {
  const storage = useMemo(() => localStorageBackend(), []);
  const toast = useToast();
  const liveDeck = DECK_INDEX.decks.find((d) => d.live);

  // PWA update prompt — only on the deck picker so it never interrupts a session
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, r) {
      if (r) {
        setInterval(
          () => {
            r.update();
          },
          60 * 60 * 1000,
        ); // hourly check
      }
    },
    onNeedRefresh() {
      setNeedRefresh(true);
    },
  });

  useEffect(() => {
    if (needRefresh) {
      toast.show("New version available — Refresh");
      // Auto-dismiss after showing; user can click toast to refresh
    }
  }, [needRefresh, toast]);

  const handleUpdate = () => {
    if (needRefresh) {
      updateServiceWorker(true);
    }
  };

  return (
    <main className="screen-main">
      <div className="topline">
        <span className="flash-card-counter">Flashpile</span>
        {liveDeck && <span style={{ fontFamily: "var(--font-mono)" }}>{liveDeck.cardCount}</span>}
      </div>
      <h1 className="screen-root-title">Study one thing.</h1>
      <p className="screen-root-sub">Your deck is ready whenever you are.</p>

      {liveDeck && (
        <div className="deck-picker-card">
          <h2 className="deck-picker-card-title">{liveDeck.shortTitle || liveDeck.title}</h2>
          <p className="deck-picker-card-meta">
            {liveDeck.cardCount} cards &middot; {liveDeck.topics.length} topics
          </p>
          <div className="deck-picker-card-inside">
            <strong
              style={{
                color: "var(--color-text)",
                fontWeight: "var(--font-weight-medium)",
              }}
            >
              What&rsquo;s inside
            </strong>{" "}
            &mdash; Speed limits, school buses, right-of-way, road signs and impaired driving, with
            manual page citations.
          </div>
          <DeckProgress deckId={liveDeck.id} total={liveDeck.cardCount} storage={storage} />
          <Link
            to={`/decks/${liveDeck.id}`}
            className="icon-btn icon-btn-primary"
            style={{
              justifyContent: "center",
              textDecoration: "none",
              marginTop: "var(--space-4)",
            }}
          >
            Start studying
          </Link>
        </div>
      )}

      <div className="deck-picker-disabled" aria-disabled="true">
        <span>Second subject slot</span>
        <span
          style={{
            fontSize: "var(--text-xs)",
            color: "var(--color-text-faint)",
          }}
        >
          More soon
        </span>
      </div>

      {/* Subtle update toast handler */}
      {needRefresh && (
        <div style={{ textAlign: "center", marginTop: "var(--space-3)" }}>
          <button
            type="button"
            className="icon-btn"
            style={{
              fontSize: "var(--text-xs)",
              minHeight: "auto",
              padding: "var(--space-2) var(--space-4)",
            }}
            onClick={handleUpdate}
          >
            Refresh to update
          </button>
        </div>
      )}
    </main>
  );
}

function DeckProgress({
  deckId,
  total,
  storage,
}: {
  deckId: string;
  total: number;
  storage: ReturnType<typeof localStorageBackend>;
}) {
  const known = useMemo(() => {
    try {
      const raw = storage.getItem(`flashpile:v1:${deckId}:progress`);
      if (!raw) return 0;
      const data = JSON.parse(raw) as Record<string, unknown>;
      let count = 0;
      for (const v of Object.values(data)) {
        if (
          typeof v === "object" &&
          v !== null &&
          "status" in v &&
          (v.status === "know" || v.status === "retired")
        ) {
          count++;
        }
      }
      return count;
    } catch {
      return 0;
    }
  }, [deckId, storage]);

  return <ProgressBar known={known} total={total} />;
}
