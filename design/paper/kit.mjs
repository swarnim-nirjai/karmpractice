/**
 * The paper kit behind every KARM scene: heavy card in tonal stocks, lit by one warm key light
 * from the upper left. The material is in the filters: a close contact shadow and a wider
 * ambient one under every piece, a sliver of light along each cut edge, and a faint paper tooth.
 * Edges are die-cut sharp. The pieces (hills, roads, books, rooms, furniture) are below; there
 * are no figures, so people are present through what they leave: chairs, cups, papers, lit windows.
 * Everything returns SVG markup; a scene is a list of layers, back to front.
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

/* A piece of card: the shadows and edge light every cut-out carries. */
export const cut = (children, a = {}) => g(children, { filter: "url(#cut)", ...a });
/** A piece standing further off what is behind it: a deeper, softer shadow. */
export const raised = (children, a = {}) => g(children, { filter: "url(#raised)", ...a });
/** A piece far away: a faint shadow, a touch out of focus. */
export const far = (children, a = {}) => g(children, { filter: "url(#far)", ...a });
/** A thin piece lying flat (a line of thread, a shadow-less mark). */
export const flat = (children, a = {}) => g(children, { filter: "url(#flat)", ...a });

let ids = 0;
export const uid = (p = "k") => `${p}${++ids}`;

/**
 * The filters, sized to the scene: `u` is one hundredth of its shorter side. Each cut piece gets
 * a close contact shadow, a wide ambient shadow, a sliver of light along the edges that face the
 * key light (upper left), a sliver of shade along the others, and the paper's tooth.
 */
export function defs(u, W, H) {
  const shade = (sd, dx, dy, op, name) => `
    <feGaussianBlur in="SourceAlpha" stdDeviation="${f(sd)}" result="${name}b"/>
    <feOffset in="${name}b" dx="${f(dx)}" dy="${f(dy)}" result="${name}o"/>
    <feFlood flood-color="${C.shadow}" flood-opacity="${op}" result="${name}c"/>
    <feComposite in="${name}c" in2="${name}o" operator="in" result="${name}"/>`;
  const rims = (k = 1) => `
    <feOffset in="SourceAlpha" dx="${f(0.16 * u * k)}" dy="${f(0.22 * u * k)}" result="rl1"/>
    <feComposite in="SourceAlpha" in2="rl1" operator="out" result="rl2"/>
    <feFlood flood-color="#FFFFFF" flood-opacity=".5" result="rl3"/>
    <feComposite in="rl3" in2="rl2" operator="in" result="rimLight"/>
    <feOffset in="SourceAlpha" dx="${f(-0.12 * u * k)}" dy="${f(-0.16 * u * k)}" result="rd1"/>
    <feComposite in="SourceAlpha" in2="rd1" operator="out" result="rd2"/>
    <feFlood flood-color="${C.shadow}" flood-opacity=".16" result="rd3"/>
    <feComposite in="rd3" in2="rd2" operator="in" result="rimDark"/>`;
  const tooth = `
    <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="2" seed="5" result="tn"/>
    <feColorMatrix in="tn" type="matrix" values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .17  0 0 0 .5 -.1" result="tn2"/>
    <feComposite in="tn2" in2="SourceAlpha" operator="in" result="tn3"/>
    <feComponentTransfer in="tn3" result="tooth"><feFuncA type="linear" slope=".3"/></feComponentTransfer>`;
  const merge = (list) => `<feMerge>${list.map((n) => `<feMergeNode in="${n}"/>`).join("")}</feMerge>`;
  return `<defs>
  <filter id="cut" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB">
    ${shade(1.5 * u, 0.5 * u, 1.3 * u, ".17", "ambient")}${shade(0.34 * u, 0.22 * u, 0.5 * u, ".4", "contact")}${rims()}${tooth}
    ${merge(["ambient", "contact", "SourceGraphic", "rimDark", "rimLight", "tooth"])}
  </filter>
  <filter id="raised" x="-30%" y="-30%" width="160%" height="180%" color-interpolation-filters="sRGB">
    ${shade(2.8 * u, 0.9 * u, 2.6 * u, ".22", "ambient")}${shade(0.5 * u, 0.3 * u, 0.9 * u, ".34", "contact")}${rims(1.2)}${tooth}
    ${merge(["ambient", "contact", "SourceGraphic", "rimDark", "rimLight", "tooth"])}
  </filter>
  <filter id="far" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">
    ${shade(1.2 * u, 0.3 * u, 0.8 * u, ".12", "ambient")}${shade(0.3 * u, 0.15 * u, 0.3 * u, ".22", "contact")}${rims(0.8)}${tooth}
    ${merge(["ambient", "contact", "SourceGraphic", "rimDark", "rimLight", "tooth"])}
    <feGaussianBlur stdDeviation="${f(0.07 * u)}"/>
  </filter>
  <filter id="flat" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB">
    ${shade(0.2 * u, 0.1 * u, 0.2 * u, ".22", "contact")}${merge(["contact", "SourceGraphic"])}
  </filter>
  <filter id="blur1" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(0.12 * u)}"/></filter>
  <filter id="blur2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f(0.5 * u)}"/></filter>
  <filter id="blur3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f(1.1 * u)}"/></filter>
  <filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${f(3 * u)}"/></filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${f(0.8 * u)}"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .6 -.12"/>
  </filter>
  <linearGradient id="key" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF4DE" stop-opacity=".34"/><stop offset=".45" stop-color="#FFF4DE" stop-opacity=".04"/><stop offset="1" stop-color="#1B1308" stop-opacity=".16"/></linearGradient>
  <radialGradient id="vignette" cx="50%" cy="46%" r="78%"><stop offset=".58" stop-color="#1B1308" stop-opacity="0"/><stop offset="1" stop-color="#1B1308" stop-opacity=".2"/></radialGradient>
</defs>`;
}

