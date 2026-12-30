// Flashpile — English (en) message catalog — source of truth
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

export const en = {
  // ── App / ErrorBoundary ──
  "app.error.title": "Something went wrong",
  "app.error.retry": "Try again",

  // ── Navigation ──
  "nav.backDecks": "\u2039 Decks",
  "nav.back": "\u2039 Back",
  "nav.exit": "\u2039 Exit",
  "nav.goHome": "Go home",
  "nav.backToDecks": "Back to decks",

  // ── DeckPicker ──
  "picker.tagline": "Study one thing.",
  "picker.sub": "Your deck is ready whenever you are.",
  "picker.meta": "{cards} cards \u00b7 {topics} topics",
  "picker.whatsInside": "What\u2019s inside",
  "picker.blurb":
    "Speed limits, school buses, right-of-way, road signs and impaired driving, with manual page citations.",
  "picker.startStudying": "Start studying",
  "picker.moreSoon": "More subjects soon",
  "picker.refresh": "Refresh to update",

  // ── DeckHome ──
  "deck.notFound": "Deck not found",
  "deck.knownCount": "{known} of {total} known",
  "deck.continueSession": "Continue session",
  "deck.studyFlashcards": "Study flashcards",
  "deck.stillLearning": "Still learning",
  "deck.dontKnowPileEmpty": "Nothing in your Don\u2019t know pile",
  "deck.practiceTest": "Practice test",
  "deck.questions40": "40 questions",
  "deck.lastQuizResults": "Last quiz results",
  "deck.noQuizYet": "No quiz results yet. Take a practice test to see your scores here.",
  "deck.aboutFlashpile": "About Flashpile",
  "deck.resurfaceRetired": "Resurface retired",
  "deck.resetProgress": "Reset progress",
  "deck.resetConfirm":
    "Reset all progress for this deck? Your known cards and session state will be lost.",
  "deck.cancel": "Cancel",
  "deck.reset": "Reset",
  "deck.passLabel": "PASS",

  // ── Study ──
  "study.exit": "\u2039 Exit",
  "study.stillLearning": "Still learning",
  "study.study": "Study",
  "study.sessionComplete": "Session complete",
  "study.dontKnowCleared": "Don\u2019t know pile cleared",
  "study.nothingToReview": "Nothing to review",
  "study.cardsReviewed": "{n} card{s} reviewed",
  "study.knowIt": "Know it",
  "study.dontKnow": "Don\u2019t know",
  "study.stillLearningWithCount": "Still learning ({count} card{plural})",
  "study.studyAgain": "Study again",
  "study.backToDeck": "Back to deck",
  "study.progressSaveError": "Progress can\u2019t be saved in this browser.",

  // ── Quiz ──
  "quiz.practiceTest": "Practice test",
  "quiz.back": "\u2039 Back",
  "quiz.formatShort":
    "Practice format: {questions} questions, {passPercent}% to pass ({passThreshold} correct).",
  "quiz.formatShortfall":
    "This deck has {poolSize} quiz items. Practice format: {questions} questions \u00b7 drawn {drawn} \u00b7 {passPercent}% to pass ({passThreshold} correct).",
  "quiz.timedLabel": "Timed \u2014 {minutes}:00 countdown",
  "quiz.untimedLabel": "Untimed \u2014 clock counts up",
  "quiz.timerNote": "The timer is practice realism. Exam stations do not time the knowledge test.",
  "quiz.passMarkNote":
    "The {passPercent}% pass mark comes from the manual (p.\u00a010) and state administrative rules. The 40-question length follows a 2021 state audit of driver examination stations; it is not a DVS publication.",
  "quiz.startTest": "Start test",
  "quiz.questionCounter": "Question {current} of {total}",
  "quiz.trueFalse": "True / False",
  "quiz.practiceTimer": "Practice timer",
  "quiz.elapsed": "Elapsed",
  "quiz.true": "True",
  "quiz.false": "False",
  "quiz.submit": "Submit",
  "quiz.feedback": "Feedback",
  "quiz.correct": "Correct",
  "quiz.incorrect": "Incorrect",
  "quiz.seeResults": "See results",
  "quiz.next": "Next",
  "quiz.results": "Results",
  "quiz.passLine": "{percent}% \u00b7 {result}",
  "quiz.pass": "PASS",
  "quiz.didNotPass": "did not pass",
  "quiz.passMarkLine": "Pass mark {percent}% ({threshold} correct \u00b7 practice format)",
  "quiz.scoreAria": "Score {percent} percent, pass mark {passMark} percent",
  "quiz.time": "Time: {time}",
  "quiz.byTopic": "By topic",
  "quiz.missed": "Missed \u00b7 {count} question{plural}",
  "quiz.explanation": "Explanation",
  "quiz.studyMissed": "Study {count} missed card{plural}",
  "quiz.retake": "Retake",
  "quiz.backToDeck": "Back to deck",

  // ── About ──
  "about.title": "About Flashpile",
  "about.about": "About",
  "about.sources": "Sources",
  "about.sourcesTextBefore": "All cards are written from the ",
  "about.sourcesTextBetween": ", published by {publisher}. A ",
  "about.sourcesTextAfter":
    " is also available. Every card carries a page citation so you can verify any fact. No text is copied from the manual or from any third-party question bank \u2014 every card is original.",
  "about.disclaimer": "Practice format disclaimer",
  "about.disclaimerText":
    "The quiz mode uses a practice format of 40 questions with a pass mark of 80%. The 80% threshold comes from the manual (p.\u00a010) and state administrative rules. The 40-question length follows a 2021 state audit of driver examination stations; it is not a DVS publication. The real test at a DPS exam station has no time limit. The timer is practice realism only.",
  "about.licence": "Card licence",
  "about.licenceText":
    "All card content, the app code, and the deck data are GPL-3.0-or-later. You can read, share, and modify everything.",
  "about.signArt": "Sign artwork",
  "about.signArtText":
    "Road-sign artwork is drawn from the federal MUTCD public-domain designs (MUTCD 11th ed. \u00a71D.06). The Interstate shield, 511 Travel Information pictograph, and National Scenic Byway graphic are expressly excluded per the MUTCD; no MnDOT-specific designs are used.",
  "about.privacy": "Privacy",
  "about.privacyText":
    "No accounts. No tracking. Your study progress lives in this browser and is never sent anywhere. If you clear your browser data or switch devices, your progress is lost.",
  "about.paginationNote":
    "Page numbers refer to the June 2026 English edition; pagination in the Spanish manual may differ.",
  "about.backToDecks": "Back to decks",

  // ── NotFound ──
  "notFound.title": "Page not found",
  "notFound.body": "The page you are looking for does not exist.",

  // ── Card ──
  "card.ariaAnswer": "Answer: {answer}",
  "card.seeCard": "see card",
  "card.counter": "{n} of {m}",
  "card.spaceToFlip": "Space or tap to flip",
  "card.keySpace": "Space",
  "card.orTapToFlip": "or tap to flip",
  "card.dontKnow": "Don\u2019t know",
  "card.knowIt": "Know it",
  "card.undo": "Undo",
  "card.keyDontKnow": "\u2190 Don\u2019t know",
  "card.keyKnowIt": "Know it \u2192",

  // ── Accessibility labels ──
  "a11y.switchToLight": "Switch to light theme",
  "a11y.switchToDark": "Switch to dark theme",
  "a11y.language": "Language",
  "a11y.cardsKnown": "{known} of {total} cards known",

  // ── Toast ──
  "toast.updateAvailable": "New version available \u2014 Refresh",
  "toast.progressNotSaved": "Progress can\u2019t be saved in this browser.",

  // ── Citation ──
  "citation.full": "{manual} ({edition}), p. {page}",
  "citation.link": "Open the manual (PDF)",

  // ── Meta ──
  "meta.description":
    "Flashcards and practice tests for real-world exams. Study the Minnesota Class D driver\u2019s license written test.",

  // ── LocaleToggle ──
  "locale.en": "EN",
  "locale.es": "ES",

  // ── ThemeToggle ──
  "theme.light": "Light",
  "theme.dark": "Dark",
} as const;

export type MessageKey = keyof typeof en;

/** English plural forms — only `one` / `other` are needed for en + es. */
export const enPlurals = {
  "cards.count": { one: "{n} card", other: "{n} cards" },
  "cards.reviewed": { one: "{n} card reviewed", other: "{n} cards reviewed" },
  "questions.missed": { one: "{n} question", other: "{n} questions" },
  "quiz.questions": { one: "{n} question", other: "{n} questions" },
  "quiz.missedCards": { one: "{n} missed card", other: "{n} missed cards" },
  "study.stillLearning": { one: "Still learning ({n} card)", other: "Still learning ({n} cards)" },
  "topics.count": { one: "{n} topic", other: "{n} topics" },
} as const;

export type PluralKey = keyof typeof enPlurals;
