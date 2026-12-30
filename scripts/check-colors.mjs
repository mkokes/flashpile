// SPDX-License-Identifier: GPL-3.0-or-later
// Gate: no hard-coded colours in components/routes (PLAN §7).
// Every colour must come from a var(--…) token in src/styles/tokens.css.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const ROOTS = ["src/components", "src/routes"];
const EXTS = new Set([".ts", ".tsx", ".css", ".js", ".jsx", ".mjs"]);
const PATTERN = /#[0-9a-fA-F]{3,8}\b|rgba?\(/;

function walk(dir) {
  let stat;
  try {
    stat = statSync(dir);
  } catch {
    return [];
  }
  if (stat.isFile()) return EXTS.has(extname(dir)) ? [dir] : [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => walk(join(dir, entry.name)));
}

let files = 0;
let bad = 0;

for (const root of ROOTS) {
  for (const file of walk(root)) {
    files += 1;
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      if (PATTERN.test(line)) {
        bad += 1;
        console.error(`${file}:${index + 1}: hard-coded colour — use a token: ${line.trim()}`);
      }
    });
  }
}

if (bad > 0) {
  console.error(`\ncheck-colors: ${bad} hard-coded colour(s) in ${files} file(s).`);
  process.exit(1);
}

console.log(`check-colors: ok (${files} file(s) checked)`);
