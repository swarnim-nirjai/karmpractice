/**
 * Encodes rendered frames into the two films the site plays (WebM/VP9 and MP4/H.264) inside
 * headless Chrome: the frames are drawn onto a canvas at the film's frame rate and recorded with
 * MediaRecorder, so no encoder needs installing. The frames come in as file:// URLs.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Records `frames` (file URLs) at `fps` into `out` (a .webm or .mp4 path); returns the byte size. */
export async function encode(chrome, frames, { fps = 24, w, h, bitrate = 2_500_000, out, loopPad = 0 }) {
  const mime = out.endsWith(".mp4") ? 'video/mp4;codecs="avc1.640028"' : 'video/webm;codecs="vp9"';
  // The page itself lives beside the frames as a file, so their file:// URLs may load into it.
  const page = join(dirname(fileURLToPath(frames[0])), "_encode.html");
  writeFileSync(page, `<!doctype html><body style="margin:0;background:#000"><canvas id="c" width="${w}" height="${h}"></canvas></body>`);
  await chrome.open(pathToFileURL(page).href);
  const b64 = await chrome.eval(`(async () => {
    const urls = ${JSON.stringify(frames)}, fps = ${fps}, pad = ${loopPad};
    const c = document.getElementById("c"), x = c.getContext("2d", { alpha: false });
    // Decode every frame first, so recording never waits on a file.
    const imgs = [];
    for (const u of urls) { const im = new Image(); im.src = u; await im.decode(); imgs.push(im); }
    const stream = c.captureStream(0), track = stream.getVideoTracks()[0];
    const rec = new MediaRecorder(stream, { mimeType: ${JSON.stringify(mime)}, videoBitsPerSecond: ${bitrate} });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise((r) => { rec.onstop = r; });
    x.drawImage(imgs[0], 0, 0, c.width, c.height);
    rec.start(250);
    const total = imgs.length + pad, t0 = performance.now();
    for (let i = 0; i < total; i++) {
      const at = t0 + (i * 1000) / fps;
      await new Promise((r) => setTimeout(r, Math.max(0, at - performance.now())));
      x.drawImage(imgs[i % imgs.length], 0, 0, c.width, c.height);
      track.requestFrame();
    }
    await new Promise((r) => setTimeout(r, 1000 / fps));
    rec.stop();
    await done;
    const blob = new Blob(chunks, { type: rec.mimeType });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return btoa(s);
  })()`);
  const bytes = Buffer.from(b64, "base64");
  writeFileSync(out, bytes);
  return bytes.length;
}
