/**
 * The painting kit behind every KARM scene: oils on canvas in the site's own colours, lit by one
 * warm key light from the upper left. The material is in the filters: objects (`cut`, `raised`,
 * `far`) keep a soft shadow and a modelled edge; what is paint on the picture plane (`laid`: roads,
 * fields, clouds) has neither; the `#oil` pass softens and enriches the whole frame, and `brush()`
 * lays a field of tapered strokes over it, lit in relief. The pieces (hills, roads, books, rooms,
 * furniture) are below; the people are in figures.mjs. Everything returns SVG markup; a scene is a
 * list of layers, back to front.
 */

/* The stocks: the site's ivory and card, then oat, sand and taupe; slate greys for distance; sage
   greys for growth; the site's accents (marigold light, burgundy obstacle, midnight night, sage change). */
export const C = {
  midnight: "#14213D", ivory: "#F7F3EA", card: "#FFFDF8", marigold: "#F2A541", burgundy: "#7A1F3D", sage: "#2F6B5A",
  stock: ["#FFFDF8", "#F7F3EA", "#EFE9DC", "#E5DDCC", "#D8CDB8", "#C7B9A0", "#B2A389", "#978a71"],
  cool: ["#EDEFF1", "#DCE1E6", "#C7CED6", "#AEB8C3", "#919EAD", "#74818F", "#5A6674"],
  green: ["#E1E6DE", "#CBD4C8", "#B0BDAE", "#93A392", "#778A78", "#5E7161", "#475A4B"],
  warm: ["#F5E9D6", "#EBD8BB", "#DEC49C", "#CFAE80", "#B89363", "#9B7A4E"],
  wood: ["#DCC3A0", "#C4A47E", "#A5865F", "#846A49", "#5F4A33"],
  night: ["#2A3A5C", "#1E2C4C", "#14213D", "#0D1730"],
  brass: ["#D4B47C", "#B3925B", "#8C6F40"],
  shadow: "#2A1E10",
};

/* A small seeded random, so a scene draws the same every time. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n) => +n.toFixed(1);
export const pts = (list) => list.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** Mixes two hex colours. */
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  return "#" + [lerp(r1, r2, t), lerp(g1, g2, t), lerp(b1, b2, t)].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
}

