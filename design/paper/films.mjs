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
import { compose, sure, fieldOnly, OUT } from "./render.mjs";
import { encode } from "./encode.mjs";
import { hero } from "./outdoor.mjs";
import { introBook } from "./interiors.mjs";

const MB = 1024 * 1024, FPS = 24;
const FILMS = [
  { name: "karm-home-hero", scene: (t) => hero({ t }), w: 1920, h: 1080, box: [0, 0, 2400, 1350], seconds: 10, loop: true, budget: 3.25 * MB },
  { name: "karm-intro-book", scene: (t) => introBook({ t }), w: 1920, h: 1080, box: [0, 0, 1920, 1080], seconds: 5, loop: false, budget: 2 * MB, first: "karm-intro-book-start" },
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
  // The brush field lies still over the moving picture, so it is drawn once and laid over every frame.
  const field = join(dir, "field.png"), size = { box: film.box, w: film.w, h: film.h };
  writeFileSync(field, await sure(chromes[0], fieldOnly(film.scene(0), size), film.w, film.h, { format: "png" }));
  const blank = join(dir, "blank.html"), fieldHref = pathToFileURL(field).href;
  writeFileSync(blank, "<!doctype html>");
  let next = 0;
  await Promise.all(chromes.map(async (chrome) => {
    await chrome.open(pathToFileURL(blank).href); // a file's page, so the field's file may load into it
    for (let i = next++; i < frames; i = next++) {
      const t = film.loop ? i / frames : i / (frames - 1);
      const svg = compose(film.scene(t), { ...size, fieldHref });
      writeFileSync(join(dir, `f${String(i).padStart(4, "0")}.png`), await sure(chrome, svg, film.w, film.h, { format: "png" }));
    }
  }));
  for (const c of chromes.slice(1)) await c.close();
  console.log(`${film.name}: ${frames} frames in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  if (film.first) writeFileSync(join(OUT, `${film.first}.webp`), await sure(chromes[0], compose(film.scene(0), size), film.w, film.h));
  const list = Array.from({ length: frames }, (_, i) => pathToFileURL(join(dir, `f${String(i).padStart(4, "0")}.png`)).href);
  for (const ext of ["webm", "mp4"]) {
    const out = join(OUT, `${film.name}.${ext}`);
    const bytes = await encode(chromes[0], list, { fps: FPS, w: film.w, h: film.h, budget: film.budget, out, loop: film.loop });
    console.log(`  ${film.name}.${ext}  ${(bytes / MB).toFixed(2)} MB${bytes > film.budget ? "  OVER BUDGET" : ""}`);
  }
  await chromes[0].close();
  rmSync(dir, { recursive: true, force: true });
}
