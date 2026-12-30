// Flashpile — Quiz route (M3): setup → running → feedback → results
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "../router.tsx";
import { DECK_INDEX, loadDeck } from "../data/decks.ts";
import { SignArt } from "../components/SignArt.tsx";
import { localStorageBackend, readJSON, writeJSON } from "../kernel/storage.ts";
import { loadProgress, saveProgress } from "../kernel/sessionManager.ts";
import {
  drawQuiz,
  type DrawnItem,
  type QuizConfig,
  type TimerState,
  timerRemaining,
} from "../kernel/quiz.ts";
import { mulberry32 } from "../kernel/rng.ts";
import type { CardProgress } from "../kernel/progress.ts";
import { applyDontKnow, applyKnow, defaultProgress } from "../kernel/progress.ts";
import type { Card } from "../data/types.ts";
import { shuffleQuizItem } from "../data/quizItem.ts";

type Phase = "setup" | "running" | "feedback" | "results";

interface HistoryEntry {
  date: number;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  timeMs: number;
  perTopic: { topic: string; correct: number; asked: number }[];
  missed: string[];
}

interface AnswerRecord {
  cardId: string;
  selected: number | boolean;
  correctCard: Card | null;
  isCorrect: boolean;
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function formatTimer(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const PREFS_KEY = "prefs";
const HISTORY_KEY_PREFIX = "quizHistory";

function loadPrefs(storage: ReturnType<typeof localStorageBackend>): "timed" | "untimed" {
  return readJSON<{ quizTimer: string }>(storage, PREFS_KEY, { quizTimer: "timed" }).quizTimer as
    | "timed"
    | "untimed";
}

function savePrefs(storage: ReturnType<typeof localStorageBackend>, mode: "timed" | "untimed") {
  writeJSON(storage, PREFS_KEY, { quizTimer: mode });
}

function loadHistory(
  storage: ReturnType<typeof localStorageBackend>,
  deckId: string,
): HistoryEntry[] {
  return readJSON<HistoryEntry[]>(storage, `${deckId}:${HISTORY_KEY_PREFIX}`, []);
}

function saveHistory(
  storage: ReturnType<typeof localStorageBackend>,
  deckId: string,
  history: HistoryEntry[],
) {
  writeJSON(storage, `${deckId}:${HISTORY_KEY_PREFIX}`, history.slice(-10));
}

export function Quiz({ deckId }: { deckId: string }) {
  const storage = useMemo(() => localStorageBackend(), []);
  const [phase, setPhase] = useState<Phase>("setup");
  const [timerMode, setTimerMode] = useState<"timed" | "untimed">(() => loadPrefs(storage));
  const [drawn, setDrawn] = useState<DrawnItem[]>([]);
  const [cursor, setCursor] = useState(0);
  const [selected, setSelected] = useState<number | boolean | null>(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [timerState, setTimerState] = useState<TimerState>({
    kind: "countdown",
    startedAt: 0,
    totalSeconds: 20 * 60,
  });
  const [timeExpired, setTimeExpired] = useState(false);
  const [progress, setProgress] = useState<Record<string, CardProgress>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const deck = useMemo(() => {
    try {
      return loadDeck(deckId);
    } catch {
      return null;
    }
  }, [deckId]);
  const entry = DECK_INDEX.decks.find((d) => d.id === deckId);
  const cfg: QuizConfig = entry?.quiz ?? { questionCount: 40, passPercent: 80, timedMinutes: 20 };

  const cardMap = useMemo(() => {
    const m = new Map<string, Card>();
    if (!deck) return m;
    for (const c of deck.cards) m.set(c.id, c);
    return m;
  }, [deck]);

  const poolSize = deck?.cards.filter((c) => c.quiz !== null).length ?? 0;
  const drawCount = Math.min(cfg.questionCount, poolSize);
  const passThreshold = Math.ceil((cfg.passPercent / 100) * drawCount);

  // Timer tick — just force re-renders; display computes from Date.now()
  useEffect(() => {
    if (phase !== "running") return;
    timerRef.current = setInterval(() => {
      const now = Date.now();
      // Force re-render
      setTimerState((s) => ({ ...s }));
      // FP-9-04: check for expiry
      if (timerState.kind === "countdown" && timerRemaining(timerState, now) <= 0) {
        setTimeExpired(true);
      }
    }, 200);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, timerState.kind]);

  // FP-9-04: time expired — score remaining as wrong and go to results
  const handleTimeExpired = useCallback(() => {
    if (phase !== "running") return;
    // Stop the timer
    if (timerRef.current) clearInterval(timerRef.current);

    const now = Date.now();
    const totalTime = now - timerState.startedAt;

    // Build records for unanswered items — scored wrong
    const remainingAnswers: AnswerRecord[] = [];
    let nextProgress = { ...progress };

    for (let i = cursor; i < drawn.length; i++) {
      const item = drawn[i]!;
      const card = cardMap.get(item.cardId);
      if (answers.some((a) => a.cardId === item.cardId)) continue; // already answered
      remainingAnswers.push({
        cardId: item.cardId,
        selected: -1 as unknown as number, // unanswered
        correctCard: card ?? null,
        isCorrect: false,
      });
      // Apply dontKnow for unanswered cards
      if (card) {
        const prev = nextProgress[card.id] ?? defaultProgress();
        nextProgress = { ...nextProgress, [card.id]: applyDontKnow(prev) };
      }
    }

    setProgress(nextProgress);
    saveProgress(storage, deckId, nextProgress);

    const allAnswers = [...answers, ...remainingAnswers];
    setAnswers(allAnswers);

    const finalCorrect = allAnswers.filter((a) => a.isCorrect).length;

    const perTopic = new Map<string, { correct: number; asked: number }>();
    for (const a of allAnswers) {
      const topic = drawn.find((d) => d.cardId === a.cardId)?.topic ?? "unknown";
      const prev = perTopic.get(topic) ?? { correct: 0, asked: 0 };
      prev.asked++;
      if (a.isCorrect) prev.correct++;
      perTopic.set(topic, prev);
    }

    const history = loadHistory(storage, deckId);
    history.push({
      date: now,
      correct: finalCorrect,
      total: allAnswers.length,
      percent: allAnswers.length === 0 ? 0 : Math.round((finalCorrect / allAnswers.length) * 100),
      passed: finalCorrect >= passThreshold,
      timeMs: totalTime,
      perTopic: [...perTopic.entries()].map(([topic, v]) => ({ topic, ...v })),
      missed: allAnswers.filter((a) => !a.isCorrect).map((a) => a.cardId),
    });
    saveHistory(storage, deckId, history);
    setPhase("results");
  }, [
    phase,
    drawn,
    cursor,
    answers,
    progress,
    cardMap,
    storage,
    deckId,
    timerState,
    passThreshold,
  ]);

  // Time expired effect
  useEffect(() => {
    if (timeExpired && phase === "running") {
      handleTimeExpired();
    }
  }, [timeExpired, phase, handleTimeExpired]);

  const startQuiz = useCallback(() => {
    if (!deck) return;
    const storedProgress = loadProgress(storage, deckId);
    setProgress(storedProgress);
    const seed = Date.now();
    const rng = mulberry32(seed);
    const items = drawQuiz(deck.cards, storedProgress, cfg, rng);
    // FP-9-05: shuffle MC item options so correct answer is not always A.
    // Seed per item by index (items are already shuffled by drawQuiz) so
    // every card gets an independent permutation — not gated on id length.
    const shuffled = items.map((d, i) =>
      d.item.type === "mc"
        ? { ...d, item: shuffleQuizItem(d.item, mulberry32(seed + i * 7919)) }
        : d,
    );
    setDrawn(shuffled);
    setCursor(0);
    setAnswers([]);
    setSelected(null);
    setLocked(false);
    setTimeExpired(false);
    setTimerState({
      kind: timerMode === "timed" ? "countdown" : "countup",
      startedAt: Date.now(),
      totalSeconds: cfg.timedMinutes * 60,
    });
    setPhase("running");
  }, [deck, storage, deckId, cfg, timerMode]);

  const handleSubmit = useCallback(
    (selection: number | boolean) => {
      if (!drawn[cursor]) return;
      const item = drawn[cursor]!;
      const card = cardMap.get(item.cardId);
      const spec = item.item;
      let isCorrect = false;
      if (spec.type === "mc") {
        isCorrect = (selection as number) === spec.correct;
      } else {
        isCorrect = (selection as boolean) === spec.answer;
      }

      // FP-9-08: update card progress on correct and incorrect answers
      if (card) {
        const prev = progress[card.id] ?? defaultProgress();
        if (isCorrect) {
          const updated = applyKnow(prev, Date.now(), false);
          const next = { ...progress, [card.id]: updated };
          setProgress(next);
          saveProgress(storage, deckId, next);
        } else {
          const updated = applyDontKnow(prev);
          const next = { ...progress, [card.id]: updated };
          setProgress(next);
          saveProgress(storage, deckId, next);
        }
      }

      const record: AnswerRecord = {
        cardId: item.cardId,
        selected: selection,
        correctCard: card ?? null,
        isCorrect,
      };
      setAnswers((a) => [...a, record]);
      setPhase("feedback");
    },
    [drawn, cursor, cardMap, progress, storage, deckId],
  );

  const advance = useCallback(() => {
    setSelected(null);
    setLocked(false);
    if (cursor + 1 >= drawn.length) {
      setPhase("results");
      // Save history
      const history = loadHistory(storage, deckId);
      // Recalculate after final answer has been added
      const allAnswers = answers.length > cursor ? answers : [...answers]; // answers is already updated
      const finalCorrect = allAnswers.filter((a) => a.isCorrect).length;
      const totalTime = Date.now() - timerState.startedAt;

      const perTopic = new Map<string, { correct: number; asked: number }>();
      for (const a of allAnswers) {
        const topic = drawn.find((d) => d.cardId === a.cardId)?.topic ?? "unknown";
        const prev = perTopic.get(topic) ?? { correct: 0, asked: 0 };
        prev.asked++;
        if (a.isCorrect) prev.correct++;
        perTopic.set(topic, prev);
      }

      history.push({
        date: Date.now(),
        correct: finalCorrect,
        total: allAnswers.length,
        percent: allAnswers.length === 0 ? 0 : Math.round((finalCorrect / allAnswers.length) * 100),
        passed: finalCorrect >= passThreshold,
        timeMs: totalTime,
        perTopic: [...perTopic.entries()].map(([topic, v]) => ({ topic, ...v })),
        missed: allAnswers.filter((a) => !a.isCorrect).map((a) => a.cardId),
      });
      saveHistory(storage, deckId, history);
    } else {
      setCursor((c) => c + 1);
      setPhase("running");
    }
  }, [cursor, drawn.length, storage, deckId, answers, timerState, passThreshold]);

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

  // ---- SETUP ----
  if (phase === "setup") {
    return (
      <main className="screen-main">
        <div className="topline">
          <Link to={`/decks/${deckId}`}>
            <span className="topline-back">&lsaquo; Back</span>
          </Link>
          <span>Practice test</span>
        </div>

        <h1 className="page-title">Practice test</h1>
        <p className="page-subtitle">
          {drawCount < cfg.questionCount
            ? `This deck has ${poolSize} quiz items. Practice format: ${cfg.questionCount} questions · drawn ${drawCount} · ${cfg.passPercent}% to pass (${passThreshold} correct).`
            : `Practice format: ${cfg.questionCount} questions, ${cfg.passPercent}% to pass (${passThreshold} correct).`}
        </p>

        <div className="quiz-format-notes">
          <p className="quiz-note">
            The {cfg.passPercent}% pass mark comes from the manual (p.&nbsp;10) and state
            administrative rules. The 40-question length follows a 2021 state audit of driver
            examination stations; it is not a DVS publication.
          </p>
        </div>

        <div className="quiz-timer-toggle">
          <label className="quiz-timer-label">
            <input
              type="radio"
              name="timer"
              checked={timerMode === "timed"}
              onChange={() => {
                setTimerMode("timed");
                savePrefs(storage, "timed");
              }}
            />
            <span>Timed — {cfg.timedMinutes}:00 countdown</span>
          </label>
          <label className="quiz-timer-label">
            <input
              type="radio"
              name="timer"
              checked={timerMode === "untimed"}
              onChange={() => {
                setTimerMode("untimed");
                savePrefs(storage, "untimed");
              }}
            />
            <span>Untimed — clock counts up</span>
          </label>
          <p className="quiz-note">
            The timer is practice realism. Exam stations do not time the knowledge test.
          </p>
        </div>

        <div style={{ marginTop: "var(--space-5)" }}>
          <button
            type="button"
            className="icon-btn icon-btn-primary"
            style={{
              justifyContent: "center",
              width: "100%",
              minHeight: "56px",
              fontSize: "var(--text-lg)",
            }}
            onClick={startQuiz}
          >
            Start test
          </button>
        </div>
      </main>
    );
  }

  // ---- RUNNING ----
  const item = drawn[cursor];
  const currentCard = item ? cardMap.get(item.cardId) : null;
  const spec = item?.item;

  if (phase === "running" && spec) {
    return (
      <main className="screen-main">
        <div className="quiz-meta-header">
          <span>
            Question {cursor + 1} of {drawn.length}
          </span>
          <span className="quiz-badge">
            {spec.type === "tf" ? "True / False" : "Practice test"}
          </span>
        </div>
        <div className="quiz-timer-row">
          <span>{timerMode === "timed" ? "Practice timer" : "Elapsed"}</span>
          <strong className="quiz-timer-value mono">
            {formatTimer(timerRemaining(timerState, Date.now()))}
          </strong>
        </div>
        <div className="quiz-progress-track">
          <div
            className="quiz-progress-fill"
            style={{ width: `${(cursor / drawn.length) * 100}%` }}
          />
        </div>
        <span className="quiz-topic-chip">
          {entry?.topics.find((t) => t.id === item.topic)?.name ?? item.topic}
        </span>

        {/* Prompt */}
        {currentCard?.kind === "sign" && currentCard?.sign ? (
          <div className="quiz-sign-wrap">
            <SignArt
              file={currentCard.sign.file}
              alt={currentCard.sign.alt}
              name={currentCard.sign.name}
            />
            <h2 className="quiz-question">{currentCard.question}</h2>
          </div>
        ) : spec.type === "tf" ? (
          <h2 className="quiz-question">{(spec as { statement: string }).statement}</h2>
        ) : (
          <h2 className="quiz-question">{currentCard?.question ?? ""}</h2>
        )}

        {/* MC options */}
        {spec.type === "mc" && (
          <div className="quiz-options" role="radiogroup" aria-label="Answer options">
            {spec.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                className={`quiz-opt${selected === i ? " quiz-opt-selected" : ""}`}
                onClick={() => {
                  if (!locked) setSelected(i);
                }}
                // FP-9-09: double-click or Enter submits immediately
                onDoubleClick={() => {
                  if (selected === i && !locked) {
                    handleSubmit(i);
                  }
                }}
                aria-pressed={selected === i}
              >
                <span>{opt}</span>
                <span className="quiz-opt-letter">{String.fromCharCode(65 + i)}</span>
              </button>
            ))}
          </div>
        )}

        {/* TF options — clicking True/False submits immediately */}
        {spec.type === "tf" && (
          <div className="quiz-tf-grid" role="radiogroup" aria-label="True or false">
            <button
              type="button"
              className={`quiz-opt${selected === true ? " quiz-opt-selected" : ""}`}
              onClick={() => {
                if (!locked) {
                  setSelected(true);
                  setLocked(true);
                  handleSubmit(true);
                }
              }}
              aria-pressed={selected === true}
            >
              True
            </button>
            <button
              type="button"
              className={`quiz-opt${selected === false ? " quiz-opt-selected" : ""}`}
              onClick={() => {
                if (!locked) {
                  setSelected(false);
                  setLocked(true);
                  handleSubmit(false);
                }
              }}
              aria-pressed={selected === false}
            >
              False
            </button>
          </div>
        )}

        {/* MC Submit — grades immediately (FP-9-09: single step) */}
        {spec.type === "mc" && selected !== null && !locked && (
          <div style={{ marginTop: "var(--space-4)" }}>
            <button
              type="button"
              className="icon-btn icon-btn-primary"
              style={{ justifyContent: "center", width: "100%" }}
              onClick={() => {
                setLocked(true);
                handleSubmit(selected as number);
              }}
            >
              Submit
            </button>
          </div>
        )}
      </main>
    );
  }

  // ---- FEEDBACK ----
  if (phase === "feedback") {
    const lastAnswer = answers[answers.length - 1];
    const fbCard = lastAnswer?.correctCard;

    return (
      <main className="screen-main">
        <div className="topline">
          <span>
            Question {answers.length} of {drawn.length}
          </span>
          <span>Feedback</span>
        </div>

        <div
          className={`quiz-feedback-banner ${lastAnswer?.isCorrect ? "quiz-feedback-correct" : "quiz-feedback-wrong"}`}
          role="status"
        >
          {lastAnswer?.isCorrect ? "Correct" : "Incorrect"}
        </div>

        {fbCard && (
          <>
            <div className="quiz-feedback-answer">{fbCard.answer}</div>
            <div className="quiz-feedback-explanation">{fbCard.explanation}</div>
            <div className="quiz-feedback-citation">
              Minnesota Driver's Manual ({DECK_INDEX.manual.editionLabel}), p. {fbCard.cite.page}
            </div>
          </>
        )}

        <div style={{ marginTop: "var(--space-5)" }}>
          <button
            type="button"
            className="icon-btn icon-btn-primary"
            style={{ justifyContent: "center", width: "100%", minHeight: "56px" }}
            onClick={advance}
            autoFocus
          >
            {cursor + 1 >= drawn.length ? "See results" : "Next"}
          </button>
        </div>
      </main>
    );
  }

  // ---- RESULTS ----
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const totalTimeMs = Date.now() - timerState.startedAt;
  const scorePercent = answers.length === 0 ? 0 : Math.round((correctCount / answers.length) * 100);
  const passed = correctCount >= passThreshold;

  // Per-topic
  const perTopic = new Map<string, { correct: number; asked: number; name: string }>();
  for (const a of answers) {
    const topic = drawn.find((d) => d.cardId === a.cardId)?.topic ?? "unknown";
    const name = entry?.topics.find((t) => t.id === topic)?.name ?? topic;
    const prev = perTopic.get(topic) ?? { correct: 0, asked: 0, name };
    prev.asked++;
    if (a.isCorrect) prev.correct++;
    perTopic.set(topic, prev);
  }

  const missedIds = answers.filter((a) => !a.isCorrect).map((a) => a.cardId);

  if (phase === "results") {
    return (
      <main className="screen-main">
        <div className="topline">
          <span>Practice test</span>
          <span>Results</span>
        </div>

        <div className="quiz-score-num">
          {correctCount}/{answers.length}
        </div>
        <div className="quiz-pass-line">
          {scorePercent}% &middot; {passed ? "PASS" : "did not pass"}
        </div>
        <div className="quiz-pass-sub">
          Pass mark {cfg.passPercent}% ({passThreshold} correct &middot; practice format)
        </div>

        <div
          className="quiz-pass-meter"
          role="img"
          aria-label={`Score ${scorePercent} percent, pass mark ${cfg.passPercent} percent`}
        >
          <div
            className="quiz-pass-meter-fill"
            style={{ width: `${Math.min(100, scorePercent)}%` }}
          />
          <div className="quiz-pass-meter-mark" style={{ left: `${cfg.passPercent}%` }} />
        </div>

        <div className="quiz-results-time">Time: {formatTime(totalTimeMs)}</div>

        {/* Per-topic table */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <h4>By topic</h4>
          <ul className="topic-list">
            {[...perTopic.values()].map((t) => (
              <li key={t.name} className="topic-list-item">
                <span className="topic-list-item-name">{t.name}</span>
                <span className="topic-list-item-count">
                  {t.correct}/{t.asked}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Missed */}
        {missedIds.length > 0 && (
          <div style={{ marginBottom: "var(--space-5)" }}>
            <h4>
              Missed &middot; {missedIds.length} question{missedIds.length !== 1 ? "s" : ""}
            </h4>
            {missedIds.map((id) => {
              const card = cardMap.get(id);
              if (!card) return null;
              return (
                <div key={id} className="quiz-miss-item">
                  <div className="quiz-miss-q">{card.question}</div>
                  <div className="quiz-miss-a">{card.answer}</div>
                  <div className="quiz-miss-cite">
                    Minnesota Driver's Manual ({DECK_INDEX.manual.editionLabel}), p.{" "}
                    {card.cite.page}
                  </div>
                  <details className="quiz-miss-details">
                    <summary>Explanation</summary>
                    <p>{card.explanation}</p>
                  </details>
                </div>
              );
            })}
          </div>
        )}

        <div className="actions-stack" style={{ marginTop: "auto" }}>
          {missedIds.length > 0 && (
            <Link
              to={`/study/${deckId}?ids=${missedIds.join(",")}`}
              className="icon-btn icon-btn-primary"
              style={{ textDecoration: "none", justifyContent: "center" }}
            >
              Study {missedIds.length} missed card{missedIds.length !== 1 ? "s" : ""}
            </Link>
          )}
          <button
            type="button"
            className="icon-btn"
            style={{ justifyContent: "center" }}
            onClick={() => {
              setPhase("setup");
              setAnswers([]);
              setDrawn([]);
              setCursor(0);
            }}
          >
            Retake
          </button>
          <Link
            to={`/decks/${deckId}`}
            className="icon-btn"
            style={{ textDecoration: "none", justifyContent: "center" }}
          >
            Back to deck
          </Link>
        </div>
      </main>
    );
  }

  return null;
}