/** The light over a finished frame: the warm key from the upper left, the corners a touch darker, and the camera's grain. */
export const light = (x, y, w, h, { grain = 0.045, vignette = 1 } = {}) =>
  rect(x, y, w, h, "url(#key)") + (vignette ? rect(x, y, w, h, "url(#vignette)", { opacity: vignette }) : "") +
  (grain ? rect(x, y, w, h, "#808080", { filter: "url(#grain)", opacity: grain, style: "mix-blend-mode:overlay" }) : "");

/** A soft vertical wash between two colours, as a filled rectangle. */
export function wash(x, y, w, h, top, bottom, a = {}) {
  const id = uid("w");
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>` + rect(x, y, w, h, `url(#${id})`, a);
}

/** The sheen the key light leaves across a large flat sheet: lighter at the upper left, a touch darker lower right. */
export function sheen(shape, strength = 0.1) {
  const id = uid("s");
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${f(strength)}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${C.shadow}" stop-opacity="${f(strength * 0.8)}"/></linearGradient>` +
    shape.replace(/fill="[^"]*"/, `fill="url(#${id})"`);
}

/** Haze over everything drawn so far: distance, in the sky's colour. */
export const haze = (x, y, w, h, colour, opacity) => rect(x, y, w, h, colour, { opacity });

/* ---------------------------------------------------------------- landscape */

/** A dawn sky: slate above, warming to the paper's own ivory at the horizon. */
export const sky = (W, H, horizon, top = C.cool[1], low = C.warm[0]) =>
  rect(-W, -3 * H, 3 * W, 3 * H + 2, top) + wash(-W, 0, 3 * W, horizon + 40, top, low) + rect(-W, horizon + 30, 3 * W, 2 * H, low);

/** A ridge of paper hills across the width, filled down to `bottom`. */
export function hills({ W, y, amp, fill, seed = 1, bottom, n = 7, lift = 0 }) {
  const r = rng(seed), list = [];
  for (let i = 0; i <= n; i++) list.push([(-0.08 + (1.16 * i) / n) * W, y - lift * Math.sin((i / n) * Math.PI) + (r() - 0.5) * 2 * amp]);
  const top = smooth(list).slice(1);
  return path(`M${f(-0.1 * W)},${f(bottom)} L${top.split("C")[0]} C${top.split("C").slice(1).join("C")} L${f(1.1 * W)},${f(bottom)} Z`, fill);
}

/** One rounded hill (a mound) centred on x. */
export const mound = (x, y, w, h, fill) => path(`M${f(x - w / 2)},${f(y)} C${f(x - w * 0.32)},${f(y - h * 1.02)} ${f(x + w * 0.32)},${f(y - h * 1.02)} ${f(x + w / 2)},${f(y)} Z`, fill);

/** A thin bank of paper cloud, long and low, as a cut strip. */
export function cloud(x, y, s, fill = C.stock[0]) {
  const d = `M${f(x - 2.6 * s)},${f(y)} C${f(x - 2.2 * s)},${f(y - 0.5 * s)} ${f(x - 1.4 * s)},${f(y - 0.55 * s)} ${f(x - 0.9 * s)},${f(y - 0.45 * s)} C${f(x - 0.6 * s)},${f(y - 1.05 * s)} ${f(x + 0.5 * s)},${f(y - 1.1 * s)} ${f(x + 0.8 * s)},${f(y - 0.5 * s)} C${f(x + 1.4 * s)},${f(y - 0.7 * s)} ${f(x + 2.2 * s)},${f(y - 0.4 * s)} ${f(x + 2.5 * s)},${f(y)} Z`;
  return cut(path(d, fill));
}

/** The one marigold light: a paper sun low in the sky, its glow on the layers around it. */
export function sun(x, y, r, { halo = 1 } = {}) {
  return g([halo ? circle(x, y, r * 2.4, "#FFE4B0", { opacity: 0.55 * halo, filter: "url(#glow)" }) : "", cut(circle(x, y, r, C.marigold))]);
}

/** A winding ribbon of card: a road along a centre line, `w0` wide at its start and `w1` at its end. */
export function road(centre, w0, w1, fill, { edge, upto = 1, dash = true, wrap = cut } = {}) {
  const n = 48, left = [], right = [];
  let p = sampleSpline(centre, n);
  if (upto < 1) {
    const m = upto * n, k = Math.floor(m), u = m - k, a = p[k], b = p[Math.min(n, k + 1)];
    p = [...p.slice(0, k + 1), [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]];
  }
  for (let i = 0; i < p.length; i++) {
    const last = p.length - 1, [x, y] = p[i], [x2, y2] = p[Math.min(last, i + 1)], [x0, y0] = p[Math.max(0, i - 1)];
    const along = Math.min(i, upto * n) / n, dx = x2 - x0, dy = y2 - y0, len = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * along) / 2;
    left.push([x - (dy / len) * w, y + (dx / len) * w]);
    right.push([x + (dy / len) * w, y - (dx / len) * w]);
  }
  const body = path(`M${left.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} L${right.reverse().map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} Z`, fill);
  const mark = edge ? stroke(smooth(p), edge, Math.max(1, (w0 + w1) * 0.01), dash ? { "stroke-dasharray": `${f((w0 + w1) * 0.06)} ${f((w0 + w1) * 0.07)}`, opacity: 0.6 } : { opacity: 0.6 }) : "";
  return wrap(g([body, mark]));
}

/** A paper tree: a trunk and a layered crown of two or three cut discs, in sage greys. */
export function tree(x, y, h, crown = C.green[3], trunk = C.wood[3], { wrap = cut } = {}) {
  const w = h * 0.07, cr = h * 0.3;
  return wrap(g([
    rect(x - w / 2, y - h * 0.6, w, h * 0.6, trunk),
    circle(x + cr * 0.5, y - h * 0.58, cr * 0.74, mix(crown, C.shadow, 0.14)),
    circle(x - cr * 0.55, y - h * 0.6, cr * 0.7, mix(crown, C.shadow, 0.07)),
    circle(x, y - h * 0.7, cr, crown),
  ]));
}

/** A folded paper plane, pointing right (flip with dir = -1), its folds a shade apart. */
export function plane(x, y, s, dir = 1, tilt = -12, fill = C.stock[0]) {
  const body = poly([[0, 0], [-2.3 * s, -0.6 * s], [-1.6 * s, 0.05 * s]], fill);
  const wing = poly([[0, 0], [-2.3 * s, -0.6 * s], [-1.95 * s, 0.5 * s]], mix(fill, C.shadow, 0.1));
  const keel = poly([[0, 0], [-1.6 * s, 0.05 * s], [-1.8 * s, 0.55 * s]], mix(fill, C.shadow, 0.2));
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
    line(x, y, x, y + len, C.brass[2], s * 0.035),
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
      path(`M${f(x)},${f(y + w * 0.2)} L${f(x - w * 0.42)},${f(y + w * 0.05)} L${f(x - w * 0.42)},${f(y + h + w * 0.06)} L${f(x)},${f(y + h)} Z`, C.wood[2]),
      path(`M${f(x - w * 0.05)},${f(y + h * 0.3)} L${f(x - w * 0.34)},${f(y + h * 0.26)} L${f(x - w * 0.34)},${f(y + h * 0.4)} L${f(x - w * 0.05)},${f(y + h * 0.43)} Z`, C.wood[3], { opacity: 0.6 }),
      path(`M${f(x - w * 0.05)},${f(y + h * 0.6)} L${f(x - w * 0.34)},${f(y + h * 0.6)} L${f(x - w * 0.34)},${f(y + h * 0.75)} L${f(x - w * 0.05)},${f(y + h * 0.74)} Z`, C.wood[3], { opacity: 0.6 }),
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

/** A rock in the road: the obstacle, in burgundy card. */
export function rock(x, y, w) {
  const h = w * 0.62;
  const P = (list) => list.map(([a, b]) => [x + a * w, y - b * h]);
  const dark = "#5E1730", mid = "#6C1B37";
  return raised(g([
    poly(P([[-0.5, 0], [-0.46, 0.42], [-0.3, 0.78], [-0.06, 1], [0.24, 0.94], [0.44, 0.62], [0.5, 0.22], [0.46, 0]]), C.burgundy),
    poly(P([[-0.06, 1], [0.24, 0.94], [0.44, 0.62], [0.5, 0.22], [0.46, 0], [0.12, 0], [0.04, 0.5]]), mid),
    poly(P([[0.04, 0.5], [0.12, 0], [0.46, 0], [0.5, 0.22], [0.44, 0.62]]), dark),
    poly(P([[-0.3, 0.78], [-0.06, 1], [0.04, 0.5], [-0.2, 0.44]]), mix(C.burgundy, "#ffffff", 0.08)),
  ]));
}

/** A paper flag on a thin pole. */
export function flag(x, y, h, fill) {
  return cut(g([line(x, y, x, y - h, C.wood[4], h * 0.03), path(`M${f(x)},${f(y - h)} Q${f(x + h * 0.28)},${f(y - h * 1.02)} ${f(x + h * 0.48)},${f(y - h * 0.9)} L${f(x + h * 0.42)},${f(y - h * 0.79)} L${f(x + h * 0.5)},${f(y - h * 0.66)} Q${f(x + h * 0.26)},${f(y - h * 0.76)} ${f(x)},${f(y - h * 0.7)} Z`, fill)]));
}

/** An open envelope, flap up. */
export function envelope(x, y, w, body = C.stock[1], inner = C.stock[3], flap = C.stock[0]) {
  const h = w * 0.62;
  return raised(g([
    poly([[x, y - h], [x + w / 2, y - h - h * 0.62], [x + w, y - h]], inner),
    rect(x, y - h, w, h, inner),
    poly([[x, y - h], [x + w / 2, y - h * 0.42], [x + w, y - h], [x + w, y], [x, y]], body),
    poly([[x, y], [x + w * 0.5, y - h * 0.5], [x + w, y]], flap),
  ]));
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
export function field(x0, x1, y0, y1, fill, { tick, seed = 1, gap = 22, wrap = cut } = {}) {
  const r = rng(seed), top = [], bits = [];
  for (let x = x0; x <= x1 + 1; x += (x1 - x0) / 8) top.push([x, y0 + (r() - 0.5) * 12]);
  bits.push(path(`M${f(x0)},${f(y1)} L${top.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")} L${f(x1)},${f(y1)} Z`, fill));
  if (tick) for (let x = x0 + gap / 2; x < x1; x += gap) {
    const y = y0 + 16 + r() * Math.min(y1 - y0 - 30, 110), l = 10 + r() * 10;
    bits.push(line(x, y, x + (r() - 0.5) * 4, y - l, tick, Math.max(1.2, l * 0.14), { opacity: 0.75 }));
  }
  return wrap(g(bits));
}

/** A small tractor facing right, as a flat cut silhouette with a lighter cab; y is the ground. */
export function tractor(x, y, s, body, cab) {
  const wheel = (cx, cy, r) => g([circle(cx, cy, r, C.night[2]), circle(cx, cy, r * 0.7, C.stock[5]), circle(cx, cy, r * 0.3, C.stock[2])]);
  return cut(g([
    rect(x - 78 * s, y - 136 * s, 76 * s, 9 * s, cab),
    rect(x - 74 * s, y - 128 * s, 6 * s, 66 * s, cab), rect(x - 12 * s, y - 128 * s, 6 * s, 66 * s, cab),
    rect(x - 68 * s, y - 122 * s, 56 * s, 50 * s, C.cool[1], { opacity: 0.85 }),
    rect(x + 46 * s, y - 116 * s, 7 * s, 36 * s, C.stock[6]),
    rrect(x - 84 * s, y - 72 * s, 178 * s, 34 * s, 7 * s, body),
    path(`M${f(x - 10 * s)},${f(y - 72 * s)} L${f(x + 84 * s)},${f(y - 72 * s)} L${f(x + 94 * s)},${f(y - 54 * s)} L${f(x - 10 * s)},${f(y - 54 * s)} Z`, body),
    rect(x + 80 * s, y - 64 * s, 16 * s, 18 * s, C.stock[2]),
    wheel(x - 44 * s, y - 46 * s, 46 * s),
    wheel(x + 64 * s, y - 26 * s, 26 * s),
  ]));
}

/** A flat-roofed farmhouse in sun-baked card. */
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

/** A civic building: a plain classical block with a colonnade and a pediment, in bone card. */
export function civic(x, y, w, { wall = C.stock[1], shade: shadeFill = C.stock[3], columns = 6, lit = false, wrap = cut } = {}) {
  const h = w * 0.42, top = y - h, cw = w * 0.03, gap = (w * 0.76) / (columns - 1);
  const bits = [rect(x - w / 2, top, w, h, wall), rect(x - w / 2, y - h * 0.08, w, h * 0.08, shadeFill)];
  bits.push(rect(x - w * 0.44, top + h * 0.1, w * 0.88, h * 0.82, shadeFill));
  for (let i = 0; i < columns; i++) bits.push(rect(x - w * 0.38 + i * gap - cw / 2, top + h * 0.12, cw, h * 0.8, wall));
  bits.push(rect(x - w * 0.46, top + h * 0.04, w * 0.92, h * 0.08, wall));
  bits.push(poly([[x - w * 0.48, top + h * 0.04], [x, top - h * 0.26], [x + w * 0.48, top + h * 0.04]], wall));
  bits.push(poly([[x - w * 0.42, top + h * 0.02], [x, top - h * 0.2], [x + w * 0.42, top + h * 0.02]], shadeFill));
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