/** A smooth closed or open path through points (Catmull-Rom as cubic Béziers). */
export function smooth(points, closed = false, tension = 0.5) {
  const p = points, n = p.length;
  if (n < 2) return "";
  const at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), k = tension / 3;
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** Points along a smooth curve through `list`. */
export function sampleSpline(list, n) {
  const out = [], segs = list.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * segs, k = Math.min(segs - 1, Math.floor(t)), u = t - k;
    const p0 = list[Math.max(0, k - 1)], p1 = list[k], p2 = list[k + 1], p3 = list[Math.min(segs, k + 2)];
    const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
    out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

/* Markup helpers */
const attrs = (a = {}) => Object.entries(a).filter(([, v]) => v !== undefined && v !== null && v !== false)
  .map(([k, v]) => ` ${k}="${typeof v === "number" ? f(v) : v}"`).join("");
export const g = (children, a) => `<g${attrs(a)}>${[].concat(children).join("")}</g>`;
export const path = (d, fill, a = {}) => `<path d="${d}"${attrs({ fill, ...a })}/>`;
export const rect = (x, y, w, h, fill, a = {}) => `<rect${attrs({ x, y, width: w, height: h, fill, ...a })}/>`;
export const rrect = (x, y, w, h, r, fill, a = {}) => rect(x, y, w, h, fill, { rx: r, ry: r, ...a });
export const circle = (cx, cy, r, fill, a = {}) => `<circle${attrs({ cx, cy, r, fill, ...a })}/>`;
export const ellipse = (cx, cy, rx, ry, fill, a = {}) => `<ellipse${attrs({ cx, cy, rx, ry, fill, ...a })}/>`;
export const poly = (list, fill, a = {}) => `<polygon points="${pts(list)}"${attrs({ fill, ...a })}/>`;
export const line = (x1, y1, x2, y2, stroke, w, a = {}) => `<line${attrs({ x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", ...a })}/>`;
export const stroke = (d, colour, w, a = {}) => `<path d="${d}"${attrs({ fill: "none", stroke: colour, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a })}/>`;
export const rot = (deg, cx, cy) => `rotate(${f(deg)} ${f(cx)} ${f(cy)})`;
export const T = { rot, move: (x, y) => `translate(${f(x)} ${f(y)})`, scale: (s, cx = 0, cy = 0) => `translate(${f(cx)} ${f(cy)}) scale(${s}) translate(${f(-cx)} ${f(-cy)})` };

/* A painted piece: a soft shadow beneath it, its form turned to the light. */
export const cut = (children, a = {}) => g(children, { filter: "url(#cut)", ...a });
/** A piece standing well clear of what is behind it: a deeper, wider shadow. */
export const raised = (children, a = {}) => g(children, { filter: "url(#raised)", ...a });
/** A piece far away: barely a shadow, its colour cooled toward the sky, a touch softer. */
export const far = (children, a = {}) => g(children, { filter: "url(#far)", ...a });
/** A thin piece lying flat (a line of thread, a shadow-less mark). */
export const flat = (children, a = {}) => g(children, { filter: "url(#flat)", ...a });
/** Paint on the picture plane, not an object: a road, a field, a cloud. No shadow, no modelled edge. */
export const laid = (children, a = {}) => g(children, { filter: "url(#laid)", ...a });

let ids = 0;
export const uid = (p = "k") => `${p}${++ids}`;

/**
 * The brush: a field of strokes laid over the whole frame, each a short rounded mark in a grey a
 * little above or below mid-grey. Blended in overlay, the lighter marks lift the paint and the
 * darker ones sink it, and `#relief` lights their ridges. Above the horizon the strokes are long,
 * thin and nearly level, as a sky is laid in; below it they are shorter, thicker, and fan a
 * little with the perspective. Above `calmTop` (a headline zone) they are sparse and faint.
 * Covers the box (x0, y0, W, H); `render.mjs` lays it over the painting.
 */
export function brush(x0, y0, W, H, u, { horizon = y0 + 0.55 * H, calmTop = -Infinity, seed = 7, density = 1, dev = 1 } = {}) {
  const r = rng(seed * 7919 + Math.round(W + H));
  const gauss = () => (r() + r() + r() - 1.5) * 2;
  const marks = [], tails = uid("bt");
  // Each mark is a loaded head thinning to a dry tail: a rounded bar filled with a gradient from its grey to
  // neutral mid-grey. Twelve gradients serve every mark (the grey is quantised to them).
  const steps = 12, level = (v) => Math.round(((v - 70) / 120) * (steps - 1));
  const grads = Array.from({ length: steps }, (_, i) => { const v = Math.round(70 + (i * 120) / (steps - 1)); return `<linearGradient id="${tails}${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgb(${v},${v},${v})"/><stop offset=".55" stop-color="rgb(${v},${v},${v})"/><stop offset="1" stop-color="#808080"/></linearGradient>`; }).join("");
  const mark = (x, y, L, h, deg, d) => {
    const v = Math.max(70, Math.min(190, Math.round(128 + d * dev)));
    marks.push(`<rect x="${f(x - L / 2)}" y="${f(y - h / 2)}" width="${f(L)}" height="${f(h)}" rx="${f(h / 2)}" fill="url(#${tails}${level(v)})" transform="rotate(${f(deg + (r() < 0.5 ? 180 : 0))} ${f(x)} ${f(y)})"/>`);
  };
  const skyH = Math.max(0, Math.min(H, horizon - y0)), groundH = H - skyH;
  const n1 = Math.round((density * 1.7 * W * skyH) / (18 * u * u));
  for (let i = 0; i < n1; i++) {
    const x = x0 + r() * W, y = y0 + r() * skyH, calm = y < calmTop, long = r() < 0.12;
    if (calm && r() < 0.45) continue;
    mark(x, y, (long ? 18 + 14 * r() : 6 + 10 * r()) * u, (0.8 + 1.4 * r()) * u, (r() - 0.5) * 7, gauss() * (calm ? 10 : 22));
  }
  const n2 = Math.round((density * 1.7 * W * groundH) / (5.5 * u * u));
  for (let i = 0; i < n2; i++) {
    const x = x0 + r() * W, y = y0 + skyH + r() * groundH, depth = 0.6 + 0.7 * ((y - y0 - skyH) / Math.max(1, groundH));
    const fan = ((x - x0 - W / 2) / W) * 14 * Math.min(1, (y - y0 - skyH) / Math.max(1, 0.5 * groundH));
    mark(x, y, (2.5 + 6 * r()) * u * depth, (0.5 + 1.0 * r()) * u * depth, (r() - 0.5) * 22 + fan, gauss() * 26);
  }
  return grads + `<rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" fill="#808080"/>` + marks.join("");
}

/**
 * The filters, sized to the scene: `u` is one hundredth of its shorter side. Each piece carries
 * a soft shadow and has its form modelled by the key light (edges turned toward it lighter, edges
 * away darker). `#oil` is the painting pass over a whole frame: the vector edges soften and waver
 * as a loaded brush leaves them, and the colour deepens. `#relief` lights the brush field (see
 * `brush`). `#linen` is the weave of the canvas. The varnish (key light, vignette, linen) goes on
 * in the page's CSS, so a film and its still, or the layers of a parallax scene, all match.
 */
export function defs(u, W, H) {
  const shade = (sd, dx, dy, op, name) => `
    <feGaussianBlur in="SourceAlpha" stdDeviation="${f(sd)}" result="${name}b"/>
    <feOffset in="${name}b" dx="${f(dx)}" dy="${f(dy)}" result="${name}o"/>
    <feFlood flood-color="${C.shadow}" flood-opacity="${op}" result="${name}c"/>
    <feComposite in="${name}c" in2="${name}o" operator="in" result="${name}"/>`;
  const form = (k = 1) => `
    <feGaussianBlur in="SourceAlpha" stdDeviation="${f(0.3 * u * k)}" result="fb"/>
    <feDiffuseLighting in="fb" surfaceScale="${f(0.18 * u * k)}" diffuseConstant="1.1" lighting-color="#FFFFFF" result="fl"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>
    <feComposite in="fl" in2="SourceGraphic" operator="arithmetic" k1=".6" k2="0" k3=".4" k4="0" result="fm"/>
    <feComposite in="fm" in2="SourceAlpha" operator="in" result="piece"/>`;
  const merge = (list) => `<feMerge>${list.map((n) => `<feMergeNode in="${n}"/>`).join("")}</feMerge>`;
  const grey = (inp, out) => `<feColorMatrix in="${inp}" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="${out}"/>`;
  const gamma = (e) => ["R", "G", "B"].map((c) => `<feFunc${c} type="gamma" amplitude="1" exponent="${e}" offset="0"/>`).join("");
  return `<defs>
  <filter id="cut" x="-70%" y="-30%" width="240%" height="175%" color-interpolation-filters="sRGB">
    ${shade(1.1 * u, 0.45 * u, 1.0 * u, ".12", "ambient")}${shade(0.45 * u, 0.2 * u, 0.4 * u, ".2", "contact")}${form()}
    ${merge(["ambient", "contact", "piece"])}
  </filter>
  <filter id="raised" x="-80%" y="-35%" width="260%" height="190%" color-interpolation-filters="sRGB">
    ${shade(2.4 * u, 0.8 * u, 2.2 * u, ".16", "ambient")}${shade(0.6 * u, 0.3 * u, 0.7 * u, ".2", "contact")}${form(1.15)}
    ${merge(["ambient", "contact", "piece"])}
  </filter>
  <filter id="far" x="-60%" y="-25%" width="220%" height="165%" color-interpolation-filters="sRGB">
    ${shade(1.0 * u, 0.3 * u, 0.6 * u, ".05", "ambient")}${form(0.8)}
    <feFlood flood-color="#EDE6D6" flood-opacity=".35" result="tintc"/><feComposite in="tintc" in2="SourceAlpha" operator="in" result="tint"/>
    ${merge(["ambient", "piece", "tint"])}
    <feGaussianBlur stdDeviation="${f(0.04 * u)}"/>
  </filter>
  <filter id="flat" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">
    ${shade(0.25 * u, 0.1 * u, 0.2 * u, ".14", "contact")}${merge(["contact", "SourceGraphic"])}
  </filter>
  <filter id="oil" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="${f(0.04 * u)}" result="wet"/>
    <feTurbulence type="fractalNoise" baseFrequency="${(1 / (5 * u)).toFixed(6)} ${(1 / (3 * u)).toFixed(6)}" numOctaves="1" seed="5" result="wave"/>
    <feDisplacementMap in="wet" in2="wave" scale="${f(0.14 * u)}" xChannelSelector="R" yChannelSelector="G" result="painted"/>
    <feColorMatrix in="painted" type="saturate" values="1.18" result="rich"/>
    <feComponentTransfer in="rich">${gamma(1.18)}</feComponentTransfer>
  </filter>
  <filter id="laid" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(0.05 * u)}"/></filter>
  <filter id="solid" x="0" y="0" width="100%" height="100%"><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 1 1"/></feComponentTransfer></filter>
  <filter id="relief" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="${f(0.06 * u)}" result="soft"/>
    <feColorMatrix in="soft" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .3 .59 .11 0 0" result="hmap"/>
    <feDiffuseLighting in="hmap" surfaceScale="6" diffuseConstant="1" lighting-color="#FFFFFF" result="lit"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>
    <feSpecularLighting in="hmap" surfaceScale="6" specularConstant=".25" specularExponent="16" lighting-color="#FFFFFF" result="spec"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>
    <feComposite in="soft" in2="lit" operator="arithmetic" k1="0" k2=".7" k3=".4" k4="0" result="mix"/>
    <feComposite in="mix" in2="spec" operator="arithmetic" k1="0" k2="1" k3=".25" k4="0" result="mix2"/>
    <feComponentTransfer in="mix2"><feFuncR type="linear" slope=".75" intercept="-.01"/><feFuncG type="linear" slope=".75" intercept="-.01"/><feFuncB type="linear" slope=".75" intercept="-.01"/><feFuncA type="table" tableValues="1 1"/></feComponentTransfer>
  </filter>
  <filter id="linen" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${(1 / (60 * u)).toFixed(6)} ${(1 / (0.42 * u)).toFixed(6)}" numOctaves="2" seed="3" stitchTiles="stitch" result="a"/>
    <feTurbulence type="fractalNoise" baseFrequency="${(1 / (0.42 * u)).toFixed(6)} ${(1 / (60 * u)).toFixed(6)}" numOctaves="2" seed="4" stitchTiles="stitch" result="b"/>
    ${grey("a", "ag")}${grey("b", "bg")}
    <feComposite in="ag" in2="bg" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="ab"/>
    <feComponentTransfer in="ab"><feFuncR type="linear" slope="1.2" intercept=".2"/><feFuncG type="linear" slope="1.2" intercept=".2"/><feFuncB type="linear" slope="1.2" intercept=".2"/><feFuncA type="table" tableValues="1 1"/></feComponentTransfer>
  </filter>
  <filter id="blur1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f(0.12 * u)}"/></filter>
  <filter id="blur2" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${f(0.5 * u)}"/></filter>
  <filter id="blur3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(1.1 * u)}"/></filter>
  <filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f(3 * u)}"/></filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f(0.8 * u)}"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .6 -.12"/>
  </filter>
  <linearGradient id="key" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF4DE" stop-opacity=".14"/><stop offset=".45" stop-color="#FFF4DE" stop-opacity=".03"/><stop offset="1" stop-color="#1B1308" stop-opacity=".16"/></linearGradient>
  <radialGradient id="vignette" cx="50%" cy="50%" r="78%"><stop offset=".58" stop-color="#1B1308" stop-opacity="0"/><stop offset="1" stop-color="#1B1308" stop-opacity=".2"/></radialGradient>
</defs>`;
}

/**
 * The varnish over a finished painting, for previews only (the site lays the same finish on in
 * CSS, see Scene.css): the linen showing through, the warm key from the upper left, the corners
 * darker, and a faint grain. The numbers here and in the CSS must agree.
 */
export const light = (x, y, w, h, { grain = 0.02, vignette = 1, linen = 0.14 } = {}) =>
  (linen ? rect(x, y, w, h, "#808080", { filter: "url(#linen)", opacity: linen, style: "mix-blend-mode:overlay" }) : "") +
  rect(x, y, w, h, "url(#key)") + (vignette ? rect(x, y, w, h, "url(#vignette)", { opacity: vignette }) : "") +
  (grain ? rect(x, y, w, h, "#808080", { filter: "url(#grain)", opacity: grain, style: "mix-blend-mode:overlay" }) : "");

/** A soft vertical wash between two colours, as a filled rectangle. */
export function wash(x, y, w, h, top, bottom, a = {}) {
  const id = uid("w");
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` + rect(x, y, w, h, `url(#${id})`, a);
}

/** Haze over everything drawn so far: distance, in the sky's colour. */
export const haze = (x, y, w, h, colour, opacity) => rect(x, y, w, h, colour, { opacity });

/* ---------------------------------------------------------------- landscape */

/** A dawn sky: slate above, warming to the paper's own ivory at the horizon. */
export const sky = (W, H, horizon, top = C.cool[1], low = C.warm[0]) =>
  rect(-W, -3 * H, 3 * W, 3 * H + 2, top) + wash(-W, 0, 3 * W, horizon + 40, top, low) + rect(-W, horizon + 30, 3 * W, 2 * H, low);

/** The light on a rise of ground: warm along the crest at `top`, the colour itself below it, a shade deeper at the foot. */
function rising(fill, top, depth) {
  const id = uid("h");
  return [`url(#${id})`, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(top)}" x2="0" y2="${f(top + depth)}"><stop offset="0" stop-color="${mix(fill, "#FFF6E0", 0.16)}"/><stop offset=".4" stop-color="${fill}"/><stop offset="1" stop-color="${mix(fill, C.shadow, 0.14)}"/></linearGradient>`];
}

/** A ridge of hills across the width, filled down to `bottom`. */
export function hills({ W, y, amp, fill, seed = 1, bottom, n = 7, lift = 0 }) {
  const r = rng(seed), list = [];
  for (let i = 0; i <= n; i++) list.push([(-0.08 + (1.16 * i) / n) * W, y - lift * Math.sin((i / n) * Math.PI) + (r() - 0.5) * 2 * amp]);
  const top = smooth(list).slice(1), [paint, def] = rising(fill, y - amp - Math.max(0, lift), 90 + 7 * amp);
  return path(`M${f(-0.1 * W)},${f(bottom)} L${top.split("C")[0]} C${top.split("C").slice(1).join("C")} L${f(1.1 * W)},${f(bottom)} Z`, paint) + def;
}

/** One rounded hill (a mound) centred on x. */
export function mound(x, y, w, h, fill) {
  const [paint, def] = rising(fill, y - h * 0.78, h * 0.8);
  return path(`M${f(x - w / 2)},${f(y)} C${f(x - w * 0.32)},${f(y - h * 1.02)} ${f(x + w * 0.32)},${f(y - h * 1.02)} ${f(x + w / 2)},${f(y)} Z`, paint) + def;
}

/** A bank of morning cloud, long and low: overlapping soft masses, bright on top and lost into the sky below. */
export function cloud(x, y, s, fill = C.stock[0]) {
  const id = uid("c"), puffs = [[-1.55, -0.2, 1.0, 0.24], [-0.75, -0.42, 0.95, 0.42], [0.1, -0.52, 1.0, 0.52], [0.95, -0.36, 0.95, 0.36], [1.7, -0.18, 0.85, 0.2], [0, -0.14, 2.3, 0.2]];
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(y - 1.05 * s)}" x2="0" y2="${f(y + 0.1 * s)}"><stop offset="0" stop-color="${fill}"/><stop offset=".55" stop-color="${fill}" stop-opacity=".82"/><stop offset="1" stop-color="${fill}" stop-opacity="0"/></linearGradient>` +
    g(puffs.map(([dx, dy, rx, ry]) => ellipse(x + dx * s, y + dy * s, rx * s, ry * s, `url(#${id})`)), { filter: "url(#blur2)" });
}

/** The one marigold light: a low sun, pale at the heart and marigold at the rim, its edge lost in its own glow. */
export function sun(x, y, r, { halo = 1 } = {}) {
  const id = uid("sun");
  return g([
    `<radialGradient id="${id}" cx="47%" cy="46%" r="56%"><stop offset="0" stop-color="#FFF8E4"/><stop offset=".5" stop-color="#FEE7AC"/><stop offset=".85" stop-color="#FBCF82"/><stop offset="1" stop-color="#F9C46F"/></radialGradient>`,
    halo ? circle(x, y, r * 2.7, "#FFE1A3", { opacity: 0.5 * halo, filter: "url(#glow)" }) : "",
    halo ? circle(x, y, r * 1.5, "#FFE3A8", { opacity: 0.55 * halo, filter: "url(#soft)" }) : "",
    circle(x, y, r, `url(#${id})`, { filter: "url(#blur2)" }),
  ]);
}

/**
 * A winding road along a centre line, `w0` wide at its start and `w1` at its end. Each side is the
 * centre line moved out by half the width, less any point the road itself covers, which is where the
 * inside of a tight bend would otherwise grow a barb.
 */
export function road(centre, w0, w1, fill, { edge, upto = 1, dash = true, wrap = laid } = {}) {
  const n = 48 * (centre.length - 1);
  let p = sampleSpline(centre, n);
  if (upto < 1) {
    const m = upto * n, k = Math.floor(m), u = m - k, a = p[k], b = p[Math.min(n, k + 1)];
    p = [...p.slice(0, k + 1), [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]];
  }
  const last = p.length - 1, half = p.map((_, i) => (w0 + (w1 - w0) * (Math.min(i, upto * n) / n)) / 2);
  const side = (s) => p.map(([x, y], i) => {
    const [x0, y0] = p[Math.max(0, i - 1)], [x2, y2] = p[Math.min(last, i + 1)], len = Math.hypot(x2 - x0, y2 - y0) || 1;
    return [x - ((s * (y2 - y0)) / len) * half[i], y + ((s * (x2 - x0)) / len) * half[i]];
  }).filter(([x, y]) => p.every(([cx, cy], k) => Math.hypot(x - cx, y - cy) > half[k] - 0.6));
  const outline = [...side(1), ...side(-1).reverse()];
  const mark = edge ? stroke(smooth(p.filter((_, i) => i % 8 === 0 || i === last)), edge, Math.max(1, (w0 + w1) * 0.01), dash ? { "stroke-dasharray": `${f((w0 + w1) * 0.06)} ${f((w0 + w1) * 0.07)}`, opacity: 0.6 } : { opacity: 0.6 }) : "";
  return wrap(g([path(`M${outline.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} Z`, fill), mark]));
}

/**
 * A tree: a tapering trunk and a crown laid in with dabs of leaf over its masses, warm and light at
 * the upper left, deep in the lower right and underneath, with its shadow on the ground.
 */
export function tree(x, y, h, crown = C.green[3], trunk = C.wood[3], { wrap = cut } = {}) {
  const w = h * 0.08, cr = h * 0.3, r = rng(Math.round(x * 3 + y * 7 + h) + 5);
  const deep = mix(crown, C.shadow, 0.42), dk = mix(crown, C.shadow, 0.24), lt = mix(crown, "#FFF1CC", 0.2), hi = mix(crown, "#FFE9B0", 0.36);
  const masses = [[0.5, -0.5, 0.82, 0.62], [-0.48, -0.55, 0.78, 0.58], [0.12, -0.73, 0.88, 0.68], [-0.34, -0.78, 0.56, 0.44], [0.42, -0.64, 0.6, 0.46]];
  // A bigger crown takes more dabs, each smaller against it.
  const dabs = [], count = Math.round(Math.max(26, Math.min(220, h * 0.75))), leaf = 1.15 * Math.sqrt(64 / Math.max(40, count));
  for (let i = 0; i < count; i++) {
    const [mx, my, rx, ry] = masses[i % masses.length], a = r() * 2 * Math.PI, k = Math.sqrt(r()) * 1.06;
    const dx = (mx + Math.cos(a) * rx * k) * cr, dy = my * h + Math.sin(a) * ry * k * cr;
    // How far the dab faces the light, from the crown's middle toward the upper left.
    const lit = (-dx / cr - (dy + 0.64 * h) / (0.8 * cr)) * 0.5 + (r() - 0.5) * 0.5;
    const tone = lit > 0.62 ? hi : lit > 0.25 ? lt : lit > -0.2 ? crown : lit > -0.6 ? dk : deep, size = cr * leaf * (0.13 + 0.1 * r());
    dabs.push([lit, ellipse(x + dx, y + dy, size * 1.25, size * 0.8, mix(tone, r() < 0.5 ? C.shadow : "#FFF1CC", 0.1 * r()), { transform: rot((r() - 0.5) * 90, x + dx, y + dy) })]);
  }
  dabs.sort((a, b) => a[0] - b[0]);
  return g([
    ellipse(x + h * 0.1, y + h * 0.01, h * 0.27, h * 0.036, C.shadow, { opacity: 0.26, filter: "url(#blur1)" }),
    wrap(g([
      path(`M${f(x - w * 0.75)},${f(y)} Q${f(x - w * 0.25)},${f(y - h * 0.2)} ${f(x - w * 0.3)},${f(y - h * 0.62)} L${f(x + w * 0.3)},${f(y - h * 0.62)} Q${f(x + w * 0.25)},${f(y - h * 0.2)} ${f(x + w * 0.8)},${f(y)} Z`, trunk),
      path(`M${f(x + w * 0.1)},${f(y)} L${f(x + w * 0.1)},${f(y - h * 0.6)} L${f(x + w * 0.3)},${f(y - h * 0.62)} Q${f(x + w * 0.25)},${f(y - h * 0.2)} ${f(x + w * 0.8)},${f(y)} Z`, mix(trunk, C.shadow, 0.36)),
      ...masses.map(([mx, my, rx, ry], i) => ellipse(x + mx * cr, y + my * h, rx * cr, ry * cr, i === 0 ? deep : i === 2 || i === 3 ? crown : dk)),
      ...dabs.map(([, m]) => m),
    ])),
  ]);
}

/** A folded paper plane, pointing right (flip with dir = -1), its folds a shade apart. */
export function plane(x, y, s, dir = 1, tilt = -12, fill = C.stock[0]) {
  const body = poly([[0, 0], [-2.3 * s, -0.6 * s], [-1.6 * s, 0.05 * s]], fill);
  const wing = poly([[0, 0], [-2.3 * s, -0.6 * s], [-1.95 * s, 0.5 * s]], mix(fill, C.shadow, 0.14));
  const keel = poly([[0, 0], [-1.6 * s, 0.05 * s], [-1.8 * s, 0.55 * s]], mix(fill, C.shadow, 0.34));
  return cut(g([keel, wing, body], { transform: `translate(${f(x)} ${f(y)}) scale(${dir} 1) rotate(${f(tilt)})` }));
}

/** Low grass: a few cut blades in a tuft at the foot of a slope. */
export function tufts(list, colour) {
  return g(list.map(([x, y, s]) => cut(path(`M${f(x - s * 1.3)},${f(y)} Q${f(x - s * 1.1)},${f(y - s * 1.2)} ${f(x - s * 0.7)},${f(y - s * 1.5)} Q${f(x - s * 0.75)},${f(y - s * 0.6)} ${f(x - s * 0.35)},${f(y)} Q${f(x - s * 0.2)},${f(y - s * 1.4)} ${f(x + s * 0.1)},${f(y - s * 2.1)} Q${f(x + s * 0.05)},${f(y - s * 0.9)} ${f(x + s * 0.4)},${f(y)} Q${f(x + s * 0.7)},${f(y - s * 1.1)} ${f(x + s * 1.2)},${f(y - s * 1.35)} Q${f(x + s * 0.95)},${f(y - s * 0.5)} ${f(x + s * 1.3)},${f(y)} Z`, colour))));
}

/* ---------------------------------------------------------------- paper, books and buildings */

/** A sheet of paper lying at an angle, with faint ruled lines or a block of "text" as fine strips. */
export function sheet(x, y, w, h, angle = 0, { fill = C.stock[0], lines = 6, wrap = cut } = {}) {
  const bits = [rect(0, 0, w, h, fill)];
  const r = rng(Math.round(x + y));
  for (let i = 0; i < lines; i++) bits.push(rect(w * 0.1, h * (0.16 + (i * 0.7) / lines), w * (0.5 + r() * 0.3), h * 0.022, C.stock[3]));
  return wrap(g(bits, { transform: `translate(${f(x)} ${f(y)}) rotate(${f(angle)})` }));
}

/** A closed book lying flat: cover, the page block showing along its front edge. */
export function book(x, y, w, h, cover, band) {
  return cut(g([
    rrect(x, y, w, h, h * 0.12, cover),
    rect(x + w * 0.03, y + h * 0.3, w * 0.94, h * 0.42, C.stock[0]),
    ...[0.38, 0.5, 0.62].map((t) => line(x + w * 0.06, y + h * t, x + w * 0.94, y + h * t, C.stock[3], h * 0.035)),
    band ? rect(x + w * 0.82, y, w * 0.05, h, band) : "",
  ]));
}

/** An open book seen from a little above: two page fans on a cover. */
export function openBook(x, y, w, cover, page = C.stock[0]) {
  const h = w * 0.22;
  return cut(g([
    path(`M${f(x - w / 2)},${f(y)} Q${f(x - w / 4)},${f(y - h * 0.2)} ${f(x)},${f(y + h * 0.12)} Q${f(x + w / 4)},${f(y - h * 0.2)} ${f(x + w / 2)},${f(y)} L${f(x + w / 2)},${f(y + h * 0.45)} L${f(x - w / 2)},${f(y + h * 0.45)} Z`, cover),
    path(`M${f(x - w * 0.47)},${f(y - h * 0.05)} Q${f(x - w / 4)},${f(y - h * 0.55)} ${f(x)},${f(y)} Q${f(x + w / 4)},${f(y - h * 0.55)} ${f(x + w * 0.47)},${f(y - h * 0.05)} L${f(x + w * 0.47)},${f(y + h * 0.3)} Q${f(x + w / 4)},${f(y + h * 0.02)} ${f(x)},${f(y + h * 0.36)} Q${f(x - w / 4)},${f(y + h * 0.02)} ${f(x - w * 0.47)},${f(y + h * 0.3)} Z`, page),
    stroke(`M${f(x)},${f(y)} L${f(x)},${f(y + h * 0.36)}`, C.stock[4], w * 0.006),
    ...[0.1, 0.18, 0.26, 0.34].map((t) => stroke(`M${f(x - w * (0.44 - t * 0.2))},${f(y + h * (0.02 + t * 0.4))} Q${f(x - w / 4)},${f(y - h * (0.3 - t))} ${f(x - w * 0.06)},${f(y + h * (0.08 + t * 0.5))}`, C.stock[3], w * 0.004, { opacity: 0.8 })),
    ...[0.1, 0.18, 0.26, 0.34].map((t) => stroke(`M${f(x + w * (0.44 - t * 0.2))},${f(y + h * (0.02 + t * 0.4))} Q${f(x + w / 4)},${f(y - h * (0.3 - t))} ${f(x + w * 0.06)},${f(y + h * (0.08 + t * 0.5))}`, C.stock[3], w * 0.004, { opacity: 0.8 })),
  ]));
}

/** A shelf of standing books in muted cloth colours. */
export function bookRow(x, y, w, h, colours, seed = 3) {
  const r = rng(seed), bits = [];
  let cx = x;
  while (cx < x + w - h * 0.12) {
    const bw = h * (0.1 + r() * 0.08), bh = h * (0.7 + r() * 0.3), lean = r() < 0.1 ? 7 : 0;
    const col = colours[Math.floor(r() * colours.length)];
    bits.push(g([rect(cx, y - bh, bw, bh, col, { rx: bw * 0.1 }), rect(cx + bw * 0.2, y - bh * 0.84, bw * 0.6, bh * 0.04, C.stock[1], { opacity: 0.7 })], lean ? { transform: rot(lean, cx + bw, y) } : {}));
    cx += bw + h * 0.012;
  }
  return cut(g(bits));
}

/** An arched window: frame, mullions and sill; `glass` fills the opening unless "none". */
export function archWindow(x, y, w, h, frame, glass, { bars = true, sill = true } = {}) {
  const r = w / 2, d = (inset) => `M${f(x + inset)},${f(y + h)} L${f(x + inset)},${f(y + r)} A${f(r - inset)},${f(r - inset)} 0 0 1 ${f(x + w - inset)},${f(y + r)} L${f(x + w - inset)},${f(y + h)} Z`;
  const bits = [path(d(0) + d(w * 0.06), frame, { "fill-rule": "evenodd" })];
  if (glass !== "none") bits.unshift(path(d(w * 0.06), glass));
  if (bars) bits.push(rect(x + w * 0.49, y + w * 0.06, w * 0.02, h - w * 0.06, frame), rect(x + w * 0.06, y + h * 0.55, w * 0.88, w * 0.02, frame));
  if (sill) bits.push(rect(x - w * 0.05, y + h, w * 1.1, w * 0.06, frame));
  return cut(g(bits));
}

/** A tall sash window: frame, mullions and sill. */
export function sashWindow(x, y, w, h, frame, glass) {
  const bits = [];
  if (glass !== "none") bits.push(rect(x, y, w, h, glass));
  bits.push(path(`M${f(x - w * 0.06)},${f(y - w * 0.06)} h${f(w * 1.12)} v${f(h + w * 0.06)} h${f(-w * 1.12)} Z M${f(x)},${f(y)} h${f(w)} v${f(h)} h${f(-w)} Z`, frame, { "fill-rule": "evenodd" }));
  bits.push(rect(x + w * 0.49, y, w * 0.02, h, frame), rect(x, y + h * 0.5, w, w * 0.025, frame), rect(x, y + h * 0.25, w, w * 0.014, frame), rect(x, y + h * 0.75, w, w * 0.014, frame));
  bits.push(rect(x - w * 0.1, y + h, w * 1.2, w * 0.06, frame));
  return cut(g(bits));
}

/** A potted plant: a few cut leaves on stems in a plain pot. */
export function plant(x, y, s, pot, leafFill) {
  const leaves = [-40, -16, 8, 32].map((a, i) => path(`M0,0 C${f(s * 0.26)},${f(-s * 0.4)} ${f(s * 0.1)},${f(-s * 1.1)} 0,${f(-s * (1.05 + (i % 2) * 0.2))} C${f(-s * 0.1)},${f(-s * 1.1)} ${f(-s * 0.26)},${f(-s * 0.4)} 0,0Z`, i % 2 ? leafFill : mix(leafFill, C.shadow, 0.12), { transform: `translate(${f(x)} ${f(y - s * 0.55)}) rotate(${a})` }));
  return cut(g([...leaves, path(`M${f(x - s * 0.34)},${f(y - s * 0.6)} L${f(x + s * 0.34)},${f(y - s * 0.6)} L${f(x + s * 0.26)},${f(y)} L${f(x - s * 0.26)},${f(y)} Z`, pot), rect(x - s * 0.38, y - s * 0.66, s * 0.76, s * 0.1, mix(pot, "#ffffff", 0.15), { rx: s * 0.02 })]));
}

/** A round table seen from the front: top, apron and a pedestal. */
export function roundTable(x, y, w, top, leg) {
  const t = w * 0.05;
  return cut(g([
    path(`M${f(x - w * 0.05)},${f(y - w * 0.1)} L${f(x + w * 0.05)},${f(y - w * 0.1)} L${f(x + w * 0.035)},${f(y + w * 0.45)} L${f(x - w * 0.035)},${f(y + w * 0.45)} Z`, leg),
    ellipse(x, y + w * 0.47, w * 0.18, w * 0.03, leg),
    ellipse(x, y, w / 2, w * 0.08, top),
    rect(x - w / 2, y, w, t, mix(top, C.shadow, 0.12)),
    ellipse(x, y + t, w / 2, w * 0.08, mix(top, C.shadow, 0.12)),
    ellipse(x, y, w / 2, w * 0.08, top),
  ]));
}

/** A simple side chair in profile, facing right (dir 1) or left (dir -1); y is the floor. */
export function sideChair(x, y, h, wood, cushion, dir = 1) {
  const t = h * 0.05;
  return cut(g([
    path(`M${f(x)},${f(y)} L${f(x - h * 0.035)},${f(y - h)} L${f(x + t - h * 0.035)},${f(y - h)} L${f(x + t)},${f(y)} Z`, wood),
    rrect(x - h * 0.05, y - h * 0.98, h * 0.12, h * 0.3, h * 0.03, wood),
    rect(x + h * 0.4, y - h * 0.47, t, h * 0.47, wood),
    rrect(x - h * 0.02, y - h * 0.5, h * 0.5, h * 0.05, h * 0.015, wood),
    rrect(x, y - h * 0.56, h * 0.47, h * 0.07, h * 0.025, cushion),
    rect(x + t, y - h * 0.2, h * 0.4, h * 0.025, wood),
  ], { transform: `translate(${f(x)} 0) scale(${dir} 1) translate(${f(-x)} 0)` }));
}

/** A dining chair seen from the front: back, seat, legs. */
export function chair(x, y, h, wood, seat) {
  const w = h * 0.4, sy = y - h * 0.46;
  return cut(g([
    rrect(x - w / 2, y - h, w, h * 0.09, h * 0.02, wood),
    rrect(x - w / 2, y - h * 0.82, w, h * 0.06, h * 0.02, wood),
    rect(x - w / 2, y - h, h * 0.045, h * 0.56, wood),
    rect(x + w / 2 - h * 0.045, y - h, h * 0.045, h * 0.56, wood),
    path(`M${f(x - w / 2 - w * 0.06)},${f(sy)} L${f(x + w / 2 + w * 0.06)},${f(sy)} L${f(x + w / 2 + w * 0.02)},${f(sy + h * 0.07)} L${f(x - w / 2 - w * 0.02)},${f(sy + h * 0.07)} Z`, seat),
    rect(x - w / 2, sy + h * 0.07, h * 0.045, h * 0.39, wood),
    rect(x + w / 2 - h * 0.045, sy + h * 0.07, h * 0.045, h * 0.39, wood),
  ]));
}

/** An upholstered armchair, turned a little towards the centre (dir 1 right, -1 left). */
export function armchair(x, y, h, body, cushion, dir = 1) {
  const w = h * 0.9, side = h * 0.2, L = (dx) => x + dx * w;
  const dark = mix(body, C.shadow, 0.18);
  const bits = [];
  bits.push(path(`M${f(L(0.5))},${f(y - h * 0.12)} L${f(L(0.5) + side)},${f(y - h * 0.2)} L${f(L(0.5) + side)},${f(y - h * 0.66)} Q${f(L(0.5) + side * 0.5)},${f(y - h * 0.74)} ${f(L(0.46))},${f(y - h * 0.66)} Z`, dark));
  bits.push(rect(L(-0.4), y - h * 0.14, h * 0.045, h * 0.14, C.wood[3]), rect(L(0.36), y - h * 0.14, h * 0.045, h * 0.14, C.wood[3]), rect(L(0.5) + side * 0.8, y - h * 0.22, h * 0.04, h * 0.14, C.wood[3]));
  bits.push(path(`M${f(L(-0.36))},${f(y - h * 0.38)} L${f(L(-0.36))},${f(y - h * 0.8)} C${f(L(-0.36))},${f(y - h * 1.02)} ${f(L(0.36))},${f(y - h * 1.02)} ${f(L(0.36))},${f(y - h * 0.8)} L${f(L(0.36))},${f(y - h * 0.38)} Z`, body));
  bits.push(rrect(L(-0.42), y - h * 0.3, w * 0.84, h * 0.18, h * 0.035, body));
  bits.push(rrect(L(-0.36), y - h * 0.44, w * 0.72, h * 0.16, h * 0.05, cushion));
  for (const s of [-1, 1]) bits.push(rrect(x + s * w * 0.43 - w * 0.08, y - h * 0.64, w * 0.16, h * 0.52, w * 0.07, body));
  return cut(g(bits, { transform: `translate(${f(x)} 0) scale(${dir} 1) translate(${f(-x)} 0)` }));
}

/** A teapot. */
export function teapot(x, y, s, body, lid) {
  return cut(g([
    stroke(`M${f(x + s * 0.55)},${f(y - s * 0.35)} q${f(s * 0.45)},${f(-s * 0.05)} ${f(s * 0.55)},${f(-s * 0.45)}`, body, s * 0.12),
    stroke(`M${f(x - s * 0.55)},${f(y - s * 0.55)} q${f(-s * 0.4)},${f(s * 0.05)} ${f(-s * 0.3)},${f(s * 0.35)}`, body, s * 0.09),
    path(`M${f(x - s * 0.65)},${f(y)} C${f(x - s * 0.8)},${f(y - s * 0.9)} ${f(x + s * 0.8)},${f(y - s * 0.9)} ${f(x + s * 0.65)},${f(y)} Z`, body),
    ellipse(x, y - s * 0.66, s * 0.32, s * 0.08, lid),
    circle(x, y - s * 0.77, s * 0.06, lid),
  ]));
}

export const cup = (x, y, s, fill) => cut(g([path(`M${f(x - s * 0.5)},${f(y - s * 0.55)} L${f(x + s * 0.5)},${f(y - s * 0.55)} L${f(x + s * 0.38)},${f(y)} L${f(x - s * 0.38)},${f(y)} Z`, fill), stroke(`M${f(x + s * 0.45)},${f(y - s * 0.45)} q${f(s * 0.3)},${f(s * 0.05)} ${f(s * 0.05)},${f(s * 0.3)}`, fill, s * 0.08), ellipse(x, y + s * 0.02, s * 0.62, s * 0.1, C.stock[1])]));

/** A pendant lamp on a thin cord, its shade the marigold light if `lit`. */
export function pendant(x, y, len, s, lit = true, glow = 1.6) {
  return g([
    lit ? circle(x, y + len + s * 0.5, s * glow, "#FFE4B0", { opacity: 0.6, filter: "url(#glow)" }) : "",
    line(x, y - s, x, y + len, mix(C.brass[2], C.shadow, 0.4), s * 0.08),
    cut(g([path(`M${f(x - s * 0.7)},${f(y + len + s * 0.55)} C${f(x - s * 0.6)},${f(y + len - s * 0.1)} ${f(x + s * 0.6)},${f(y + len - s * 0.1)} ${f(x + s * 0.7)},${f(y + len + s * 0.55)} Z`, lit ? C.marigold : C.stock[3]), ellipse(x, y + len + s * 0.55, s * 0.7, s * 0.1, lit ? "#FFE4B0" : C.stock[2])])),
  ]);
}

/** A table lamp, its shade the marigold light. */
export function tableLamp(x, y, s, { lit = true } = {}) {
  return g([
    lit ? circle(x, y - s * 1.3, s * 1.6, "#FFE4B0", { opacity: 0.55, filter: "url(#glow)" }) : "",
    cut(g([ellipse(x, y, s * 0.34, s * 0.07, C.brass[2]), rect(x - s * 0.035, y - s * 1.0, s * 0.07, s * 1.0, C.brass[1]),
      path(`M${f(x - s * 0.55)},${f(y - s * 0.95)} L${f(x + s * 0.55)},${f(y - s * 0.95)} L${f(x + s * 0.34)},${f(y - s * 1.65)} L${f(x - s * 0.34)},${f(y - s * 1.65)} Z`, lit ? C.marigold : C.stock[2])])),
  ]);
}

/** A tall arched door in its frame: burgundy and padlocked when locked (the obstacle), or swung open on the light. */
export function door(x, y, w, h, { locked = true, frame = C.stock[2], light: lightFill = C.warm[0], outside = null, lockX = 0.5, lockY = 0.58 } = {}) {
  const arch = (x0, w0, y0, h0) => `M${f(x0)},${f(y0 + h0)} L${f(x0)},${f(y0 + w0 / 2)} A${f(w0 / 2)},${f(w0 / 2)} 0 0 1 ${f(x0 + w0)},${f(y0 + w0 / 2)} L${f(x0 + w0)},${f(y0 + h0)} Z`;
  const bits = [cut(path(arch(x - w * 0.12, w * 1.24, y - w * 0.12, h + w * 0.12), frame))];
  const dark = "#5E1730";
  if (locked) {
    bits.push(cut(g([
      path(arch(x, w, y, h), C.burgundy),
      stroke(`M${f(x + w / 2)},${f(y + w * 0.1)} L${f(x + w / 2)},${f(y + h)}`, dark, w * 0.02),
      ...[0.28, 0.54, 0.8].map((t) => g([rect(x + w * 0.1, y + h * t, w * 0.32, h * 0.13, "#6C1B37", { rx: w * 0.015 }), rect(x + w * 0.58, y + h * t, w * 0.32, h * 0.13, "#6C1B37", { rx: w * 0.015 })])),
    ])));
    const px = x + w * lockX, py = y + h * lockY, s = w * 0.15;
    bits.push(cut(g([
      rect(px - s * 1.6, py - s * 0.25, s * 3.2, s * 0.4, dark, { rx: s * 0.1 }),
      stroke(`M${f(px - s * 0.42)},${f(py + s * 0.2)} L${f(px - s * 0.42)},${f(py - s * 0.35)} A${f(s * 0.42)},${f(s * 0.42)} 0 0 1 ${f(px + s * 0.42)},${f(py - s * 0.35)} L${f(px + s * 0.42)},${f(py + s * 0.2)}`, C.brass[2], s * 0.2),
      rrect(px - s * 0.7, py + s * 0.1, s * 1.4, s * 1.1, s * 0.12, C.brass[1]),
      circle(px, py + s * 0.55, s * 0.12, C.midnight),
    ])));
  } else {
    const id = uid("doorway");
    bits.push(path(arch(x, w, y, h), lightFill));
    if (outside) bits.push(`<clipPath id="${id}"><path d="${arch(x, w, y, h)}"/></clipPath>`, g(outside, { "clip-path": `url(#${id})` }));
    bits.push(cut(g([
      path(`M${f(x)},${f(y + w * 0.2)} L${f(x - w * 0.42)},${f(y + w * 0.05)} L${f(x - w * 0.42)},${f(y + h + w * 0.06)} L${f(x)},${f(y + h)} Z`, "#6C1B37"),
      path(`M${f(x - w * 0.05)},${f(y + h * 0.3)} L${f(x - w * 0.34)},${f(y + h * 0.26)} L${f(x - w * 0.34)},${f(y + h * 0.4)} L${f(x - w * 0.05)},${f(y + h * 0.43)} Z`, dark, { opacity: 0.7 }),
      path(`M${f(x - w * 0.05)},${f(y + h * 0.6)} L${f(x - w * 0.34)},${f(y + h * 0.6)} L${f(x - w * 0.34)},${f(y + h * 0.75)} L${f(x - w * 0.05)},${f(y + h * 0.74)} Z`, dark, { opacity: 0.7 }),
    ])));
  }
  return g(bits);
}

/** A signpost: a post and blank arrow boards pointing different ways. */
export function signpost(x, y, h, wood, boards) {
  const bits = [rect(x - h * 0.028, y - h, h * 0.056, h, wood[3])];
  boards.forEach(([dir, at, len, tilt, fill], i) => {
    const by = y - h * at, bw = h * len, bh = h * 0.1, s = dir;
    const d = `M${f(x)},${f(by)} L${f(x + s * bw)},${f(by)} L${f(x + s * (bw + bh * 0.6))},${f(by + bh / 2)} L${f(x + s * bw)},${f(by + bh)} L${f(x)},${f(by + bh)} Z`;
    bits.push(path(d, fill || wood[i % 2], { transform: rot(tilt, x, by + bh / 2) }));
  });
  return cut(g(bits));
}

/** A small house with a pitched roof and a lit window. */
export function house(x, y, w, wall, roof, lit, doorFill) {
  const h = w * 0.62;
  return cut(g([
    rect(x - w / 2, y - h, w, h, wall),
    poly([[x - w * 0.6, y - h + w * 0.02], [x, y - h - w * 0.44], [x + w * 0.6, y - h + w * 0.02]], roof),
    rect(x + w * 0.18, y - h - w * 0.38, w * 0.11, w * 0.24, roof),
    rrect(x - w * 0.34, y - h * 0.68, w * 0.24, w * 0.22, w * 0.015, lit),
    line(x - w * 0.22, y - h * 0.68, x - w * 0.22, y - h * 0.68 + w * 0.22, wall, w * 0.015),
    path(`M${f(x + w * 0.08)},${f(y)} L${f(x + w * 0.08)},${f(y - h * 0.55)} A${f(w * 0.11)},${f(w * 0.11)} 0 0 1 ${f(x + w * 0.3)},${f(y - h * 0.55)} L${f(x + w * 0.3)},${f(y)} Z`, doorFill),
  ]));
}

/** A boulder in the road: the obstacle, in burgundy, its planes turning from the light into shadow. */
export function rock(x, y, w) {
  const h = w * 0.62, P = (a, b) => `${f(x + a * w)},${f(y - b * h)}`, id = uid("rock");
  const lit = mix(C.burgundy, "#FFE3C4", 0.3), mid = mix(C.burgundy, "#FFE3C4", 0.1), under = mix(C.burgundy, C.shadow, 0.5), deep = mix(C.burgundy, C.shadow, 0.68);
  const shape = `M${P(-0.5, 0)} C${P(-0.55, 0.2)} ${P(-0.5, 0.42)} ${P(-0.41, 0.56)} C${P(-0.37, 0.74)} ${P(-0.25, 0.84)} ${P(-0.14, 0.95)} C${P(-0.02, 1.04)} ${P(0.12, 0.99)} ${P(0.2, 0.9)} C${P(0.32, 0.84)} ${P(0.38, 0.68)} ${P(0.43, 0.5)} C${P(0.52, 0.36)} ${P(0.53, 0.14)} ${P(0.47, 0)} Z`;
  const plane3 = (d, fill, o = 1) => path(d, fill, { opacity: o, filter: "url(#blur2)" });
  const crack = (d, o) => stroke(d, deep, w * 0.008, { opacity: o, filter: "url(#blur1)" });
  return g([
    ellipse(x + w * 0.12, y + h * 0.02, w * 0.62, h * 0.11, C.shadow, { opacity: 0.34, filter: "url(#blur2)" }),
    `<clipPath id="${id}"><path d="${shape}"/></clipPath>`,
    raised(g([
      path(shape, C.burgundy),
      g([
        plane3(`M${P(-0.44, 0.5)} L${P(-0.16, 0.98)} L${P(0.16, 0.94)} L${P(0.04, 0.66)} L${P(-0.2, 0.52)} Z`, lit, 0.85),
        plane3(`M${P(-0.55, 0.05)} L${P(-0.44, 0.52)} L${P(-0.2, 0.5)} L${P(-0.24, 0.12)} Z`, mid),
        plane3(`M${P(0.04, 0.66)} L${P(0.2, 0.95)} L${P(0.48, 0.5)} L${P(0.56, 0)} L${P(0.18, 0)} Z`, under, 0.9),
        plane3(`M${P(-0.56, -0.05)} L${P(-0.5, 0.1)} L${P(0, 0.16)} L${P(0.55, 0.12)} L${P(0.55, -0.05)} Z`, deep, 0.85),
        crack(`M${P(0.04, 0.68)} Q${P(0.12, 0.44)} ${P(0.08, 0.2)}`, 0.6), crack(`M${P(-0.22, 0.52)} Q${P(-0.17, 0.34)} ${P(-0.22, 0.18)}`, 0.45), crack(`M${P(0.24, 0.6)} L${P(0.34, 0.42)}`, 0.4),
      ], { "clip-path": `url(#${id})` }),
    ])),
  ]);
}

/** A paper flag on a thin pole. */
export function flag(x, y, h, fill) {
  return cut(g([line(x, y, x, y - h, C.wood[4], h * 0.03), path(`M${f(x)},${f(y - h)} Q${f(x + h * 0.28)},${f(y - h * 1.02)} ${f(x + h * 0.48)},${f(y - h * 0.9)} L${f(x + h * 0.42)},${f(y - h * 0.79)} L${f(x + h * 0.5)},${f(y - h * 0.66)} Q${f(x + h * 0.26)},${f(y - h * 0.76)} ${f(x)},${f(y - h * 0.7)} Z`, fill)]));
}

/** An open envelope, flap up. */
export function envelope(x, y, w, body = C.stock[1], inner = C.stock[3], flap = C.stock[0]) {
  const h = w * 0.62, paper = mix(body, "#E9C98A", 0.1), fold = mix(flap, C.shadow, 0.05);
  return g([
    ellipse(x + w * 0.56, y + h * 0.03, w * 0.6, h * 0.09, C.shadow, { opacity: 0.2, filter: "url(#blur2)" }),
    raised(g([
      poly([[x, y - h], [x + w / 2, y - h - h * 0.62], [x + w, y - h]], mix(inner, C.shadow, 0.05)),
      rect(x, y - h, w, h, inner),
      rect(x, y - h, w, h * 0.07, mix(inner, C.shadow, 0.3), { opacity: 0.5 }),
      poly([[x, y - h], [x + w / 2, y - h * 0.42], [x + w, y - h], [x + w, y], [x, y]], paper),
      stroke(`M${f(x)},${f(y - h)} L${f(x + w / 2)},${f(y - h * 0.42)} L${f(x + w)},${f(y - h)}`, mix(paper, C.shadow, 0.3), w * 0.012, { opacity: 0.5 }),
      poly([[x, y], [x + w * 0.5, y - h * 0.5], [x + w, y]], fold),
      stroke(`M${f(x)},${f(y)} L${f(x + w * 0.5)},${f(y - h * 0.5)} L${f(x + w)},${f(y)}`, mix(fold, C.shadow, 0.35), w * 0.01, { opacity: 0.45 }),
    ])),
  ]);
}

/** A thin paper ribbon along a curve, twisting as it goes (its back a shade darker). */
export function ribbon(centre, width, front, backFill) {
  const n = 120, p = sampleSpline(centre, n), out = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = p[i], [x2, y2] = p[i + 1];
    const dx = x2 - x, dy = y2 - y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const tw = (k) => Math.cos((k / n) * Math.PI * 7), w1 = (width / 2) * Math.max(0.14, Math.abs(tw(i))), w2 = (width / 2) * Math.max(0.14, Math.abs(tw(i + 1)));
    out.push(poly([[x + nx * w1, y + ny * w1], [x2 + nx * w2, y2 + ny * w2], [x2 - nx * w2, y2 - ny * w2], [x - nx * w1, y - ny * w1]], tw(i) > 0 ? front : backFill, { stroke: tw(i) > 0 ? front : backFill, "stroke-width": 0.6 }));
  }
  return cut(g(out));
}

