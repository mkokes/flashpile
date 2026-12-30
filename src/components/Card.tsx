// Flashpile — flip card component (front/back, keyboard, swipe, a11y)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { useI18n } from "../i18n/I18nProvider.tsx";

export interface CardProps {
  question: ReactNode;
  answer: ReactNode;
  explanation: ReactNode;
  citation: ReactNode;
  topic: string;
  cardIndex: number;
  totalCards: number;
  onKnow: () => void;
  onDontKnow: () => void;
  onUndo: () => void;
  canUndo: boolean;
}

type Face = "front" | "back";

export function FlashCard({
  question,
  answer,
  explanation,
  citation,
  topic,
  cardIndex,
  totalCards,
  onKnow,
  onDontKnow,
  onUndo,
  canUndo,
}: CardProps) {
  const { t } = useI18n();
  const [face, setFace] = useState<Face>("front");
  const [announcement, setAnnouncement] = useState("");
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // swipe tracking
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const touchMoved = useRef(false);

  const flip = useCallback(() => {
    setFace((f) => {
      const next = f === "front" ? "back" : "front";
      if (next === "back") {
        // FP-9-11: announce the actual answer text
        setAnnouncement(
          t("card.ariaAnswer", {
            answer: typeof answer === "string" ? answer : t("card.seeCard"),
          }),
        );
      }
      return next;
    });
  }, [answer, t]);

  // focus visible face after flip
  useEffect(() => {
    const timer = setTimeout(() => {
      if (face === "front") frontRef.current?.focus();
      else backRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [face]);

  const handleKnow = useCallback(() => {
    if (face === "front") {
      flip();
      return;
    }
    onKnow();
    setFace("front");
  }, [face, flip, onKnow]);

  const handleDontKnow = useCallback(() => {
    if (face === "front") {
      flip();
      return;
    }
    onDontKnow();
    setFace("front");
  }, [face, flip, onDontKnow]);

  // keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
      if (e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        flip();
      } else if (e.key === "ArrowRight" || e.key === "k" || e.key === "K") {
        e.preventDefault();
        handleKnow();
      } else if (e.key === "ArrowLeft" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        handleDontKnow();
      } else if (e.key === "ArrowUp" || e.key === "u" || e.key === "U") {
        e.preventDefault();
        if (canUndo) onUndo();
      } else if (e.key === "Escape") {
        e.preventDefault();
        // handled by Study route
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [flip, handleKnow, handleDontKnow, onUndo, canUndo]);

  // swipe
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0]!;
    touchStart.current = { x: t.clientX, y: t.clientY };
    touchMoved.current = false;
  }, []);

  const onTouchMove = useCallback(() => {
    touchMoved.current = true;
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStart.current || !touchMoved.current) return;
      const t = e.changedTouches[0]!;
      const dx = t.clientX - touchStart.current.x;
      const dy = t.clientY - touchStart.current.y;
      touchStart.current = null;

      const threshold = 60;
      // Only act on a real horizontal swipe — sort left/right.
      // Taps (no movement) flip via onClick. Vertical drags (scrolling)
      // are handled by the browser; do nothing here.
      if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0) handleKnow();
        else handleDontKnow();
      }
    },
    [handleKnow, handleDontKnow],
  );

  const isFront = face === "front";

  return (
    <div
      ref={cardRef}
      className="flash-card"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      <div className="flash-card-header">
        <span className="flash-card-counter">
          {t("card.counter", { n: String(cardIndex + 1), m: String(totalCards) })}
        </span>
        <span className="flash-card-topic">{topic}</span>
      </div>

      {/* Front face */}
      <div
        ref={frontRef}
        tabIndex={isFront ? 0 : -1}
        aria-hidden={!isFront}
        className="flash-card-face flash-card-front"
        style={{ display: isFront ? "flex" : "none" }}
        onClick={flip}
        {...((!isFront ? ({ inert: "" } as Record<string, unknown>) : {}) as Record<
          string,
          unknown
        >)}
      >
        <div className="flash-card-question">{question}</div>
        <div className="flash-card-front-hint">
          <kbd>{t("card.keySpace")}</kbd> {t("card.orTapToFlip")}
        </div>
      </div>

      {/* Back face */}
      <div
        ref={backRef}
        tabIndex={isFront ? -1 : 0}
        aria-hidden={isFront}
        className="flash-card-face flash-card-back"
        style={{ display: isFront ? "none" : "flex" }}
      >
        <div className="flash-card-answer">{answer}</div>
        <div className="flash-card-explanation">{explanation}</div>
        <div className="flash-card-citation">{citation}</div>
        <div className="flash-card-grade-zone">
          <div className="flash-card-pile-buttons">
            <button
              type="button"
              className="flash-card-btn flash-card-btn-dont"
              onClick={handleDontKnow}
            >
              {t("card.dontKnow")}
            </button>
            <button
              type="button"
              className="flash-card-btn flash-card-btn-know"
              onClick={handleKnow}
            >
              {t("card.knowIt")}
            </button>
          </div>
          {canUndo && (
            <button type="button" className="flash-card-btn flash-card-btn-undo" onClick={onUndo}>
              {t("card.undo")}
            </button>
          )}
          <div className="flash-card-key-hints">
            <span>{t("card.keyDontKnow")}</span>
            <span>{t("card.keyKnowIt")}</span>
          </div>
        </div>
      </div>

      {/* Screen-reader announcement */}
      <div className="visually-hidden" aria-live="polite" role="status">
        {announcement}
      </div>
    </div>
  );
}
