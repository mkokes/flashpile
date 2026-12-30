// Flashpile — progress bar ("N of M known", text label)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

interface ProgressBarProps {
  known: number;
  total: number;
  label?: string;
}

export function ProgressBar({ known, total, label }: ProgressBarProps) {
  const pct = total === 0 ? 0 : Math.round((known / total) * 100);

  return (
    <div className="progress-bar">
      <div className="progress-bar-label">
        <span>{label ?? `${known} of ${total} known`}</span>
        {label && <span>{`${known} of ${total} known`}</span>}
      </div>
      <div
        className="progress-bar-track"
        role="progressbar"
        aria-label={`${known} of ${total} cards known`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={known}
      >
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
