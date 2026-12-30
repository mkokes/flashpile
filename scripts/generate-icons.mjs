// Flashpile — PWA icon generator (one-shot script, not part of the build)
// Generates icons under public/icons/ from obsidian #101013 with a card-stack mark.
// Run: node scripts/generate-icons.mjs (requires sharp)

import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = resolve(__dirname, "..", "public", "icons");
mkdirSync(out, { recursive: true });

const OBSIDIAN = "#101013";
const PAPER = "#FAFAFC";
const SAGE = "#7EE3AC";

function cardStackMark(w, h) {
  const cx = w / 2;
  const cy = h / 2;
  const cardW = w * 0.35;
  const cardH = h * 0.38;
  return `
    <!-- top card -->
    <rect x="${cx - cardW / 2 + cardW * 0.12}" y="${cy - cardH / 2 - cardH * 0.08}" width="${cardW}" height="${cardH}" rx="${cardW * 0.18}" fill="none" stroke="${PAPER}" stroke-width="${Math.max(4, w * 0.012)}"/>
    <!-- middle card -->
    <rect x="${cx - cardW / 2 + cardW * 0.06}" y="${cy - cardH / 2 - cardH * 0.04}" width="${cardW}" height="${cardH}" rx="${cardW * 0.18}" fill="none" stroke="${PAPER}" stroke-width="${Math.max(4, w * 0.012)}"/>
    <!-- bottom card with sage accent -->
    <rect x="${cx - cardW / 2}" y="${cy - cardH / 2}" width="${cardW}" height="${cardH}" rx="${cardW * 0.18}" fill="none" stroke="${SAGE}" stroke-width="${Math.max(4, w * 0.012)}"/>
  `;
}

async function makeIcon(size, name, padding = 0) {
  const svgSize = size + padding * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}">
    <rect x="0" y="0" width="${svgSize}" height="${svgSize}" rx="${svgSize * 0.22}" fill="${OBSIDIAN}"/>
    ${padding > 0 ? `<g transform="translate(${padding},${padding})">${cardStackMark(size, size)}</g>` : cardStackMark(svgSize, svgSize)}
  </svg>`;

  await sharp(Buffer.from(svg)).png().toFile(resolve(out, name));
  console.log(`Created ${name} (${size}x${size})`);
}

async function main() {
  await makeIcon(192, "icon-192.png");
  await makeIcon(512, "icon-512.png");
  await makeIcon(512, "icon-maskable-512.png", 80); // safe zone for maskable
  await makeIcon(180, "apple-touch-icon.png");
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
