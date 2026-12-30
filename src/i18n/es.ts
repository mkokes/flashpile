// Flashpile — Spanish (es-US) message catalog
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import type { MessageKey, PluralKey } from "./en.ts";

export const es: Record<MessageKey, string> = {
  // ── App / ErrorBoundary ──
  "app.error.title": "Algo sali\u00f3 mal",
  "app.error.retry": "Intentar de nuevo",

  // ── Navigation ──
  "nav.backDecks": "\u2039 Mazos",
  "nav.back": "\u2039 Volver",
  "nav.exit": "\u2039 Salir",
  "nav.goHome": "Ir al inicio",
  "nav.backToDecks": "Volver a los mazos",

  // ── DeckPicker ──
  "picker.tagline": "Estudia una cosa.",
  "picker.sub": "Tu mazo est\u00e1 listo cuando t\u00fa lo est\u00e9s.",
  "picker.meta": "{cards} tarjetas \u00b7 {topics} temas",
  "picker.whatsInside": "Qu\u00e9 incluye",
  "picker.blurb":
    "L\u00edmites de velocidad, autobuses escolares, derecho de paso, se\u00f1ales de tr\u00e1nsito y conducci\u00f3n bajo influencia, con citas de p\u00e1gina del manual.",
  "picker.startStudying": "Comenzar a estudiar",
  "picker.moreSoon": "M\u00e1s temas pronto",
  "picker.refresh": "Actualizar",

  // ── DeckHome ──
  "deck.notFound": "Mazo no encontrado",
  "deck.knownCount": "{known} de {total} aprendidas",
  "deck.continueSession": "Continuar sesi\u00f3n",
  "deck.studyFlashcards": "Estudiar tarjetas",
  "deck.stillLearning": "A\u00fan aprendiendo",
  "deck.dontKnowPileEmpty": "Nada en tu pila de No lo s\u00e9",
  "deck.practiceTest": "Examen de pr\u00e1ctica",
  "deck.questions40": "40 preguntas",
  "deck.lastQuizResults": "\u00daltimos resultados",
  "deck.noQuizYet":
    "Sin resultados todav\u00eda. Haz un examen de pr\u00e1ctica para ver tus resultados aqu\u00ed.",
  "deck.aboutFlashpile": "Acerca de Flashpile",
  "deck.resurfaceRetired": "Reactivar retiradas",
  "deck.resetProgress": "Restablecer progreso",
  "deck.resetConfirm":
    "\u00bfRestablecer todo el progreso de este mazo? Perder\u00e1s tus tarjetas aprendidas y el estado de la sesi\u00f3n.",
  "deck.cancel": "Cancelar",
  "deck.reset": "Restablecer",
  "deck.passLabel": "APROBADO",

  // ── Study ──
  "study.exit": "\u2039 Salir",
  "study.stillLearning": "A\u00fan aprendiendo",
  "study.study": "Estudiar",
  "study.sessionComplete": "Sesi\u00f3n completa",
  "study.dontKnowCleared": "Pila de No lo s\u00e9 vaciada",
  "study.nothingToReview": "Nada que repasar",
  "study.cardsReviewed": "{n} tarjeta{s} repasada{s}",
  "study.knowIt": "Lo s\u00e9",
  "study.dontKnow": "No lo s\u00e9",
  "study.stillLearningWithCount": "A\u00fan aprendiendo ({count} tarjeta{plural})",
  "study.studyAgain": "Estudiar de nuevo",
  "study.backToDeck": "Volver al mazo",
  "study.progressSaveError": "No se pudo guardar el progreso en este navegador.",

  // ── Quiz ──
  "quiz.practiceTest": "Examen de pr\u00e1ctica",
  "quiz.back": "\u2039 Volver",
  "quiz.formatShort":
    "Formato de pr\u00e1ctica: {questions} preguntas, {passPercent}% para aprobar ({passThreshold} correctas).",
  "quiz.formatShortfall":
    "Este mazo tiene {poolSize} elementos. Formato de pr\u00e1ctica: {questions} preguntas \u00b7 tomadas {drawn} \u00b7 {passPercent}% para aprobar ({passThreshold} correctas).",
  "quiz.timedLabel": "Con tiempo \u2014 {minutes}:00 en cuenta regresiva",
  "quiz.untimedLabel": "Sin tiempo \u2014 el reloj avanza",
  "quiz.timerNote":
    "El temporizador es solo para realismo de pr\u00e1ctica. Las estaciones de examen no cronometran la prueba de conocimientos.",
  "quiz.passMarkNote":
    "El {passPercent}% de aprobaci\u00f3n proviene del manual (p\u00e1g.\u00a010) y las normas administrativas estatales. Las 40 preguntas siguen una auditor\u00eda estatal de 2021 de las estaciones de examen; no es una publicaci\u00f3n del DVS.",
  "quiz.startTest": "Comenzar examen",
  "quiz.questionCounter": "Pregunta {current} de {total}",
  "quiz.trueFalse": "Verdadero / Falso",
  "quiz.practiceTimer": "Temporizador",
  "quiz.elapsed": "Transcurrido",
  "quiz.true": "Verdadero",
  "quiz.false": "Falso",
  "quiz.submit": "Responder",
  "quiz.feedback": "Resultado",
  "quiz.correct": "Correcto",
  "quiz.incorrect": "Incorrecto",
  "quiz.seeResults": "Ver resultados",
  "quiz.next": "Siguiente",
  "quiz.results": "Resultados",
  "quiz.passLine": "{percent}% \u00b7 {result}",
  "quiz.pass": "APROBADO",
  "quiz.didNotPass": "no aprobado",
  "quiz.passMarkLine":
    "Nota de aprobaci\u00f3n {percent}% ({threshold} correctas \u00b7 formato de pr\u00e1ctica)",
  "quiz.scoreAria": "{percent} por ciento, nota de aprobaci\u00f3n {passMark} por ciento",
  "quiz.time": "Tiempo: {time}",
  "quiz.byTopic": "Por tema",
  "quiz.missed": "Falladas \u00b7 {count} pregunta{plural}",
  "quiz.explanation": "Explicaci\u00f3n",
  "quiz.studyMissed": "Estudiar {count} tarjeta{plural} fallada{plural}",
  "quiz.retake": "Repetir",
  "quiz.backToDeck": "Volver al mazo",

  // ── About ──
  "about.title": "Acerca de Flashpile",
  "about.about": "Acerca de",
  "about.sources": "Fuentes",
  "about.sourcesTextBefore": "Todas las tarjetas est\u00e1n escritas a partir del ",
  "about.sourcesTextBetween": ", publicado por {publisher}. Tambi\u00e9n est\u00e1 disponible el ",
  "about.sourcesTextAfter":
    ". Cada tarjeta incluye una cita de p\u00e1gina para que puedas verificar cualquier dato. No se copia texto del manual ni de ning\u00fan banco de preguntas de terceros \u2014 cada tarjeta es original.",
  "about.disclaimer": "Aviso sobre el formato de pr\u00e1ctica",
  "about.disclaimerText":
    "El modo examen usa un formato de pr\u00e1ctica de 40 preguntas con una nota de aprobaci\u00f3n del 80%. El umbral del 80% proviene del manual (p\u00e1g.\u00a010) y las normas administrativas estatales. Las 40 preguntas siguen una auditor\u00eda estatal de 2021 de las estaciones de examen; no es una publicaci\u00f3n del DVS. El examen real en una estaci\u00f3n del DPS no tiene l\u00edmite de tiempo. El temporizador es solo para realismo de pr\u00e1ctica.",
  "about.licence": "Licencia de las tarjetas",
  "about.licenceText":
    "Todo el contenido de las tarjetas, el c\u00f3digo de la aplicaci\u00f3n y los datos del mazo est\u00e1n bajo GPL-3.0-or-later. Puedes leer, compartir y modificar todo.",
  "about.signArt": "Ilustraciones de se\u00f1ales",
  "about.signArtText":
    "Las ilustraciones de las se\u00f1ales de tr\u00e1nsito provienen de los dise\u00f1os de dominio p\u00fablico del MUTCD federal (MUTCD 11.\u00aa ed. \u00a71D.06). El escudo interestatal, el pictograma de 511 Informaci\u00f3n de Viaje y el gr\u00e1fico de National Scenic Byway est\u00e1n expresamente excluidos seg\u00fan el MUTCD; no se usan dise\u00f1os espec\u00edficos del MnDOT.",
  "about.privacy": "Privacidad",
  "about.privacyText":
    "Sin cuentas. Sin rastreo. Tu progreso de estudio vive en este navegador y nunca se env\u00eda a ninguna parte. Si borras los datos de tu navegador o cambias de dispositivo, perder\u00e1s tu progreso.",
  "about.paginationNote":
    "Los n\u00fameros de p\u00e1gina corresponden a la edici\u00f3n en ingl\u00e9s de junio de 2026; la paginaci\u00f3n del manual en espa\u00f1ol puede variar.",
  "about.backToDecks": "Volver a los mazos",

  // ── NotFound ──
  "notFound.title": "P\u00e1gina no encontrada",
  "notFound.body": "La p\u00e1gina que buscas no existe.",

  // ── Card ──
  "card.ariaAnswer": "Respuesta: {answer}",
  "card.seeCard": "ver la tarjeta",
  "card.counter": "{n} de {m}",
  "card.spaceToFlip": "Espacio o toque para voltear",
  "card.keySpace": "Espacio",
  "card.orTapToFlip": "o toque para voltear",
  "card.dontKnow": "No lo s\u00e9",
  "card.knowIt": "Lo s\u00e9",
  "card.undo": "Deshacer",
  "card.keyDontKnow": "\u2190 No lo s\u00e9",
  "card.keyKnowIt": "Lo s\u00e9 \u2192",

  // ── Accessibility labels ──
  "a11y.switchToLight": "Cambiar a tema claro",
  "a11y.switchToDark": "Cambiar a tema oscuro",
  "a11y.language": "Idioma",
  "a11y.cardsKnown": "{known} de {total} tarjetas aprendidas",

  // ── Toast ──
  "toast.updateAvailable": "Nueva versi\u00f3n disponible \u2014 Actualizar",
  "toast.progressNotSaved": "No se pudo guardar el progreso en este navegador.",

  // ── Citation ──
  "citation.full": "{manual} ({edition}), p\u00e1g. {page} del manual en ingl\u00e9s",
  "citation.link": "Abrir el manual en espa\u00f1ol (PDF)",

  // ── Meta ──
  "meta.description":
    "Tarjetas de estudio y ex\u00e1menes de pr\u00e1ctica para ex\u00e1menes reales. Estudia el examen escrito de licencia de conducir Clase D de Minnesota.",

  // ── LocaleToggle ──
  "locale.en": "EN",
  "locale.es": "ES",

  // ── ThemeToggle ──
  "theme.light": "Claro",
  "theme.dark": "Oscuro",
} satisfies Record<MessageKey, string>;

export const esPlurals: Record<PluralKey, { one: string; other: string }> = {
  "cards.count": { one: "{n} tarjeta", other: "{n} tarjetas" },
  "cards.reviewed": { one: "{n} tarjeta repasada", other: "{n} tarjetas repasadas" },
  "questions.missed": { one: "{n} pregunta", other: "{n} preguntas" },
  "quiz.questions": { one: "{n} pregunta", other: "{n} preguntas" },
  "quiz.missedCards": { one: "{n} tarjeta fallada", other: "{n} tarjetas falladas" },
  "study.stillLearning": {
    one: "A\u00fan aprendiendo ({n} tarjeta)",
    other: "A\u00fan aprendiendo ({n} tarjetas)",
  },
  "topics.count": { one: "{n} tema", other: "{n} temas" },
} satisfies Record<PluralKey, { one: string; other: string }>;
