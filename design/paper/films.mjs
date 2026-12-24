/**
 * The two films, rendered frame by frame by headless Chrome and encoded by it too (see
 * encode.mjs), into public/media:
 *
 *   karm-home-hero.webm / .mp4   1920 x 1080, 10 s loop, muted
 *   karm-intro-book.webm / .mp4  1920 x 1080, 5 s, plays once; plus its first frame as a WebP
 *
 *   node design/paper/films.mjs          both films
 *   node design/paper/films.mjs intro    the films whose names contain these words
 */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir, cpus } from "node:os";
import { launch } from "./chrome.mjs";
import { compose, draw, OUT } from "./render.mjs";
import { encode } from "./encode.mjs";
import { hero } from "./outdoor.mjs";
import { introBook } from "./interiors.mjs";

const MB = 1024 * 1024, FPS = 24;
const FILMS = [
  { name: "karm-home-hero", scene: (t) => hero({ t }), w: 1920, h: 1080, box: [0, 0, 2400, 1350], seconds: 10, loop: true, bitrate: 2_300_000 },
  { name: "karm-intro-book", scene: (t) => introBook({ t }), w: 1920, h: 1080, box: [0, 0, 1920, 1080], seconds: 5, loop: false, bitrate: 3_000_000, first: "karm-intro-book-start" },
];

const want = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
for (const film of FILMS.filter((f) => !want.length || want.some((w) => f.name.includes(w)))) {
  const started = Date.now(), frames = film.seconds * FPS, dir = join(tmpdir(), `karm-${film.name}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  // Draw the frames, several Chromes at once. A loop's frame n is at t = n / frames, so the last leads back into the first; a film that plays once ends at t = 1.
  const workers = Math.max(1, Math.min(4, Math.floor(cpus().length / 2)));
  const chromes = await Promise.all(Array.from({ length: workers }, () => launch()));
  let next = 0;
  await Promise.all(chromes.map(async (chrome) => {
    for (let i = next++; i < frames; i = next++) {
      const t = film.loop ? i / frames : i / (frames - 1);
      const svg = compose(film.scene(t), { box: film.box, w: film.w, h: film.h });
      writeFileSync(join(dir, `f${String(i).padStart(4, "0")}.png`), await draw(chrome, svg, film.w, film.h, { format: "png" }));
    }
  }));
  for (const c of chromes.slice(1)) await c.close();
  console.log(`${film.name}: ${frames} frames in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  if (film.first) writeFileSync(join(OUT, `${film.first}.webp`), await draw(chromes[0], compose(film.scene(0), { box: film.box, w: film.w, h: film.h }), film.w, film.h, { quality: 82 }));
  const list = Array.from({ length: frames }, (_, i) => pathToFileURL(join(dir, `f${String(i).padStart(4, "0")}.png`)).href);
  for (const ext of ["webm", "mp4"]) {
    const out = join(OUT, `${film.name}.${ext}`);
    const size = await encode(chromes[0], list, { fps: FPS, w: film.w, h: film.h, bitrate: film.bitrate, out, loopPad: film.loop ? 0 : 0 });
    console.log(`  ${film.name}.${ext}  ${(size / MB).toFixed(2)} MB`);
  }
  await chromes[0].close();
  rmSync(dir, { recursive: true, force: true });
}
