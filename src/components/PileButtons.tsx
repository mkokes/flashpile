// Flashpile — pile buttons (Know it / Don't know)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

interface PileButtonsProps {
  onKnow: () => void;
  onDontKnow: () => void;
  flipped: boolean;
}

export function PileButtons({ onKnow, onDontKnow, flipped }: PileButtonsProps) {
  if (!flipped) return null;

  return (
    <div className="pile-buttons">
      <button type="button" className="pile-btn pile-btn-dont" onClick={onDontKnow}>
        Don&rsquo;t know
      </button>
      <button type="button" className="pile-btn pile-btn-know" onClick={onKnow}>
        Know it
      </button>
    </div>
  );
}
