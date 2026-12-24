/**
 * The textures the pages use: a paper grain tile, the washes behind the line-work (mint,
 * rose, buttercream and blue, as the site's tokens name them) and the hills divider.
 */
import { C, g, rect, cut, far, hills, mix } from "./kit.mjs";

/** A tile of paper grain: neutral grey with fine fibre, laid over colours at low opacity. */
export function paperGrain() {
  const W = 1024, H = 1024;
  return { W, H, noLight: true, parts: [{ id: "grain", body: `<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1 0"/></filter>` + rect(0, 0, W, H, "#808080", { filter: "url(#fibre)" }) }] };
}

/** A soft wash in one of the site's pastel tones: a little lighter at the upper left, and the grain over it. */
export function washOf(colour) {
  return () => {
    const W = 1600, H = 1000;
    const id = `wash-${colour.slice(1)}`;
    return { W, H, noLight: true, parts: [{ id: "wash", body: `<radialGradient id="${id}" cx="22%" cy="18%" r="90%"><stop offset="0" stop-color="${mix(colour, "#ffffff", 0.3)}"/><stop offset=".6" stop-color="${colour}"/><stop offset="1" stop-color="${mix(colour, C.shadow, 0.06)}"/></radialGradient>` + rect(0, 0, W, H, `url(#${id})`) + rect(0, 0, W, H, "#808080", { filter: "url(#grain)", opacity: 0.08, style: "mix-blend-mode:overlay" }) }] };
  };
}

/** Three ridges of card, the divider between sections on the Stories page; transparent above them. */
export function hillsDivider() {
  const W = 2400, H = 240;
  return { W, H, noLight: true, parts: [{ id: "hills", body: g([
    far(hills({ W, y: 120, amp: 22, fill: C.green[1], seed: 3, bottom: 400, n: 10 })),
    cut(hills({ W, y: 170, amp: 20, fill: C.green[2], seed: 8, bottom: 400, n: 9 })),
    cut(hills({ W, y: 215, amp: 14, fill: C.green[3], seed: 12, bottom: 400, n: 9 })),
  ]) }] };
}
