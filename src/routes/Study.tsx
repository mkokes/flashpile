// Flashpile — Study session route (M2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link, useRoute } from "../router.tsx";
import { DECK_INDEX, loadDeck } from "../data/decks.ts";
import { FlashCard } from "../components/Card.tsx";
import { SignArt } from "../components/SignArt.tsx";
import { ProgressBar } from "../components/ProgressBar.tsx";
import { localStorageBackend } from "../kernel/storage.ts";
import {
  loadProgress,
  saveProgress,
  loadMeta,
  saveMeta,
  buildQueue,
  newSessionId,
  isNewSession,
  resurfaceRetired,
} from "../kernel/sessionManager.ts";
import { applyKnow, applyDontKnow, defaultProgress } from "../kernel/progress.ts";
import type { CardProgress } from "../kernel/progress.ts";
import type { Card } from "../data/types.ts";
import { useToast } from "../components/Toast.tsx";

type Phase = "running" | "summary";

interface UndoEntry {
  cardId: string;
  previous: CardProgress;
}

type StudyMode = "normal" | "learning" | "ids";

export function Study({ deckId }: { deckId: string }) {
  const storage = useMemo(() => localStorageBackend(), []);
  const toast = useToast();
  const { params } = useRoute();
  const [phase, setPhase] = useState<Phase>("running");
  const [cursor, setCursor] = useState(0);
  const [progress, setProgress] = useState<Record<string, CardProgress>>({});
  const [queue, setQueue] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [sessionStartedAt, setSessionStartedAt] = useState(0);
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [sessionKnowCount, setSessionKnowCount] = useState(0);
  const [sessionDontKnowCount, setSessionDontKnowCount] = useState(0);
  const [sessionSeen, setSessionSeen] = useState(0);
  const initializedRef = useRef(false);
  const prevModeRef = useRef<StudyMode>("normal");
  const prevIdsRef = useRef<string | undefined>(undefined);

  const queryPile = params.pile as string | undefined;
  const queryIds = params.ids as string | undefined;
  const mode: StudyMode = queryPile === "learning" ? "learning" : queryIds ? "ids" : "normal";
  const idsList = queryIds ? queryIds.split(",") : undefined;

  const deck = useMemo(() => {
    try {
      return loadDeck(deckId);
    } catch {
      return null;
    }
  }, [deckId]);

  const cardMap = useMemo(() => {
    const m = new Map<string, Card>();
    if (!deck) return m;
    for (const c of deck.cards) {
      m.set(c.id, c);
    }
    return m;
  }, [deck]);

  const topicNames = useMemo(() => {
    const m = new Map<string, string>();
    const entry = DECK_INDEX.decks.find((d) => d.id === deckId);
    if (!entry) return m;
    for (const t of entry.topics) {
      m.set(t.id, t.name);
    }
    return m;
  }, [deckId]);

  const citationLabel = (card: Card) =>
    `Minnesota Driver's Manual (${DECK_INDEX.manual.editionLabel}), p. ${card.cite.page}`;

  useEffect(() => {
    if (!deck) return;
    // FP-9-06: re-initialise when mode/ids change (hash-only query change)
    if (initializedRef.current && prevModeRef.current === mode && prevIdsRef.current === queryIds) {
      return;
    }
    prevModeRef.current = mode;
    prevIdsRef.current = queryIds;
    initializedRef.current = true;

    const storedProgress = loadProgress(storage, deckId);
    const meta = loadMeta(storage, deckId);
    const now = Date.now();
    const newSess = isNewSession(meta, now);
    const sid = newSess || !meta.sessionId ? newSessionId() : meta.sessionId;
    const seed = parseInt(sid.replace(/\D/g, "").slice(-8) || "0", 10) || 1;

    const deckCardIds = deck.cards.map((c) => c.id);
    const resume = !!meta.queue && meta.queue.length > 0 && mode === "normal";
    let stored = storedProgress;
    let q = resume ? meta.queue! : buildQueue(stored, deckCardIds, seed, mode, idsList);

    // M3: PLAN §4.2 — auto new cycle when every card is retired.
    // If a normal study pass starts and the queue is empty because every
    // card is retired, resurface them automatically so the deck starts a
    // fresh cycle (the user can still use Resurface later).
    if (q.length === 0 && mode === "normal") {
      const allRetired = deckCardIds.every(
        (id) => (stored[id] ?? defaultProgress()).status === "retired",
      );
      if (allRetired) {
        stored = resurfaceRetired(stored);
        saveProgress(storage, deckId, stored);
        q = buildQueue(stored, deckCardIds, seed, mode, idsList);
      }
    }

    const startCursor = resume ? (meta.cursor ?? 0) : 0;

    setProgress(stored);
    setQueue(q);
    setSessionId(sid);
    setSessionStartedAt(now);
    setCursor(startCursor);
    // NEW-1: explicitly set phase + reset session counters when re-initialising
    setPhase(q.length > 0 ? "running" : "summary");
    setUndoStack([]);
    setSessionKnowCount(0);
    setSessionDontKnowCount(0);
    setSessionSeen(0);

    saveMeta(storage, deckId, {
      sessionId: sid,
      sessionStartedAt: now,
      lastSessionAt: now,
      queue: mode === "normal" ? q : undefined,
      cursor: mode === "normal" ? startCursor : undefined,
    });
  }, [deck, deckId, storage, mode, idsList]);

  const currentCardId = queue[cursor];
  const currentCard = currentCardId ? cardMap.get(currentCardId) : undefined;
  const currentProgress = currentCardId
    ? (progress[currentCardId] ?? defaultProgress())
    : defaultProgress();

  const persistProgress = useCallback(
    (p: Record<string, CardProgress>) => {
      const ok = saveProgress(storage, deckId, p);
      if (!ok) toast.show("Progress can't be saved in this browser.");
    },
    [storage, deckId, toast],
  );

  const persistCursor = useCallback(
    (q: string[], c: number) => {
      // Only persist queue/cursor for normal mode so a half-finished
      // Still-learning or ?ids= pass doesn't leak into the next normal study.
      if (mode !== "normal") return;
      saveMeta(storage, deckId, {
        sessionId,
        sessionStartedAt,
        lastSessionAt: Date.now(),
        queue: q,
        cursor: c,
      });
    },
    [storage, deckId, sessionId, sessionStartedAt, mode],
  );

  const endSession = useCallback(() => {
    saveMeta(storage, deckId, {
      sessionId,
      sessionStartedAt,
      lastSessionAt: Date.now(),
    });
    setPhase("summary");
  }, [storage, deckId, sessionId, sessionStartedAt]);

  const advance = useCallback(
    (nextProgress: Record<string, CardProgress>, entry: UndoEntry) => {
      setProgress(nextProgress);
      setUndoStack((s) => [...s, entry]);
      persistProgress(nextProgress);
      if (cursor + 1 >= queue.length) {
        endSession();
      } else {
        const nextCursor = cursor + 1;
        setCursor(nextCursor);
        persistCursor(queue, nextCursor);
      }
    },
    [cursor, queue, persistProgress, persistCursor, endSession],
  );

  const handleKnow = useCallback(() => {
    if (!currentCardId) return;
    const prev = currentProgress;
    // NEW-2: pass sessionId so sessionCount bumps once per distinct session
    const updated = applyKnow(prev, Date.now(), sessionId);
    setSessionKnowCount((c) => c + 1);
    setSessionSeen((c) => c + 1);
    advance({ ...progress, [currentCardId]: updated }, { cardId: currentCardId, previous: prev });
  }, [currentCardId, currentProgress, progress, advance]);

  const handleDontKnow = useCallback(() => {
    if (!currentCardId) return;
    const prev = currentProgress;
    const updated = applyDontKnow(prev);
    setSessionDontKnowCount((c) => c + 1);
    setSessionSeen((c) => c + 1);
    advance({ ...progress, [currentCardId]: updated }, { cardId: currentCardId, previous: prev });
  }, [currentCardId, currentProgress, progress, advance]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1]!;
    const nextProgress = { ...progress, [last.cardId]: last.previous };
    const nextQueue = [last.cardId, ...queue.slice(cursor)];
    setProgress(nextProgress);
    setQueue(nextQueue);
    setCursor(0);
    setUndoStack((s) => s.slice(0, -1));
    setSessionSeen((c) => Math.max(0, c - 1));
    if (last.previous.lastResult === "know") {
      setSessionKnowCount((c) => Math.max(0, c - 1));
    } else if (last.previous.lastResult === "dontknow") {
      setSessionDontKnowCount((c) => Math.max(0, c - 1));
    }
    persistProgress(nextProgress);
    persistCursor(nextQueue, 0);
  }, [undoStack, progress, queue, cursor, persistProgress, persistCursor]);

  // Esc leaves the session (progress is already saved after each sort).
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) {
          return;
        }
        window.location.hash = `#/decks/${deckId}`;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [deckId]);

  const restart = useCallback(() => {
    const seed = parseInt(sessionId.replace(/\D/g, "").slice(-8) || "0", 10) || 1;
    const deckCardIds = deck?.cards.map((c) => c.id) ?? [];
    const q = buildQueue(progress, deckCardIds, seed, mode, idsList);
    setQueue(q);
    setCursor(0);
    setPhase("running");
    setUndoStack([]);
    setSessionKnowCount(0);
    setSessionDontKnowCount(0);
    setSessionSeen(0);
    saveMeta(storage, deckId, {
      sessionId,
      sessionStartedAt,
      lastSessionAt: Date.now(),
      queue: q,
      cursor: 0,
    });
  }, [progress, sessionId, sessionStartedAt, mode, idsList, storage, deckId]);

  if (!deck) {
    return (
      <main className="screen-main">
        <h1>Deck not found</h1>
        <p>
          <Link to="/">Go home</Link>
        </p>
      </main>
    );
  }

  if (phase === "summary" || (initializedRef.current && queue.length === 0)) {
    return (
      <SessionSummary
        seen={sessionSeen}
        knowCount={sessionKnowCount}
        dontKnowCount={sessionDontKnowCount}
        deckId={deckId}
        progress={progress}
        total={deck.cards.length}
        isPile={mode === "learning" || mode === "ids"}
        onStudyAgain={restart}
      />
    );
  }

  return (
    <main className="screen-main">
      <div className="topline">
        <a
          href={`#/decks/${deckId}`}
          style={{ color: "var(--color-text-muted)", textDecoration: "none" }}
        >
          &lsaquo; Exit
        </a>
        <span>{mode === "learning" ? "Still learning" : "Study"}</span>
      </div>

      {currentCard && (
        <div className="study-card-area">
          <FlashCard
            key={currentCardId}
            question={
              currentCard.kind === "sign" && currentCard.sign ? (
                <div>
                  <SignArt
                    file={currentCard.sign.file}
                    alt={currentCard.sign.alt}
                    name={currentCard.sign.name}
                  />
                  <p
                    style={{
                      marginTop: "var(--space-5)",
                      fontSize: "var(--text-xl)",
                      fontWeight: "var(--font-weight-quiet-fallback)",
                      lineHeight: "var(--leading-tight)",
                      letterSpacing: "var(--tracking-tight)",
                    }}
                  >
                    {currentCard.question}
                  </p>
                </div>
              ) : (
                currentCard.question
              )
            }
            answer={currentCard.answer}
            explanation={currentCard.explanation}
            citation={citationLabel(currentCard)}
            topic={topicNames.get(currentCard.topic) ?? currentCard.topic}
            cardIndex={cursor}
            totalCards={queue.length}
            onKnow={handleKnow}
            onDontKnow={handleDontKnow}
            onUndo={handleUndo}
            canUndo={undoStack.length > 0}
          />
        </div>
      )}
    </main>
  );
}