/** A seedling in a pot: two cut leaves on a stem. */
export function seedling(x, y, s, pot, leafFill, stem) {
  return cut(g([
    stroke(`M${f(x)},${f(y - s * 0.62)} Q${f(x - s * 0.06)},${f(y - s * 1.0)} ${f(x)},${f(y - s * 1.28)}`, stem, s * 0.045),
    path(`M${f(x)},${f(y - s * 1.04)} C${f(x - s * 0.2)},${f(y - s * 1.2)} ${f(x - s * 0.5)},${f(y - s * 1.16)} ${f(x - s * 0.56)},${f(y - s * 1.0)} C${f(x - s * 0.4)},${f(y - s * 0.92)} ${f(x - s * 0.14)},${f(y - s * 0.94)} ${f(x)},${f(y - s * 1.04)} Z`, mix(leafFill, C.shadow, 0.1)),
    path(`M${f(x)},${f(y - s * 1.2)} C${f(x + s * 0.2)},${f(y - s * 1.4)} ${f(x + s * 0.48)},${f(y - s * 1.38)} ${f(x + s * 0.56)},${f(y - s * 1.22)} C${f(x + s * 0.4)},${f(y - s * 1.1)} ${f(x + s * 0.16)},${f(y - s * 1.1)} ${f(x)},${f(y - s * 1.2)} Z`, leafFill),
    path(`M${f(x - s * 0.36)},${f(y - s * 0.66)} L${f(x + s * 0.36)},${f(y - s * 0.66)} L${f(x + s * 0.28)},${f(y)} L${f(x - s * 0.28)},${f(y)} Z`, pot),
    rect(x - s * 0.42, y - s * 0.74, s * 0.84, s * 0.1, mix(pot, "#ffffff", 0.15), { rx: s * 0.02 }),
  ]));
}

