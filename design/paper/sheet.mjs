// Contact sheets of the previews, to look at several at once: node design/paper/sheet.mjs [words...]
import { readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "./chrome.mjs";
const here = dirname(fileURLToPath(import.meta.url)), dir = join(here, "preview");
const want = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith(".png") && !f.startsWith("sheet") && (!want.length || want.some((w) => f.includes(w))));
const c = await launch();
const per = 6, cols = 3;
for (let i = 0; i < files.length; i += per) {
  const group = files.slice(i, i + per);
  const html = `<!doctype html><body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;width:1600px;box-sizing:border-box">${group.map((f) => `<figure style="margin:0;display:flex;flex-direction:column;align-items:center"><img src="${pathToFileURL(join(dir, f)).href}" style="max-width:100%;max-height:520px;object-fit:contain"><figcaption style="color:#ddd;font:12px sans-serif">${f}</figcaption></figure>`).join("")}</body>`;
  const page = join(dir, `sheet${i / per}.html`); writeFileSync(page, html);
  await c.size(1600, 1100); await c.open(pathToFileURL(page).href);
  await c.eval("new Promise(r=>setTimeout(r,300))");
  const h = await c.eval("document.body.scrollHeight"); await c.size(1600, Math.min(2200, h));
  writeFileSync(join(dir, `sheet${i / per}.png`), await c.shot({ format: "png" }));
  console.log(`sheet${i / per}.png`, group.join(" "));
}
await c.close();