function SessionSummary({
  seen,
  knowCount,
  dontKnowCount,
  deckId,
  progress,
  total,
  isPile,
  onStudyAgain,
}: {
  seen: number;
  knowCount: number;
  dontKnowCount: number;
  deckId: string;
  progress: Record<string, CardProgress>;
  total: number;
  isPile: boolean;
  onStudyAgain: () => void;
}) {
  const known = useMemo(() => {
    let c = 0;
    for (const p of Object.values(progress)) {
      if (p.status === "know" || p.status === "retired") c++;
    }
    return c;
  }, [progress]);

  const learningCount = useMemo(() => {
    let c = 0;
    for (const p of Object.values(progress)) {
      if (p.status === "learning") c++;
    }
    return c;
  }, [progress]);

  const clearedPile = isPile && learningCount === 0;

  return (
    <main className="screen-main">
      <div className="session-summary">
        <h2 className="session-summary-title">
          {clearedPile ? "Don't know pile cleared" : "Session complete"}
        </h2>
        <p className="session-summary-sub">
          {seen === 0 ? "Nothing to review" : `${seen} card${seen === 1 ? "" : "s"} reviewed`}
        </p>

        <div className="session-summary-stats">
          <div className="session-summary-stat">
            <div className="session-summary-stat-value" style={{ color: "var(--color-good)" }}>
              {knowCount}
            </div>
            <div className="session-summary-stat-label">Know it</div>
          </div>
          <div className="session-summary-stat">
            <div className="session-summary-stat-value" style={{ color: "var(--color-bad)" }}>
              {dontKnowCount}
            </div>
            <div className="session-summary-stat-label">Don&rsquo;t know</div>
          </div>
        </div>

        <ProgressBar known={known} total={total} />

        <div className="session-summary-buttons" style={{ marginTop: "var(--space-5)" }}>
          {learningCount > 0 && (
            <Link
              to={`/study/${deckId}?pile=learning`}
              className="icon-btn icon-btn-primary"
              style={{ textDecoration: "none", justifyContent: "center" }}
            >
              Still learning ({learningCount} card{learningCount === 1 ? "" : "s"})
            </Link>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={onStudyAgain}
            style={{ justifyContent: "center" }}
          >
            Study again
          </button>
          <Link
            to={`/decks/${deckId}`}
            className="icon-btn"
            style={{ textDecoration: "none", justifyContent: "center" }}
          >
            Back to deck
          </Link>
        </div>
      </div>
    </main>
  );
}
