// Flashpile — Quiz route (M3): setup → running → feedback → results
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Link } from "../router.tsx";
import { DECK_INDEX, loadDeckLocale } from "../data/decks.ts";
import { SignArt } from "../components/SignArt.tsx";
import { Citation } from "../components/Citation.tsx";
import { localStorageBackend, readJSON, writeJSON } from "../kernel/storage.ts";
import {
  loadProgress,
  saveProgress,
  loadMeta,
  saveMeta,
  isNewSession,
  newSessionId,
} from "../kernel/sessionManager.ts";
import {
  drawQuiz,
  type DrawnItem,
  type QuizConfig,
  type TimerState,
  timerRemaining,
  scoreQuiz,
  perTopicBreakdown,
  type Answer,
} from "../kernel/quiz.ts";
import { mulberry32 } from "../kernel/rng.ts";
import type { CardProgress } from "../kernel/progress.ts";
import { applyDontKnow, applyKnow, defaultProgress } from "../kernel/progress.ts";
import type { Card } from "../data/types.ts";
import { shuffleQuizItem } from "../data/quizItem.ts";
import { useI18n } from "../i18n/I18nProvider.tsx";
import type { Locale } from "../i18n/locales.ts";
import { localizedTopic } from "../i18n/helpers.ts";
import { translate } from "../i18n/index.ts";

type Phase = "setup" | "running" | "feedback" | "results";

interface HistoryEntry {
  date: number;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  timeMs: number;
  // topicId is the locale-independent topic id; localise on display (a8).
  perTopic: { topicId: string; correct: number; asked: number }[];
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
  const { t, locale } = useI18n();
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
  const [sessionId, setSessionId] = useState("");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // DEF-2: pin quiz locale at start so all in-flight content stays consistent
  const [quizLocale, setQuizLocale] = useState<Locale | null>(null);
  // Resolved locale for quiz-content widgets: pinned at start, never follows live toggle
  const quizL = quizLocale ?? locale;

  const deck = useMemo(() => {
    try {
      return loadDeckLocale(deckId, locale);
    } catch {
      return null;
    }
  }, [deckId, locale]);

  // Quiz-content deck — pinned to the locale that was active when the quiz started
  const quizDeck = useMemo(() => {
    if (!quizLocale) return null;
    try {
      return loadDeckLocale(deckId, quizLocale);
    } catch {
      return null;
    }
  }, [deckId, quizLocale]);

  const entry = DECK_INDEX.decks.find((d) => d.id === deckId);
  const cfg: QuizConfig = entry?.quiz ?? { questionCount: 40, passPercent: 80, timedMinutes: 20 };

  const cardMap = useMemo(() => {
    const m = new Map<string, Card>();
    if (!deck) return m;
    for (const c of deck.cards) m.set(c.id, c);
    return m;
  }, [deck]);

  const quizCardMap = useMemo(() => {
    const m = new Map<string, Card>();
    if (!quizDeck) return m;
    for (const c of quizDeck.cards) m.set(c.id, c);
    return m;
  }, [quizDeck]);

  // Active deck / cardMap: use quiz-pinned versions when a quiz is in progress
  const activeDeck = quizDeck ?? deck;
  const activeCardMap = quizDeck ? quizCardMap : cardMap;

  const poolSize = activeDeck?.cards.filter((c) => c.quiz !== null).length ?? 0;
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
      const card = activeCardMap.get(item.cardId);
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

    // M6: use kernel scoring — single implementation
    const rawAnswers: Answer[] = allAnswers.map((a) => ({
      cardId: a.cardId,
      selected: a.selected,
    }));
    const score = scoreQuiz(rawAnswers, drawn, cfg.passPercent);
    const topicNames = new Map(
      (entry?.topics ?? []).map((tp) => [tp.id, localizedTopic(entry!, tp.id, locale)]),
    );
    const perTopic = perTopicBreakdown(rawAnswers, drawn, topicNames);

    const history = loadHistory(storage, deckId);
    history.push({
      date: now,
      correct: score.correct,
      total: score.total,
      percent: score.percent,
      passed: score.passed,
      timeMs: totalTime,
      perTopic: perTopic.map((r) => ({ topicId: r.topic, correct: r.correct, asked: r.asked })),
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
    activeCardMap,
    storage,
    deckId,
    timerState,
    cfg,
    entry,
    locale,
  ]);