/** A tree whose roots show above the ground: lasting change, in deep sage. */
export function rootedTree(x, y, h) {
  const roots = [-1, -0.5, 0.45, 1].map((s) => stroke(`M${f(x + s * h * 0.02)},${f(y - h * 0.08)} C${f(x + s * h * 0.08)},${f(y - h * 0.02)} ${f(x + s * h * 0.16)},${f(y + h * 0.01)} ${f(x + s * h * (0.24 + Math.abs(s) * 0.06))},${f(y + h * 0.05)}`, C.wood[3], h * 0.028));
  return g([cut(g(roots)), tree(x, y - h * 0.02, h, C.sage, C.wood[3])]);
}

/** A band of field strips between two wavy edges; stubble ticks across it if `tick`. */
export function field(x0, x1, y0, y1, fill, { tick, seed = 1, gap = 22, wrap = laid } = {}) {
  const r = rng(seed), top = [], bits = [];
  for (let x = x0; x <= x1 + 1; x += (x1 - x0) / 8) top.push([x, y0 + (r() - 0.5) * 12]);
  bits.push(path(`M${f(x0)},${f(y1)} L${top.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} L${f(x1)},${f(y1)} Z`, fill));
  if (tick) for (let x = x0 + gap / 2; x < x1; x += gap) {
    const y = y0 + 16 + r() * Math.min(y1 - y0 - 30, 110), l = 10 + r() * 10;
    bits.push(line(x, y, x + (r() - 0.5) * 4, y - l, tick, Math.max(1.2, l * 0.14), { opacity: 0.75 }));
  }
  return wrap(g(bits));
}

