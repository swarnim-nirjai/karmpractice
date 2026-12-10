import { applyMode, isStack } from "./mode.js";
import { fitBlocks } from "./fit.js";
import { revealOnView } from "./reveal.js";
import { createScroller } from "./scroll.js";
import { buildLine } from "./line/build.js";
import { drawTo, lengthAt } from "./line/pen.js";
import { clamp, smooth } from "./line/geometry.js";

const INTRO_DELAY = 500; // ms before the pen starts drawing the logo
const INTRO_TIME = 4100; // ms the opening drawing takes
const HINT_DELAY = 4300; // ms before "Follow the line" appears, if the reader hasn't moved
const DRAW_SPEED = 9500; // px of line per second: the pen's steady drawing pace
const CATCH_UP = 2.4; // the pen also closes this share of the remaining gap each second, so it catches up within a second or so
const DRAWN_ABOVE = 0.5; // downwards, everything above this share of the screen is always drawn, however fast the reader scrolls
const REWIND_SPEED = 20000; // px of line per second when the reader goes back

/**
 * Brings the page to life: lays it out to fit the screen, draws the one continuous line and
 * keeps its pen just ahead of the reader (forwards and backwards), and reports which page is
 * in view and which way the site reads. Returns a function that undoes all of it.
 */
export function createEngine(track, { privacy, onActive = () => {}, onNight = () => {}, onMode = () => {} }) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chapters = [...track.querySelectorAll(".chapter")];
  const blocks = [...track.querySelectorAll(".block")];
  const titles = [...track.querySelectorAll("[data-drift]")];
  const nib = track.querySelector(".thread .nib"), halo = track.querySelector(".thread .halo");
  const hint = track.querySelector(".hint");

  let stack = applyMode();
  const scroller = createScroller(track, { isStack: () => stack, reduced, privacy });
  const stopReveals = revealOnView(track);
  const introStart = performance.now() + INTRO_DELAY;
  let line = null, drawn = 0, active = -1, night = null;
  let frame = 0, resizeTimer = 0, hintTimer = 0, alive = true, lastTick = 0;
  let lastWidth = window.innerWidth, lastStack = stack, sizes = "";

  const sizesNow = () => blocks.map((b) => `${b.offsetWidth}x${b.offsetHeight}`).join();

  function layout() {
    stack = applyMode();
    onMode(stack);
    for (const title of titles) title.style.transform = "";
    fitBlocks(blocks, stack);
    line = buildLine(track, stack);
    sizes = sizesNow();
  }

  // Should a block change size after the line was drawn round it (a picture that arrives late, a
  // browser that settles its layout late, a form that grows), the line is rebuilt round the new layout.
  const watcher = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
    if (line && sizesNow() !== sizes) relayout();
  }) : null;

  /** Where the pen should be: a little ahead of the reader; on arrival, sweeping across the logo. */
  function lead(now) {
    const v = scroller.view(), p = scroller.pos(), m = scroller.max();
    const nearEnd = smooth((p - (m - v * 0.6)) / (v * 0.6)) * (stack ? 0.4 : 0.5);
    let ahead = v * ((stack ? 0.92 : 0.62) + nearEnd);
    if (!reduced && now !== undefined && now < introStart + INTRO_TIME && p < 10) {
      const from = line.keys[0] - p;
      ahead = from + (ahead - from) * smooth((now - introStart) / INTRO_TIME);
    }
    return p + ahead;
  }

  /**
   * Which page is in view, and whether the page sequence sits over the night page.
   * The position is clamped: a phone's bounce at either end reads beyond the page.
   */
  function report() {
    const v = scroller.view(), m = scroller.max(), p = clamp(scroller.pos(), 0, m), last = chapters.length - 1;
    const starts = chapters.map((ch) => clamp((stack ? ch.offsetTop : ch.offsetLeft) - v * 0.4, 0, m));
    const page = p >= m - 2 ? last : clamp(starts.filter((s) => p >= s - 1).length - 1, 0, last);
    if (page !== active) {
      active = page;
      onActive(page);
    }
    const middle = p + window.innerWidth / 2;
    const under = stack ? null : chapters.filter((ch) => middle >= ch.offsetLeft).pop();
    const isNight = !!under?.classList.contains("chapter--night");
    if (isNight !== night) {
      night = isNight;
      onNight(isNight);
    }
  }

  /** Page titles drift gently against the scroll. */
  function drift() {
    for (const title of titles) {
      const r = title.parentElement.getBoundingClientRect(), off = r.left + r.width / 2 - window.innerWidth / 2;
      if (Math.abs(off) < window.innerWidth * 1.5) title.style.transform = `translate3d(${(-off * 0.06).toFixed(1)}px,0,0)`;
    }
  }

  function tick(now) {
    const goal = reduced ? lengthAt(line, lead()) : now < introStart && scroller.pos() < 10 ? 0 : lengthAt(line, lead(now));
    const gap = goal - drawn, dt = lastTick ? Math.min(0.05, (now - lastTick) / 1000) : 1 / 60;
    lastTick = now;
    if (reduced || Math.abs(gap) < 0.5) drawn = goal;
    else {
      const rate = gap > 0 ? Math.max(DRAW_SPEED, gap * CATCH_UP) : Math.max(REWIND_SPEED, -gap * 2 * CATCH_UP);
      drawn += Math.sign(gap) * Math.min(Math.abs(gap), rate * dt);
      // Never behind what the reader is already reading (once the opening drawing is done).
      const opening = now < introStart + INTRO_TIME && scroller.pos() < 10;
      if (stack && gap > 0 && !opening) drawn = Math.max(drawn, Math.min(goal, lengthAt(line, scroller.pos() + scroller.view() * DRAWN_ABOVE)));
    }
    drawTo(line, drawn, nib, halo);
    report();
    if (!reduced && !stack) drift();
    frame = requestAnimationFrame(tick);
  }

  function onResize() {
    // On phones, the address bar showing or hiding changes only the height: nothing to redo.
    if (isStack() && lastStack && window.innerWidth === lastWidth) return;
    relayout();
  }

  /** Lays the page out again once things have settled, keeping the reader on their page. */
  function relayout() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const switched = isStack() !== lastStack, page = chapters[Math.max(0, active)];
      layout();
      lastStack = stack;
      lastWidth = window.innerWidth;
      if (switched) scroller.goTo(page.id, true);
      else scroller.sync();
      drawn = lengthAt(line, lead());
      drawTo(line, drawn, nib, halo);
    }, 160);
  }

  function onScroll() {
    if (scroller.pos() > 40) hint?.classList.remove("on");
  }

  whenReady(track).then(() => {
    if (!alive) return;
    layout();
    const id = window.location.hash.slice(1);
    if (id) scroller.goTo(id, true);
    if (scroller.pos() > 10) drawn = lengthAt(line, lead());
    frame = requestAnimationFrame(tick);
    if (watcher) for (const block of blocks) watcher.observe(block);
    if (!stack && hint) {
      hintTimer = setTimeout(() => {
        if (scroller.pos() < 40) hint.classList.add("on");
      }, reduced ? 0 : HINT_DELAY);
    }
  });

  window.addEventListener("resize", onResize);
  track.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    clearTimeout(resizeTimer);
    clearTimeout(hintTimer);
    watcher?.disconnect();
    window.removeEventListener("resize", onResize);
    track.removeEventListener("scroll", onScroll);
    window.removeEventListener("scroll", onScroll);
    scroller.destroy();
    stopReveals();
  };
}

/** The layout depends on the fonts and the portrait, so wait for both before measuring. */
function whenReady(track) {
  const img = track.querySelector(".portrait img");
  const portrait = !img || img.complete ? null : new Promise((done) => {
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });
  return Promise.all([document.fonts.ready, portrait]);
}
