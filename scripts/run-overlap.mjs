// Flashpile — overlap gate wrapper for `npm run check`.
// Runs scripts/check-overlap.mjs and maps its exit codes:
//   0 -> pass (no overlaps)
//   1 -> overlap(s) found -> FAIL the check
//   2 -> manual text missing (.manual/manual-en.md is git-ignored; CI and fresh
//        clones won't have it) -> treat as a skip with a notice (exit 0).
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const overlapScript = resolve(__dirname, "check-overlap.mjs");

const res = spawnSync(process.execPath, [overlapScript], { stdio: "inherit" });

if (res.error) {
  console.error(`check:overlap — failed to run check-overlap.mjs: ${res.error.message}`);
  process.exit(1);
}

const code = res.status ?? 1;
if (code === 2) {
  console.log(
    "check:overlap — manual text not present (`.manual/manual-en.md` is git-ignored); " +
      "skipping the overlap gate. Pass --manual <file> or set MANUAL_TEXT to run it.",
  );
  process.exit(0);
}

process.exit(code);