/** A small tractor facing right: treaded tyres lit from the upper left, a dark cab, a bonnet with its shadow side; y is the ground. */
export function tractor(x, y, s, body, cab) {
  const dark = mix(body, C.shadow, 0.38), glint = mix(body, "#FFF6E0", 0.4), tyre = C.night[2], X = (a) => x + a * s, Y = (b) => y - b * s;
  const wheel = (cx, cy, r) => g([
    ...Array.from({ length: 16 }, (_, i) => rect(cx - r * 0.07, cy - r * 1.05, r * 0.14, r * 0.2, tyre, { transform: rot(i * 22.5 + 6, cx, cy) })),
    circle(cx, cy, r, tyre),
    stroke(`M${f(cx - r * 0.84)},${f(cy + r * 0.1)} A${f(r * 0.85)},${f(r * 0.85)} 0 0 1 ${f(cx + r * 0.2)},${f(cy - r * 0.83)}`, mix(tyre, "#FFF6E0", 0.3), r * 0.1, { filter: "url(#blur1)" }),
    circle(cx, cy, r * 0.6, mix(C.warm[4], C.shadow, 0.2)), circle(cx - r * 0.04, cy - r * 0.04, r * 0.5, C.warm[3]),
    circle(cx, cy, r * 0.2, mix(C.warm[4], C.shadow, 0.4)), circle(cx - r * 0.03, cy - r * 0.03, r * 0.12, C.stock[2]),
  ]);
  return g([
    ellipse(X(14), Y(-1), 108 * s, 9 * s, C.shadow, { opacity: 0.32, filter: "url(#blur2)" }),
    cut(g([
      // The cab: dark inside, one pale reflection across the glass, posts and a roof with its underside in shade.
      rect(X(-70), Y(126), 60 * s, 62 * s, C.night[1]),
      poly([[X(-62), Y(66)], [X(-34), Y(124)], [X(-20), Y(124)], [X(-48), Y(66)]], C.cool[1], { opacity: 0.45 }),
      rect(X(-74), Y(128), 6 * s, 66 * s, body), rect(X(-12), Y(128), 6 * s, 66 * s, dark),
      rrect(X(-82), Y(139), 84 * s, 12 * s, 4 * s, cab), rect(X(-80), Y(129), 80 * s, 3 * s, dark),
      // The exhaust rises out of the bonnet, which has a lit top and a grille.
      rect(X(45), Y(114), 7 * s, 44 * s, C.wood[4]), rect(X(43), Y(118), 11 * s, 6 * s, C.wood[4]),
      rrect(X(-14), Y(76), 110 * s, 42 * s, 9 * s, body), rect(X(-10), Y(75), 98 * s, 6 * s, glint, { rx: 3 * s }), rect(X(-14), Y(48), 108 * s, 14 * s, dark),
      ...[0, 1, 2].map((k) => rect(X(56 + k * 9), Y(66), 4 * s, 14 * s, dark)),
      rrect(X(86), Y(68), 10 * s, 26 * s, 3 * s, dark), circle(X(93), Y(62), 5 * s, C.warm[0]),
      rect(X(-86), Y(52), 80 * s, 18 * s, dark),
      wheel(X(64), Y(26), 26 * s), wheel(X(-44), Y(46), 46 * s),
      // A mudguard over the back wheel.
      stroke(`M${f(X(-96))},${f(Y(52))} A${f(53 * s)},${f(53 * s)} 0 0 1 ${f(X(6))},${f(Y(66))}`, body, 8 * s),
    ])),
  ]);
}

