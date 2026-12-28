/**
 * The textures the pages use: a paper grain tile, the washes behind the line-work (mint,
 * rose, buttercream and blue, as the site's tokens name them) and the hills divider.
 */
import { C, g, rect, cut, far, laid, hills, mix, wash, tree } from "./kit.mjs";

/** A tile of paper grain: neutral grey with fine fibre, laid over colours at low opacity. */
export function paperGrain() {
  const W = 1024, H = 1024;
  return { W, H, noLight: true, noOil: true, noBrush: true, parts: [{ id: "grain", body: `<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1 0"/></filter>` + rect(0, 0, W, H, "#808080", { filter: "url(#fibre)" }) }] };
}

/** A soft wash in one of the site's pastel tones: a little lighter at the upper left, the linen and a faint grain over it. Copy sits on these, so no strokes. */
export function washOf(colour) {
  return () => {
    const W = 1600, H = 1000;
    const id = `wash-${colour.slice(1)}`;
    return { W, H, noLight: true, noOil: true, noBrush: true, parts: [{ id: "wash", body: `<radialGradient id="${id}" cx="22%" cy="18%" r="90%"><stop offset="0" stop-color="${mix(colour, "#ffffff", 0.3)}"/><stop offset=".6" stop-color="${colour}"/><stop offset="1" stop-color="${mix(colour, C.shadow, 0.06)}"/></radialGradient>` + rect(0, 0, W, H, `url(#${id})`) + rect(0, 0, W, H, "#808080", { filter: "url(#grain)", opacity: 0.03, style: "mix-blend-mode:overlay" }) + rect(0, 0, W, H, "#808080", { filter: "url(#linen)", opacity: 0.12, style: "mix-blend-mode:overlay" }) }] };
  };
}

/** The weave of the canvas, a tile the page lays over every painting (Scene.css); grey, blended in overlay. */
export function linenTile() {
  const W = 1024, H = 1024;
  return { W, H, noLight: true, noOil: true, noBrush: true, parts: [{ id: "linen", body: rect(0, 0, W, H, "#808080", { filter: "url(#linen)" }) }] };
}

/** Three ridges of hills under a band of dawn sky, the divider between sections on the Stories page; transparent above the sky. */
export function hillsDivider() {
  const W = 2400, H = 240;
  const sky = wash(-100, 90, W + 200, 60, C.cool[1], "#F6E7CF");
  const trees = [300, 760, 1180, 1700, 2100].map((x, i) => tree(x, 150 + (i % 2) * 6, 34 + (i % 3) * 6, C.green[4], C.wood[3], { wrap: far }));
  return { W, H, noLight: true, brush: { horizon: 120 }, parts: [{ id: "hills", body: g([
    `<linearGradient id="dvfade" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="150"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="dvmask"><rect x="-100" y="0" width="${W + 200}" height="150" fill="url(#dvfade)"/><rect x="-100" y="150" width="${W + 200}" height="${H}" fill="#fff"/></mask>`,
    g([sky], { mask: "url(#dvmask)" }),
    laid(hills({ W, y: 118, amp: 16, fill: mix(C.green[2], "#F7F3EA", 0.3), seed: 3, bottom: 400, n: 10 })),
    laid(hills({ W, y: 160, amp: 16, fill: C.green[3], seed: 8, bottom: 400, n: 9 })),
    ...trees,
    laid(hills({ W, y: 208, amp: 12, fill: C.green[5], seed: 12, bottom: 400, n: 9 })),
  ]) }] };
}
