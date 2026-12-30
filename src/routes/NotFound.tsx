// Flashpile — NotFound (M1)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";
import { useI18n } from "../i18n/I18nProvider.tsx";

export function NotFound() {
  const { t } = useI18n();

  return (
    <main style={{ padding: "var(--space-5)" }}>
      <h1>{t("notFound.title")}</h1>
      <p>{t("notFound.body")}</p>
      <p>
        <Link to="/">{t("nav.goHome")}</Link>
      </p>
    </main>
  );
}