  // Time expired effect
  useEffect(() => {
    if (timeExpired && phase === "running") {
      handleTimeExpired();
    }
  }, [timeExpired, phase, handleTimeExpired]);

  const startQuiz = useCallback(() => {
    if (!activeDeck) return;
    const storedProgress = loadProgress(storage, deckId);
    setProgress(storedProgress);
    // M1: load/mint a session id so quiz-correct answers bump sessionCount
    const meta = loadMeta(storage, deckId);
    const now = Date.now();
    const newSess = isNewSession(meta, now);
    const sid = newSess || !meta.sessionId ? newSessionId() : meta.sessionId;
    setSessionId(sid);
    saveMeta(storage, deckId, { ...meta, sessionId: sid, lastSessionAt: now });
    // DEF-2: pin the quiz locale so all in-flight content stays consistent
    setQuizLocale(locale);
    const seed = Date.now();
    const rng = mulberry32(seed);
    const items = drawQuiz(activeDeck.cards, storedProgress, cfg, rng);
    // FP-9-05: shuffle MC item options so correct answer is not always A.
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
  }, [activeDeck, storage, deckId, cfg, timerMode, locale]);

  const handleSubmit = useCallback(
    (selection: number | boolean) => {
      if (!drawn[cursor]) return;
      const item = drawn[cursor]!;
      const card = activeCardMap.get(item.cardId);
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
          const updated = applyKnow(prev, Date.now(), sessionId);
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
    [drawn, cursor, activeCardMap, progress, storage, deckId, sessionId],
  );

  const advance = useCallback(() => {
    setSelected(null);
    setLocked(false);
    if (cursor + 1 >= drawn.length) {
      setPhase("results");
      // Save history — use kernel scoring (M6)
      const allAnswers = answers.length > cursor ? answers : [...answers];
      const rawAnswers: Answer[] = allAnswers.map((a) => ({
        cardId: a.cardId,
        selected: a.selected,
      }));
      const score = scoreQuiz(rawAnswers, drawn, cfg.passPercent);
      const topicNames = new Map(
        (entry?.topics ?? []).map((tp) => [tp.id, localizedTopic(entry!, tp.id, locale)]),
      );
      const perTopic = perTopicBreakdown(rawAnswers, drawn, topicNames);

      const history = loadHistory(storage, deckId);
      history.push({
        date: Date.now(),
        correct: score.correct,
        total: score.total,
        percent: score.percent,
        passed: score.passed,
        timeMs: Date.now() - timerState.startedAt,
        perTopic: perTopic.map((r) => ({ topicId: r.topic, correct: r.correct, asked: r.asked })),
        missed: allAnswers.filter((a) => !a.isCorrect).map((a) => a.cardId),
      });
      saveHistory(storage, deckId, history);
    } else {
      setCursor((c) => c + 1);
      setPhase("running");
    }
  }, [cursor, drawn, storage, deckId, answers, timerState, cfg, entry, locale]);

  // Derived values needed by the M5 keyboard handler
  const item = drawn[cursor];
  const currentCard = item ? activeCardMap.get(item.cardId) : null;
  const spec = item?.item;

  // M5: keyboard handler for 1-4 (select option), arrows (move selection + focus) and Enter (submit)
  const optionsRef = useRef<HTMLDivElement>(null);

  // Move DOM focus to a specific option in the current radiogroup (roving tabindex).
  const focusOption = useCallback((index: number | boolean) => {
    const radios = optionsRef.current?.querySelectorAll<HTMLElement>('[role="radio"]');
    if (!radios || radios.length === 0) return;
    if (typeof index === "boolean") {
      radios[index ? 0 : 1]?.focus();
    } else {
      radios[index]?.focus();
    }
  }, []);

  useEffect(() => {
    const submit = (sel: number | boolean) => {
      setLocked(true);
      handleSubmit(sel);
    };

    const handler = (e: KeyboardEvent) => {
      if (phase !== "running") return;
      const key = e.key;
      const target = e.target as HTMLElement | null;
      const isRadio = target?.getAttribute("role") === "radio";

      // 1-4 and the arrows work regardless of the focused element (a button holds
      // focus by design in a roving radiogroup). Enter defers to a native button
      // (Submit/Next) but submits directly when the target is a radio in the group.
      if (spec?.type === "mc") {
        if (!locked && key >= "1" && key <= "4") {
          e.preventDefault();
          const idx = Number(key) - 1;
          setSelected(idx);
          focusOption(idx);
        } else if (!locked && (key === "ArrowDown" || key === "ArrowRight")) {
          e.preventDefault();
          const base = typeof selected === "number" ? selected : -1;
          const next = Math.min(spec.options.length - 1, base + 1);
          setSelected(next);
          focusOption(next);
        } else if (!locked && (key === "ArrowUp" || key === "ArrowLeft")) {
          e.preventDefault();
          const base = typeof selected === "number" ? selected : 0;
          const next = Math.max(0, base - 1);
          setSelected(next);
          focusOption(next);
        } else if (key === "Enter") {
          if (isRadio) {
            if (selected !== null && !locked) {
              e.preventDefault();
              submit(selected as number);
            }
            return;
          }
          if (target instanceof HTMLButtonElement || target instanceof HTMLInputElement) return;
          if (selected !== null && !locked) {
            e.preventDefault();
            submit(selected as number);
          }
        }
      } else if (spec?.type === "tf") {
        if (!locked && key === "1") {
          e.preventDefault();
          setSelected(true);
          focusOption(true);
        } else if (!locked && key === "2") {
          e.preventDefault();
          setSelected(false);
          focusOption(false);
        } else if (
          !locked &&
          (key === "ArrowDown" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowLeft")
        ) {
          e.preventDefault();
          const next = selected !== true;
          setSelected(next);
          focusOption(next);
        } else if (key === "Enter") {
          if (isRadio) {
            if (selected !== null && !locked) {
              e.preventDefault();
              submit(selected as boolean);
            }
            return;
          }
          if (target instanceof HTMLButtonElement || target instanceof HTMLInputElement) return;
          if (selected !== null && !locked) {
            e.preventDefault();
            submit(selected as boolean);
          }
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, spec, locked, selected, handleSubmit, focusOption]);

  // M5: focus first option on each new question (cursor change)
  useEffect(() => {
    if (phase !== "running" || !optionsRef.current) return;
    // Small delay to let the DOM settle after phase/cursor change
    const timer = setTimeout(() => {
      const first = optionsRef.current?.querySelector<HTMLElement>('[role="radio"]');
      first?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [phase, cursor]);

  // ---- Derived values (must be above every early return so hook count is stable — DEF-1) ----
  const rawAnswers: Answer[] = useMemo(
    () => answers.map((a) => ({ cardId: a.cardId, selected: a.selected })),
    [answers],
  );
  const quizScore = useMemo(
    () => scoreQuiz(rawAnswers, drawn, cfg.passPercent),
    [rawAnswers, drawn, cfg.passPercent],
  );
  const topicNames = useMemo(() => {
    const l = quizLocale ?? locale;
    return new Map((entry?.topics ?? []).map((tp) => [tp.id, localizedTopic(entry!, tp.id, l)]));
  }, [entry, locale, quizLocale]);
  const perTopic = useMemo(
    () => perTopicBreakdown(rawAnswers, drawn, topicNames),
    [rawAnswers, drawn, topicNames],
  );
  const missedIds = useMemo(
    () => answers.filter((a) => !a.isCorrect).map((a) => a.cardId),
    [answers],
  );

  if (!activeDeck) {
    return (
      <main className="screen-main">
        <h1>{t("deck.notFound")}</h1>
        <p>
          <Link to="/">{t("nav.goHome")}</Link>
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
            <span className="topline-back">{t("quiz.back")}</span>
          </Link>
          <span>{t("quiz.practiceTest")}</span>
        </div>

        <h1 className="page-title">{t("quiz.practiceTest")}</h1>
        <p className="page-subtitle">
          {drawCount < cfg.questionCount
            ? t("quiz.formatShortfall", {
                poolSize: String(poolSize),
                questions: String(cfg.questionCount),
                drawn: String(drawCount),
                passPercent: String(cfg.passPercent),
                passThreshold: String(passThreshold),
              })
            : t("quiz.formatShort", {
                questions: String(cfg.questionCount),
                passPercent: String(cfg.passPercent),
                passThreshold: String(passThreshold),
              })}
        </p>

        <div className="quiz-format-notes">
          <p className="quiz-note">
            {t("quiz.passMarkNote", { passPercent: String(cfg.passPercent) })}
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
            <span>{t("quiz.timedLabel", { minutes: String(cfg.timedMinutes) })}</span>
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
            <span>{t("quiz.untimedLabel")}</span>
          </label>
          <p className="quiz-note">{t("quiz.timerNote")}</p>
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
            {t("quiz.startTest")}
          </button>
        </div>
      </main>
    );
  }

  // ---- RUNNING ----
  if (phase === "running" && spec) {
    const topicName = entry ? localizedTopic(entry, item.topic, quizL) : item.topic;

    return (
      <main className="screen-main">
        <div className="quiz-meta-header">
          <span>
            {t("quiz.questionCounter", {
              current: String(cursor + 1),
              total: String(drawn.length),
            })}
          </span>
          <span className="quiz-badge">
            {spec.type === "tf"
              ? translate(quizL, "quiz.trueFalse")
              : translate(quizL, "quiz.practiceTest")}
          </span>
        </div>
        <div className="quiz-timer-row">
          <span>{timerMode === "timed" ? t("quiz.practiceTimer") : t("quiz.elapsed")}</span>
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
        <span className="quiz-topic-chip">{topicName}</span>

        {/* Prompt */}
        {currentCard?.kind === "sign" && currentCard?.sign ? (
          <div className="quiz-sign-wrap">
            <SignArt
              file={currentCard.sign.file}
              alt={currentCard.sign.alt}
              name={currentCard.sign.name}
            />
            <h2 className="quiz-question" id="quiz-question-heading">
              {currentCard.question}
            </h2>
          </div>
        ) : spec.type === "tf" ? (
          <h2 className="quiz-question" id="quiz-question-heading">
            {(spec as { statement: string }).statement}
          </h2>
        ) : (
          <h2 className="quiz-question" id="quiz-question-heading">
            {currentCard?.question ?? ""}
          </h2>
        )}

        {/* MC options — M5: proper radio group semantics */}
        {spec.type === "mc" && (
          <div
            ref={optionsRef}
            className="quiz-options"
            role="radiogroup"
            aria-labelledby="quiz-question-heading"
          >
            {spec.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={selected === i}
                tabIndex={selected === null ? (i === 0 ? 0 : -1) : selected === i ? 0 : -1}
                className={`quiz-opt${selected === i ? " quiz-opt-selected" : ""}`}
                onClick={() => {
                  if (!locked) setSelected(i);
                }}
                onDoubleClick={() => {
                  if (selected === i && !locked) {
                    handleSubmit(i);
                  }
                }}
              >
                <span>{opt}</span>
                <span className="quiz-opt-letter">{String.fromCharCode(65 + i)}</span>
              </button>
            ))}
          </div>
        )}

        {/* TF options — M5: proper radio group semantics */}
        {spec.type === "tf" && (
          <div
            ref={optionsRef}
            className="quiz-tf-grid"
            role="radiogroup"
            aria-labelledby="quiz-question-heading"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selected === true}
              tabIndex={selected === false ? -1 : 0}
              className={`quiz-opt${selected === true ? " quiz-opt-selected" : ""}`}
              onClick={() => {
                if (!locked) {
                  setSelected(true);
                  setLocked(true);
                  handleSubmit(true);
                }
              }}
            >
              {translate(quizL, "quiz.true")}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={selected === false}
              tabIndex={selected === false ? 0 : -1}
              className={`quiz-opt${selected === false ? " quiz-opt-selected" : ""}`}
              onClick={() => {
                if (!locked) {
                  setSelected(false);
                  setLocked(true);
                  handleSubmit(false);
                }
              }}
            >
              {translate(quizL, "quiz.false")}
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
              {t("quiz.submit")}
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
            {t("quiz.questionCounter", {
              current: String(answers.length),
              total: String(drawn.length),
            })}
          </span>
          <span>{t("quiz.feedback")}</span>
        </div>

        <div
          className={`quiz-feedback-banner ${lastAnswer?.isCorrect ? "quiz-feedback-correct" : "quiz-feedback-wrong"}`}
          role="status"
        >
          {lastAnswer?.isCorrect ? t("quiz.correct") : t("quiz.incorrect")}
        </div>

        {fbCard && (
          <>
            <div className="quiz-feedback-answer">{fbCard.answer}</div>
            <div className="quiz-feedback-explanation">{fbCard.explanation}</div>
            <div className="quiz-feedback-citation">
              <Citation page={fbCard.cite.page} locale={quizLocale ?? undefined} />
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
            {cursor + 1 >= drawn.length ? t("quiz.seeResults") : t("quiz.next")}
          </button>
        </div>
      </main>
    );
  }

  // ---- RESULTS ----
  if (phase === "results") {
    const pluralSuffix = (n: number) => (n === 1 ? "" : "s");

    return (
      <main className="screen-main">
        <div className="topline">
          <span>{t("quiz.practiceTest")}</span>
          <span>{t("quiz.results")}</span>
        </div>

        <div className="quiz-score-num">
          {quizScore.correct}/{quizScore.total}
        </div>
        <div className="quiz-pass-line">
          {t("quiz.passLine", {
            percent: String(quizScore.percent),
            result: quizScore.passed ? t("quiz.pass") : t("quiz.didNotPass"),
          })}
        </div>
        <div className="quiz-pass-sub">
          {t("quiz.passMarkLine", {
            percent: String(cfg.passPercent),
            threshold: String(passThreshold),
          })}
        </div>

        <div
          className="quiz-pass-meter"
          role="img"
          aria-label={t("quiz.scoreAria", {
            percent: String(quizScore.percent),
            passMark: String(cfg.passPercent),
          })}
        >
          <div
            className="quiz-pass-meter-fill"
            style={{ width: `${Math.min(100, quizScore.percent)}%` }}
          />
          <div className="quiz-pass-meter-mark" style={{ left: `${cfg.passPercent}%` }} />
        </div>

        <div className="quiz-results-time">
          {t("quiz.time", { time: formatTime(Date.now() - timerState.startedAt) })}
        </div>

        {/* Per-topic table */}
        <div style={{ marginBottom: "var(--space-5)" }}>
          <h4>{t("quiz.byTopic")}</h4>
          <ul className="topic-list">
            {perTopic.map((tp) => (
              <li key={tp.topic} className="topic-list-item">
                <span className="topic-list-item-name">{tp.name}</span>
                <span className="topic-list-item-count">
                  {tp.correct}/{tp.asked}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Missed */}
        {missedIds.length > 0 && (
          <div style={{ marginBottom: "var(--space-5)" }}>
            <h4>
              {t("quiz.missed", {
                count: String(missedIds.length),
                plural: pluralSuffix(missedIds.length),
              })}
            </h4>
            {missedIds.map((id) => {
              const card = activeCardMap.get(id);
              if (!card) return null;
              return (
                <div key={id} className="quiz-miss-item">
                  <div className="quiz-miss-q">{card.question}</div>
                  <div className="quiz-miss-a">{card.answer}</div>
                  <div className="quiz-miss-cite">
                    <Citation page={card.cite.page} locale={quizLocale ?? undefined} />
                  </div>
                  <details className="quiz-miss-details">
                    <summary>{t("quiz.explanation")}</summary>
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
              {t("quiz.studyMissed", {
                count: String(missedIds.length),
                plural: pluralSuffix(missedIds.length),
              })}
            </Link>
          )}
          <button
            type="button"
            className="icon-btn"
            style={{ justifyContent: "center" }}
            onClick={() => {
              setQuizLocale(null);
              setPhase("setup");
              setAnswers([]);
              setDrawn([]);
              setCursor(0);
            }}
          >
            {t("quiz.retake")}
          </button>
          <Link
            to={`/decks/${deckId}`}
            className="icon-btn"
            style={{ textDecoration: "none", justifyContent: "center" }}
          >
            {t("quiz.backToDeck")}
          </Link>
        </div>
      </main>
    );
  }

  return null;
}
