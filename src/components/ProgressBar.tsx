// Flashpile — progress bar ("N of M known", text label)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { useI18n } from "../i18n/I18nProvider.tsx";

interface ProgressBarProps {
  known: number;
  total: number;
  label?: string;
}

export function ProgressBar({ known, total, label }: ProgressBarProps) {
  const { t } = useI18n();
  const pct = total === 0 ? 0 : Math.round((known / total) * 100);

  return (
    <div className="progress-bar">
      <div className="progress-bar-label">
        <span>{label ?? t("deck.knownCount", { known: String(known), total: String(total) })}</span>
        {label && (
          <span>{t("deck.knownCount", { known: String(known), total: String(total) })}</span>
        )}
      </div>
      <div
        className="progress-bar-track"
        role="progressbar"
        aria-label={t("a11y.cardsKnown", { known: String(known), total: String(total) })}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={known}
      >
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
