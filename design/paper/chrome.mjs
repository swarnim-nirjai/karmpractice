/**
 * Headless Chrome driven over the DevTools protocol, with nothing but Node: it opens a page,
 * evaluates scripts in it and takes screenshots (PNG or WebP). Used to render the scenes.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";

export async function launch({ width = 1920, height = 1080 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), "karm-chrome-"));
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", "--mute-audio",
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, "about:blank",
  ], { stdio: "ignore" });
  const base = `http://127.0.0.1:${port}`;
  let targets;
  for (let i = 0; i < 100; i++) {
    try { targets = await (await fetch(`${base}/json/list`)).json(); if (targets.some((t) => t.type === "page")) break; } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!targets) throw new Error("Chrome did not start");
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waiting = new Map(), listeners = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) listeners.get(msg.method).forEach((fn) => fn(msg.params));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { waiting.set(++id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const on = (method, fn) => { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(fn); };
  await send("Page.enable");
  await send("Runtime.enable");
  on("Runtime.consoleAPICalled", (p) => { if (process.env.CHROME_LOG) console.log("[page]", p.args.map((a) => a.value ?? a.description).join(" ")); });
  on("Runtime.exceptionThrown", (p) => console.error("[page error]", p.exceptionDetails.exception?.description || p.exceptionDetails.text));

  const api = {
    send, on,
    async size(w, h, scale = 1) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: scale, mobile: false });
    },
    /** Loads a URL and waits for its load event. */
    async open(url) {
      const loaded = new Promise((r) => on("Page.loadEventFired", r));
      await send("Page.navigate", { url });
      await loaded;
    },
    /** Sets the page's HTML directly and waits for it to load. */
    async html(markup) {
      const loaded = new Promise((r) => on("Page.loadEventFired", r));
      const { frameTree } = await send("Page.getFrameTree");
      await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html: markup });
      await new Promise((r) => setTimeout(r, 30));
    },
    /** Evaluates an expression (a promise is awaited) and returns its value. */
    async eval(expression) {
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
      return result.value;
    },
    /** A screenshot of the viewport as a Buffer: PNG, or WebP at the given quality. */
    async shot({ format = "png", quality = 82, clip } = {}) {
      const { data } = await send("Page.captureScreenshot", { format, quality: format === "png" ? undefined : quality, clip: clip && { ...clip, scale: 1 }, captureBeyondViewport: false });
      return Buffer.from(data, "base64");
    },
    async close() {
      try { await Promise.race([send("Browser.close"), new Promise((r) => setTimeout(r, 1500))]); } catch {}
      ws.close();
      proc.kill();
      await new Promise((r) => setTimeout(r, 300));
      try { rmSync(profile, { recursive: true, force: true }); } catch {}
    },
  };
  return api;
}