/** A flat-roofed farmhouse in sun-baked clay. */
export function farmhouse(x, y, w, wall, trim, seed = 1) {
  const h = w * 0.6;
  return cut(g([
    rect(x - w / 2, y - h, w, h, wall),
    rect(x - w / 2 - w * 0.03, y - h - w * 0.05, w * 1.06, w * 0.07, trim),
    path(`M${f(x + w * 0.08)},${f(y)} L${f(x + w * 0.08)},${f(y - h * 0.58)} L${f(x + w * 0.28)},${f(y - h * 0.58)} L${f(x + w * 0.28)},${f(y)} Z`, C.wood[3]),
    rect(x - w * 0.34, y - h * 0.68, w * 0.2, w * 0.14, C.wood[4]),
  ]));
}

/** A water tower on four legs. */
export function waterTower(x, y, h, tank, legs) {
  const tw = h * 0.42, ty = y - h;
  return cut(g([
    line(x - tw * 0.34, ty + h * 0.32, x - tw * 0.6, y, legs, h * 0.022), line(x + tw * 0.34, ty + h * 0.32, x + tw * 0.6, y, legs, h * 0.022),
    line(x - tw * 0.12, ty + h * 0.32, x - tw * 0.2, y, legs, h * 0.018), line(x + tw * 0.12, ty + h * 0.32, x + tw * 0.2, y, legs, h * 0.018),
    line(x - tw * 0.48, ty + h * 0.62, x + tw * 0.48, ty + h * 0.62, legs, h * 0.014),
    rrect(x - tw / 2, ty + h * 0.06, tw, h * 0.28, h * 0.025, tank),
    poly([[x - tw * 0.56, ty + h * 0.07], [x, ty - h * 0.06], [x + tw * 0.56, ty + h * 0.07]], tank),
  ]));
}

