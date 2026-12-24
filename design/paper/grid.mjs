// The graph-paper grid behind every band, as irregular ink dots with a little wobble: node design/paper/grid.mjs → public/media/karm-grid-{ink,ivory,dark}.svg
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "..", "..", "public", "media");

// One tile is 132px: a 3×3 block of 44px cells, with the grid lines at 0, 44 and 88 (the line at 132 is the next tile's 0).
const TILE = 132, CELL = 44, STEP = 5.5, LINES = [0, CELL, 2 * CELL], SEED = 20261224;
const RADIUS = [0.55, 0.85], ACROSS = 0.4, ALONG = 0.3, MISSING = 0.12, CROSS_R = 1.0, CROSS_WOBBLE = 0.3;
// The three tiles share one geometry and differ only in colour and opacity: ink on the light bands, ivory on the midnight ones, muted ink on marigold.
// The ink levels are a step above the others so the grid still reads on a plain 1× monitor, where a sub-pixel dot loses most of its weight.
const TILES = {
  ink: { fill: "#14213D", levels: [0.22, 0.36, 0.52], cross: 0.58 },
  ivory: { fill: "#F7F3EA", levels: [0.1, 0.16, 0.24], cross: 0.28 },
  dark: { fill: "#14213D", levels: [0.1, 0.16, 0.24], cross: 0.28 },
};

// mulberry32: a small seeded generator, so the dots fall the same way every run.
function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED), between = (lo, hi) => lo + rand() * (hi - lo);

// Every dot: its centre, radius, and which opacity level it takes (0–2 for the run of a line, 3 for a crossing).
const dots = [];
const run = (vertical, line) => {
  for (let i = 0; i < TILE / STEP; i++) {
    const t = i * STEP;
    if (t % CELL === 0) continue; // a crossing: drawn once, heavier, below
    const missing = rand() < MISSING, r = between(...RADIUS), along = t + between(-ALONG, ALONG), across = line + between(-ACROSS, ACROSS), level = Math.floor(rand() * 3);
    if (missing) continue;
    dots.push(vertical ? { x: across, y: along, r, level } : { x: along, y: across, r, level });
  }
};
for (const line of LINES) run(false, line);
for (const line of LINES) run(true, line);
for (const y of LINES) for (const x of LINES) dots.push({ x: x + between(-CROSS_WOBBLE, CROSS_WOBBLE), y: y + between(-CROSS_WOBBLE, CROSS_WOBBLE), r: CROSS_R, level: 3 });

// A dot that overhangs the tile's 0 edge is drawn again at the 132 edge, so the tiles join without a clipped sliver.
const placed = [];
for (const d of dots) {
  const xs = d.x - d.r < 0 ? [d.x, d.x + TILE] : [d.x], ys = d.y - d.r < 0 ? [d.y, d.y + TILE] : [d.y];
  for (const x of xs) for (const y of ys) placed.push({ ...d, x, y });
}

const num = (n) => String(Math.round(n * 100) / 100).replace(/^0\./, ".");
for (const [name, { fill, levels, cross }] of Object.entries(TILES)) {
  const circles = placed.map((d) => `<circle cx="${num(d.x)}" cy="${num(d.y)}" r="${num(d.r)}" fill-opacity="${num(d.level === 3 ? cross : levels[d.level])}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}" viewBox="0 0 ${TILE} ${TILE}"><g fill="${fill}">${circles}</g></svg>\n`;
  const file = join(out, `karm-grid-${name}.svg`);
  writeFileSync(file, svg);
  console.log(`karm-grid-${name}.svg`, `${(svg.length / 1024).toFixed(1)} KB`, `${placed.length} dots (${dots.length} before the edge copies)`);
}
