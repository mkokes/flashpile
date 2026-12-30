#!/usr/bin/env node
// Flashpile — content overlap check (PLAN §10): finds cards whose text shares a
// verbatim N-word run with the official manual text.
//
// Usage:
//   node scripts/check-overlap.mjs [--manual <path>] [--min 6] [--json]
// Manual text: --manual path, else $MANUAL_TEXT, else .manual/manual-en.md (git-ignored).
// Prints one line per offending card (longest run first) and exits 1 if any card
// reaches the threshold. Exit 2 when the manual text is missing.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const MIN = Number(opt("min", "6"));
const JSON_OUT = args.includes("--json");
const manualPath = resolve(opt("manual", process.env.MANUAL_TEXT || ".manual/manual-en.md"));

if (!existsSync(manualPath)) {
  console.error(`check-overlap: manual text not found at ${manualPath}`);
  console.error("Pass --manual <file> or set MANUAL_TEXT (the manual is git-ignored).");
  process.exit(2);
}

const tokens = (s) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9']+/g, " ")
    .split(" ")
    .filter(Boolean);

const manualTokens = tokens(readFileSync(manualPath, "utf8"));
const manualGrams = new Set();
for (let i = 0; i + MIN <= manualTokens.length; i++) {
  manualGrams.add(manualTokens.slice(i, i + MIN).join(" "));
}

const deck = JSON.parse(readFileSync("src/data/decks/mn-class-d.json", "utf8"));
const cards = deck.cards.map((c) => {
  const parts = [c.question, c.answer, c.explanation];
  if (c.quiz) {
    if (c.quiz.type === "mc") parts.push(c.quiz.options.join(" "));
    if (c.quiz.type === "tf") parts.push(c.quiz.statement);
  }
  return { id: c.id, topic: c.topic, text: parts.join(" ") };
});

const findings = [];
for (const card of cards) {
  const t = tokens(card.text);
  let best = 0;
  let bestPhrase = "";
  let i = 0;
  while (i + MIN <= t.length) {
    if (manualGrams.has(t.slice(i, i + MIN).join(" "))) {
      let j = i + MIN;
      while (j < t.length && manualGrams.has(t.slice(j - MIN + 1, j + 1).join(" "))) j++;
      const run = j - i;
      if (run > best) {
        best = run;
        bestPhrase = t.slice(i, j).join(" ");
      }
      i = j;
    } else i++;
  }
  if (best >= MIN)
    findings.push({ id: card.id, topic: card.topic, words: best, phrase: bestPhrase });
}

findings.sort((a, b) => b.words - a.words || a.id.localeCompare(b.id));
const byTopic = {};
for (const f of findings) byTopic[f.topic] = (byTopic[f.topic] ?? 0) + 1;

if (JSON_OUT) {
  console.log(JSON.stringify({ min: MIN, count: findings.length, byTopic, findings }, null, 1));
} else {
  for (const f of findings) {
    console.log(`${f.id}\t${f.words}w\t${f.phrase.slice(0, 90)}`);
  }
  console.log(`\n${findings.length} card(s) with a >=${MIN}-word verbatim run. By topic:`, byTopic);
}
process.exit(findings.length ? 1 : 0);