/** A civic building: a plain classical block with a colonnade and a pediment, in bone. */
export function civic(x, y, w, { wall = C.stock[1], shade: shadeFill = C.stock[3], columns = 6, lit = false, wrap = cut } = {}) {
  const h = w * 0.42, top = y - h, cw = w * 0.03, gap = (w * 0.76) / (columns - 1), deep = mix(shadeFill, C.shadow, 0.36);
  const bits = [
    rect(x - w * 0.56, y - h * 0.05, w * 1.12, h * 0.05, mix(wall, C.shadow, 0.14)),
    rect(x - w * 0.52, y - h * 0.1, w * 1.04, h * 0.05, mix(wall, C.shadow, 0.06)),
    rect(x - w / 2, top, w, h - h * 0.1, wall),
    rect(x - w * 0.44, top + h * 0.12, w * 0.88, h * 0.78, deep),
  ];
  for (let i = 0; i < columns; i++) {
    const cx = x - w * 0.38 + i * gap - cw / 2;
    bits.push(rect(cx, top + h * 0.12, cw, h * 0.78, wall), rect(cx + cw * 0.62, top + h * 0.12, cw * 0.38, h * 0.78, mix(wall, C.shadow, 0.16)));
  }
  bits.push(rect(x - w * 0.46, top + h * 0.04, w * 0.92, h * 0.08, wall), rect(x - w * 0.46, top + h * 0.12, w * 0.92, h * 0.018, mix(wall, C.shadow, 0.32)));
  bits.push(poly([[x - w * 0.48, top + h * 0.04], [x, top - h * 0.26], [x + w * 0.48, top + h * 0.04]], wall));
  bits.push(poly([[x - w * 0.42, top + h * 0.02], [x, top - h * 0.2], [x + w * 0.42, top + h * 0.02]], mix(shadeFill, C.shadow, 0.1)));
  if (lit) for (let i = 0; i < columns - 1; i++) bits.push(rect(x - w * 0.38 + i * gap + cw * 0.9, top + h * 0.45, gap - cw * 1.8, h * 0.18, C.marigold, { opacity: 0.75 }));
  return wrap(g(bits));
}

