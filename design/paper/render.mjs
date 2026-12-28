/**
 * Renders the painted scenes to the WebP files the site uses (public/media): desktop and -mobile
 * versions, the hero also at 1200px, transparent cut-out layers for parallax, thumbnails cropped
 * from their scenes. Headless Chrome draws each SVG and encodes the WebP itself.
 *
 *   node design/paper/render.mjs                render everything
 *   node design/paper/render.mjs hero door      render the outputs whose names contain these words
 *   node design/paper/render.mjs --preview hero write PNG previews (at most 1400px wide) to design/paper/preview
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cpus } from "node:os";
import { launch } from "./chrome.mjs";
import { defs, light, brush, f } from "./kit.mjs";
import { OUTPUTS } from "./outputs.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const OUT = join(here, "..", "..", "public", "media");
export const PREVIEW = join(here, "preview");
/** WebP quality to start from: below about 90 the encoder smooths the brush's relief away. */
export const QUALITY = 94;
/** How much of the frame's brush shows over a person, as the grey of the mask (see compose). */
const HELD = "#4d4d4d";

/** The SVG for a view of a scene: all its parts, or only some (a cut-out layer). */
export function compose(scene, { box, w, h, only, transparent = false, grade = false }) {
  const [x, y, bw, bh] = box;
  const parts = scene.parts.filter((p) => !only || only.includes(p.id));
  const u = Math.min(scene.W, scene.H) / 100;
  const body = parts.map((p) => `<g id="${p.id}"${p.transform ? ` transform="${p.transform}"` : ""}${p.filter ? ` filter="${p.filter}"` : ""}>${p.body}</g>`).join("\n");
  // The whole frame is painted in one pass (soft, wavering edges; deeper colour), textures excepted.
  const painted = scene.noOil ? body : `<g filter="url(#oil)">\n${body}\n</g>`;
  // Then the brush field goes over it: on a cut-out layer only where the layer has paint.
  // Over people it is held back to three tenths (a stroke wider than a face only smears it; figures.mjs
  // gives each figure dabs of its own size instead). The mask that does it is the picture drawn again
  // without its filters, everything white and the figures grey, so whatever stands in front of a person
  // still takes the full stroke.
  const figures = !scene.noBrush && body.includes('class="fig"');
  const figMask = !figures ? "" : `<style>.mk *{fill:#fff!important;filter:none!important}.mk [stroke]{stroke:#fff!important}.mk [fill="none"]{fill:none!important}.mk [stroke="none"]{stroke:none!important}.mk .dabs{display:none!important}.mk .fig *{fill:${HELD}!important}.mk .fig [stroke]{stroke:${HELD}!important}.mk .fig [fill="none"]{fill:none!important}.mk .fig [stroke="none"]{stroke:none!important}</style><mask id="figMask" maskUnits="userSpaceOnUse" x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}"><rect x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" fill="#fff"/><g class="mk">${body}</g></mask>`;
  const field = scene.noBrush ? "" : `<g style="mix-blend-mode:overlay" opacity="${(scene.brush?.opacity ?? 0.6).toFixed(2)}"${transparent ? ' mask="url(#brushMask)"' : ""}><g${figures ? ' mask="url(#figMask)"' : ""}><g filter="url(#relief)">${brush(x - 4 * u, y - 4 * u, bw + 8 * u, bh + 8 * u, u, scene.brush)}</g></g></g>`;
  const mask = scene.noBrush || !transparent ? "" : `<mask id="brushMask" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="${f(x)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}"><g filter="url(#solid)">${body}</g></mask>`;
  // The varnish is only baked into previews; the page lays it on in CSS (Scene.css).
  const finish = grade && !transparent && !scene.noLight ? light(x, y, bw, bh, scene.light) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${bw} ${bh}" preserveAspectRatio="xMidYMid slice">
${defs(u, scene.W, scene.H)}
${mask}
${figMask}
${painted}
${field}
${finish}
</svg>`;
}

/** Draws an SVG in the page at w×h and returns the picture. */
export async function draw(chrome, svg, w, h, { format = "webp", quality = QUALITY, transparent = false } = {}) {
  await chrome.size(w, h);
  await chrome.html(`<!doctype html><html><body style="margin:0;overflow:hidden;background:${transparent ? "transparent" : "#fff"}">${svg.replace("<svg ", '<svg style="display:block" ')}</body></html>`);
  await chrome.eval("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
  if (transparent) await chrome.send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const bytes = await chrome.shot({ format, quality });
  if (transparent) await chrome.send("Emulation.setDefaultBackgroundColorOverride");
  return bytes;
}

/** Renders the outputs in `list`, several Chromes at once; `each` receives (output, bytes, info). */
export async function renderAll(list, each, { workers = Math.max(1, Math.min(4, Math.floor(cpus().length / 2))), preview = false } = {}) {
  const chromes = await Promise.all(Array.from({ length: Math.min(workers, list.length) }, () => launch()));
  let next = 0;
  try {
    await Promise.all(chromes.map(async (chrome) => {
      for (let i = next++; i < list.length; i = next++) {
        const o = list[i], scene = o.scene();
        if (preview) {
          const scale = Math.min(1, 1400 / o.w), w = Math.round(o.w * scale), h = Math.round(o.h * scale);
          const bytes = await draw(chrome, compose(scene, { ...o, grade: true }).replace(`width="${o.w}" height="${o.h}"`, `width="${w}" height="${h}"`), w, h, { format: "png", transparent: o.transparent });
          each(o, bytes, { w, h });
          continue;
        }
        // Encode at full quality; if the file is over its budget, step the quality down until it fits.
        let q = QUALITY, bytes = await draw(chrome, compose(scene, o), o.w, o.h, { quality: q, transparent: o.transparent });
        while (o.budget && bytes.length > o.budget && q > 50) bytes = await draw(chrome, compose(scene, o), o.w, o.h, { quality: (q -= 4), transparent: o.transparent });
        each(o, bytes, { q });
        for (const extra of o.also || []) {
          const w = extra.w, h = Math.round((o.h * w) / o.w);
          const b = await draw(chrome, compose(scene, o).replace(`width="${o.w}" height="${o.h}"`, `width="${w}" height="${h}"`), w, h, { quality: QUALITY, transparent: o.transparent });
          each({ ...extra, scene: o.scene }, b, { q: QUALITY });
        }
      }
    }));
  } finally {
    for (const chrome of chromes) await chrome.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2), preview = argv.includes("--preview");
  const want = argv.filter((a) => !a.startsWith("--"));
  const list = OUTPUTS.filter((o) => !want.length || want.some((wd) => o.name.includes(wd)));
  mkdirSync(preview ? PREVIEW : OUT, { recursive: true });
  const rows = [], started = Date.now();
  await renderAll(list, (o, bytes, info) => {
    const file = join(preview ? PREVIEW : OUT, `${o.name}.${preview ? "png" : "webp"}`);
    writeFileSync(file, bytes);
    const row = [o.name, preview ? `${info.w}x${info.h}` : `${(bytes.length / 1024).toFixed(0)}KB q${info.q}`, o.budget && !preview && bytes.length > o.budget ? "OVER BUDGET" : ""];
    rows.push(row);
    console.log(row.join("  "));
  }, { preview });
  console.log(`${rows.length} files in ${((Date.now() - started) / 1000).toFixed(0)}s`);
}
