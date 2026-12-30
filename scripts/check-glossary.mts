// Flashpile — glossary checker: scan overlays for banned Spanish variants
// Copyright (C) 2026 Marty Kokes
// SPDX-License-Identifier: GPL-3.0-or-later

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { DeckOverlay } from "../src/data/types.ts";
import { es } from "../src/i18n/es.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const decksDir = resolve(repoRoot, "src", "data", "decks");
const overlaysDir = resolve(decksDir, "overlays");

// ── Banned variants from docs/i18n/glossary.md ──

const BANNED: { pattern: RegExp; label: string }[] = [
  {
    pattern: /\blicencia de manejar\b/i,
    label: "licencia de manejar → use 'licencia de conducir'",
  },
  {
    pattern: /\bpermiso de aprendizaje\b/i,
    label: "permiso de aprendizaje → use 'permiso de instrucción'",
  },
  { pattern: /\bclase D\b/, label: "clase D → use 'Clase D' (capitalized)" },
  { pattern: /\bDUI\b/, label: "DUI → use 'DWI'" },
  { pattern: /\bembriaguez\b/i, label: "embriaguez → use 'conducir bajo influencia (DWI)'" },
  { pattern: /\bderecho de v[ií]a\b/i, label: "derecho de vía → use 'derecho de paso'" },
  { pattern: /\bpreferencia de paso\b/i, label: "preferencia de paso → use 'derecho de paso'" },
  { pattern: /\bdar el paso\b/i, label: "dar el paso → use 'ceder el paso'" },
  { pattern: /\bseñal de pare\b/i, label: "señal de pare → use 'letrero de ALTO'" },
  { pattern: /\bautobús de la escuela\b/i, label: "autobús de la escuela → use 'autobús escolar'" },
  {
    pattern: /\bcinturón de asiento\b/i,
    label: "cinturón de asiento → use 'cinturón de seguridad'",
  },
  { pattern: /\bpaso de cebra\b/i, label: "paso de cebra → use 'cruce peatonal'" },
  { pattern: /\blímite máximo\b/i, label: "límite máximo → use 'límite de velocidad'" },
  { pattern: /\bvía\b(?!s de (?:tren|ferrocarril))/, label: "vía (for lane) → use 'carril'" },
  { pattern: /\bcrucero\b/i, label: "crucero → use 'intersección'" },
  { pattern: /\bhombro\b/i, label: "hombro → use 'acotamiento'" },
  { pattern: /\bautov[ií]a\b/i, label: "autovía → use 'autopista'" },
  { pattern: /\bhacer merge\b/i, label: "hacer merge → use 'incorporarse'" },
  { pattern: /\brotonda\b/i, label: "rotonda → use 'glorieta'" },
  { pattern: /\bgiro en U\b/i, label: "giro en U → use 'vuelta en U'" },
  { pattern: /\bseñal de giro\b/i, label: "señal de giro → use 'direccional'" },
  { pattern: /\bintermitente\b/i, label: "intermitente → use 'direccional' (for turn signal)" },
  { pattern: /\bluces altas\b/i, label: "luces altas → use 'faros' (for headlights)" },
  { pattern: /\btailgatear\b/i, label: "tailgatear → use 'seguir demasiado cerca'" },
  { pattern: /\bmanejo temerario\b/i, label: "manejo temerario → use 'conducción imprudente'" },
  { pattern: /\bpatinar\b/i, label: "patinar → use 'derrape' (for skid)" },
  { pattern: /\baquaplaning\b/i, label: "aquaplaning → use 'hidroplaneo'" },
  { pattern: /\btren de ferrocarril\b/i, label: "tren de ferrocarril → use 'vías del tren'" },
  { pattern: /\bmatr[ií]cula\b/i, label: "matrícula → use 'registro del vehículo'" },
  { pattern: /\bplacas\b/i, label: "placas → use 'registro del vehículo'" },
  { pattern: /\bCierto\b/, label: "Cierto → use 'Verdadero'" },
  { pattern: /\bPrueba de práctica\b/, label: "Prueba de práctica → use 'Examen de práctica'" },
  { pattern: /\bTest\b/, label: "Test → use 'Examen de práctica'" },
  { pattern: /\bSabido\b/i, label: "Sabido → use 'Lo sé'" },
  { pattern: /\btú\b/, label: "tú → use 'usted'" },
  { pattern: /\bvos\b/, label: "vos → use 'usted'" },
];

if (!existsSync(overlaysDir)) {
  console.log("No overlays directory. Nothing to check.");
  process.exit(0);
}

const overlayFiles = readdirSync(overlaysDir).filter((f) => f.endsWith(".json"));

if (overlayFiles.length === 0) {
  console.log("No overlay files. Nothing to check.");
  process.exit(0);
}

let exitCode = 0;

for (const filename of overlayFiles) {
  const ovPath = resolve(overlaysDir, filename);
  const ov: DeckOverlay = JSON.parse(readFileSync(ovPath, "utf-8"));

  if (ov.locale !== "es") continue;

  for (const [cardId, card] of Object.entries(ov.cards)) {
    // Collect all translatable strings for this card
    const strings: string[] = [card.question, card.answer, card.explanation];
    if (card.quiz?.type === "mc") strings.push(...card.quiz.options);
    if (card.quiz?.type === "tf") strings.push(card.quiz.statement);
    if (card.sign) strings.push(card.sign.name, card.sign.alt);

    for (const s of strings) {
      for (const { pattern, label } of BANNED) {
        // Reset lastIndex for global regexes
        pattern.lastIndex = 0;
        const match = pattern.exec(s);
        if (match) {
          const ctx = s.slice(Math.max(0, match.index - 20), match.index + match[0].length + 20);
          console.error(`${filename} [${cardId}]: ${label} — context: "...${ctx}..."`);
          exitCode = 1;
        }
      }
    }
  }
}

// a3: scan the UI chrome catalog (src/i18n/es.ts) too, not just card overlays.
for (const [key, value] of Object.entries(es)) {
  for (const { pattern, label } of BANNED) {
    pattern.lastIndex = 0;
    const match = pattern.exec(value);
    if (match) {
      const ctx = value.slice(Math.max(0, match.index - 20), match.index + match[0].length + 20);
      console.error(`src/i18n/es.ts [${key}]: ${label} — context: "...${ctx}..."`);
      exitCode = 1;
    }
  }
}

if (exitCode === 0) {
  console.log("Glossary check passed — no banned variants found.");
}

process.exit(exitCode);
