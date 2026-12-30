// Flashpile — About route (M2)
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { Link } from "../router.tsx";
import { DECK_INDEX } from "../data/decks.ts";
import { useI18n } from "../i18n/I18nProvider.tsx";
import { localizedManual } from "../i18n/helpers.ts";

export function About() {
  const { t, locale } = useI18n();
  const manual = DECK_INDEX.manual;
  const esI18n = manual.i18n?.es;
  const esManual = localizedManual(DECK_INDEX, "es");

  // Primary manual depends on locale: EN → English, ES → Spanish
  const isEs = locale === "es";
  const primaryManual = isEs ? esManual : manual;
  const secondaryTitle = isEs ? manual.title : (esI18n?.title ?? "Spanish edition");
  const secondaryUrl = isEs ? manual.url : (esI18n?.url ?? "#");

  const primaryLink = `<a href="${primaryManual.url}" target="_blank" rel="noopener noreferrer">${primaryManual.title} (${primaryManual.editionLabel})</a>`;
  const secondaryLink = `<a href="${secondaryUrl}" target="_blank" rel="noopener noreferrer">${secondaryTitle}</a>`;

  return (
    <main className="screen-main">
      <div className="topline">
        <Link to="/">
          <span className="topline-back">{t("nav.backDecks")}</span>
        </Link>
        <span>{t("about.about")}</span>
      </div>

      <h1 className="page-title">{t("about.title")}</h1>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>{t("about.sources")}</h4>
        <p
          style={{ margin: 0 }}
          dangerouslySetInnerHTML={{
            __html: t("about.sourcesText", {
              primaryLink,
              secondaryLink,
              publisher: manual.publisher,
            }),
          }}
        />
        <p
          style={{
            margin: 0,
            marginTop: "var(--space-3)",
            color: "var(--color-text-muted)",
            fontSize: "var(--text-sm)",
          }}
        >
          {t("about.paginationNote")}
        </p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>{t("about.disclaimer")}</h4>
        <p style={{ margin: 0 }}>{t("about.disclaimerText")}</p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>{t("about.licence")}</h4>
        <p style={{ margin: 0 }}>{t("about.licenceText")}</p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>{t("about.signArt")}</h4>
        <p style={{ margin: 0 }}>{t("about.signArtText")}</p>
      </section>

      <section style={{ marginBottom: "var(--space-5)" }}>
        <h4>{t("about.privacy")}</h4>
        <p style={{ margin: 0 }}>{t("about.privacyText")}</p>
      </section>

      <div style={{ marginTop: "var(--space-5)" }}>
        <Link to="/">{t("about.backToDecks")}</Link>
      </div>
    </main>
  );
}