/** Candle-light, a cloche, a plate: the table's small silver and china. */
export const plate = (x, y, s, fill = C.stock[0]) => cut(g([ellipse(x, y, s, s * 0.22, fill), ellipse(x, y, s * 0.62, s * 0.13, mix(fill, C.shadow, 0.06))]));
export function cloche(x, y, s, fill = C.cool[1], { lifted = 0 } = {}) {
  const top = y - s * 1.1 - lifted;
  return cut(g([
    path(`M${f(x - s)},${f(y - lifted)} C${f(x - s * 0.96)},${f(top)} ${f(x + s * 0.96)},${f(top)} ${f(x + s)},${f(y - lifted)} Z`, fill),
    ellipse(x, y - lifted, s, s * 0.14, mix(fill, C.shadow, 0.1)),
    circle(x, top + s * 0.02, s * 0.1, mix(fill, C.shadow, 0.2)),
    stroke(`M${f(x - s * 0.66)},${f(y - lifted - s * 0.3)} C${f(x - s * 0.6)},${f(top + s * 0.3)} ${f(x - s * 0.15)},${f(top + s * 0.12)} ${f(x + s * 0.1)},${f(top + s * 0.1)}`, "#ffffff", s * 0.06, { opacity: 0.5 }),
  ]));
}
export const candle = (x, y, h, lit = false) => g([lit ? circle(x, y - h - h * 0.12, h * 0.5, "#FFE4B0", { opacity: 0.5, filter: "url(#glow)" }) : "",
  cut(g([rect(x - h * 0.07, y - h, h * 0.14, h, C.stock[0]), lit ? ellipse(x, y - h - h * 0.1, h * 0.045, h * 0.09, C.marigold) : ""]))]);

/** A picture frame with a small tonal landscape inside. */
export function framedPicture(x, y, w, h, seed = 1) {
  const id = uid("pic");
  return cut(g([rect(x - w / 2 - w * 0.07, y - h / 2 - w * 0.07, w + w * 0.14, h + w * 0.14, C.stock[0]), rect(x - w / 2, y - h / 2, w, h, C.cool[1]),
    `<clipPath id="${id}"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}"/></clipPath>`,
    g(g([hills({ W: w, y: h * 0.55, amp: h * 0.06, fill: C.cool[3], seed, bottom: h, n: 4 }), hills({ W: w, y: h * 0.74, amp: h * 0.05, fill: C.green[2], seed: seed + 1, bottom: h, n: 3 })], { transform: T.move(x - w / 2, y - h / 2) }), { "clip-path": `url(#${id})` })]));
}
