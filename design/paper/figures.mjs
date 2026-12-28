/**
 * People, as the paper artists cut them: silhouettes in realistic proportion (about seven and
 * a half heads tall), no drawn faces, posture and gesture doing the telling. Each figure is a
 * few layers (the far limbs a shade darker, the near arm cut separately so its shadow
 * falls on the body), with a soft contact shadow where it stands. Clothing is cut in the same
 * tonal stocks as the scenes, with Indian dress (kurta, sari, dupatta, turban) where the story
 * is set in Punjab.
 *
 *   person(x, y, h, { face, pose, skin, hair, hairStyle, top, bottom, sleeves, kurta, sari,
 *                     dupatta, jacket, turban, beard, shoes, prop, propFill, wrap, shadow })
 *
 * x, y is where the feet stand (or, seated, where the feet rest); h is the standing height.
 * face: 1 looks right, -1 looks left (both in profile), 0 faces the viewer.
 * pose: stand, walk, point, hold, talk, reach, hips, carry, wave, sit, lean (profile), and
 * stand, talk, hold, wave, sit, hips (facing). A walking figure takes `phase` (0 to 1, one
 * stride) to animate; `wrap` is cut by default, far for people a long way off; `shadow: false`
 * drops the contact shadow (for someone seated on a chair, say).
 */
import { C, g, path, rect, circle, ellipse, poly, stroke, cut, far, mix, f, rng, uid } from "./kit.mjs";

/* Skin and hair, in the range a real room holds. */
export const SKIN = ["#EBCBAE", "#DCB08E", "#C8936B", "#A9744E", "#86573A", "#5E3B27"];
export const HAIR = ["#1E1713", "#2F221B", "#4A3528", "#6B5342", "#8B8075", "#B9B2A8"];
/* Cloth: the muted range the scenes already use, plus a few garments' worth of colour. */
export const CLOTH = {
  white: "#F3EEE4", cream: "#E8DFCC", sand: "#D3C3A4", stone: "#B9AB92", ash: "#8E8577",
  slate: "#5F6B7A", navy: "#2E3B52", ink: "#23283A", sage: "#6E8372", moss: "#4B5F50", olive: "#7E7B55",
  rust: "#A0583C", clay: "#B98160", mustard: "#C59A3F", plum: "#5F3A4E", wine: C.burgundy, teal: "#3E6B6E",
  rose: "#C9A0A0", lilac: "#9A8FAE", sky: "#9FB3C6",
};

const lim = (pts, w, colour) => stroke(`M${pts.map(([a, b]) => `${f(a)},${f(b)}`).join(" L")}`, colour, w);

/* The poses in profile: joints in units of h, x forward (the way the figure looks), y up from the feet. */
const PROFILE = {
  stand: { lean: 0, near: { knee: [0.005, 0.26], ankle: [0.01, 0.03], toe: [0.1, 0.01] }, farLeg: { knee: [-0.02, 0.26], ankle: [-0.03, 0.03], toe: [0.065, 0.01] },
    arm: { elbow: [0.015, 0.6], wrist: [0.02, 0.44] }, farArm: { elbow: [-0.012, 0.6], wrist: [-0.005, 0.44] } },
  walk: { lean: 4, near: { knee: [0.09, 0.27], ankle: [0.15, 0.03], toe: [0.24, 0.01] }, farLeg: { knee: [-0.06, 0.27], ankle: [-0.15, 0.04], toe: [-0.06, 0.015] },
    arm: { elbow: [-0.07, 0.62], wrist: [-0.11, 0.47] }, farArm: { elbow: [0.08, 0.62], wrist: [0.13, 0.5] } },
  point: { lean: 0, arm: { elbow: [0.1, 0.7], wrist: [0.22, 0.76], hand: "point" } },
  hold: { lean: 0, arm: { elbow: [0.05, 0.62], wrist: [0.13, 0.6] }, farArm: { elbow: [0.04, 0.62], wrist: [0.12, 0.59] } },
  talk: { lean: 0, arm: { elbow: [0.07, 0.64], wrist: [0.15, 0.68], hand: "open" } },
  reach: { lean: 2, arm: { elbow: [0.11, 0.74], wrist: [0.21, 0.84], hand: "open" } },
  hips: { lean: 0, arm: { elbow: [0.09, 0.62], wrist: [0.035, 0.5] }, farArm: { elbow: [-0.07, 0.62], wrist: [-0.02, 0.5] } },
  carry: { lean: 0, arm: { elbow: [0.02, 0.6], wrist: [0.03, 0.44], hand: "grip" } },
  wave: { lean: 0, farArm: { elbow: [0.03, 0.86], wrist: [0.1, 1.0], hand: "open" } },
  lean: { lean: -6, arm: { elbow: [0.03, 0.6], wrist: [0.06, 0.45] } },
  sit: { lean: -3, seated: true, hip: [0, 0.42], near: { knee: [0.28, 0.42], ankle: [0.3, 0.03], toe: [0.38, 0.01] }, farLeg: { knee: [0.25, 0.42], ankle: [0.27, 0.03], toe: [0.35, 0.01] },
    arm: { elbow: [0.1, 0.58], wrist: [0.25, 0.52] }, farArm: { elbow: [0.08, 0.58], wrist: [0.23, 0.52] } },
};
/* Facing the viewer: joints for the right-hand side (x positive); the left mirrors unless given. */
const FRONT = {
  stand: { legR: { knee: [0.05, 0.26], ankle: [0.055, 0.03] }, armR: { elbow: [0.13, 0.6], wrist: [0.12, 0.44] } },
  talk: { legR: { knee: [0.05, 0.26], ankle: [0.055, 0.03] }, armR: { elbow: [0.16, 0.62], wrist: [0.21, 0.71], hand: "open" }, armL: { elbow: [-0.13, 0.6], wrist: [-0.12, 0.44] } },
  hold: { legR: { knee: [0.05, 0.26], ankle: [0.055, 0.03] }, armR: { elbow: [0.14, 0.61], wrist: [0.06, 0.57] }, armL: { elbow: [-0.14, 0.61], wrist: [-0.06, 0.57] } },
  wave: { legR: { knee: [0.05, 0.26], ankle: [0.055, 0.03] }, armR: { elbow: [0.17, 0.78], wrist: [0.2, 0.96], hand: "open" }, armL: { elbow: [-0.13, 0.6], wrist: [-0.12, 0.44] } },
  hips: { legR: { knee: [0.05, 0.26], ankle: [0.055, 0.03] }, armR: { elbow: [0.19, 0.63], wrist: [0.1, 0.5] }, armL: { elbow: [-0.19, 0.63], wrist: [-0.1, 0.5] } },
  sit: { seated: true, hip: [0, 0.42], legR: { knee: [0.075, 0.36], ankle: [0.08, 0.03] }, armR: { elbow: [0.14, 0.58], wrist: [0.09, 0.5] } },
};

/**
 * One person. Returns markup; the figure is wrapped in `wrap` (cut by default, far for people a
 * long way off) and stands on a soft shadow unless `shadow` is false.
 */
export function person(x, y, h, o = {}) {
  const face = o.face ?? 1;
  return face === 0 ? facing(x, y, h, o) : profile(x, y, h, o, face);
}

const colours = (o) => ({
  skin: o.skin ?? SKIN[2], hair: o.hair ?? HAIR[1], top: o.top ?? CLOTH.slate, bottom: o.bottom ?? CLOTH.navy,
  shoes: o.shoes ?? CLOTH.ink, sleeves: o.sleeves ?? "long",
});

/**
 * A walk cycle for the profile figure: `p` from 0 to 1 is one full stride (both legs), at rest
 * joints match the walk pose; the feet lift as they swing forward, the arms swing opposite.
 */
export function walkCycle(p) {
  const th = 2 * Math.PI * p;
  const leg = (k) => {
    const ax = 0.15 * Math.sin(th + k), lift = 0.055 * Math.max(0, Math.cos(th + k)) * (Math.sin(th + k) < 0.95 ? 1 : 0.6);
    return { knee: [0.55 * ax + 0.035 + 0.5 * lift, 0.27 + 0.6 * lift], ankle: [ax, 0.03 + lift], toe: [ax + 0.09, 0.012 + lift * 0.8] };
  };
  const arm = (k) => ({ elbow: [-0.085 * Math.sin(th + k) + 0.005, 0.62], wrist: [-0.13 * Math.sin(th + k) + 0.01, 0.47 + 0.035 * Math.abs(Math.sin(th + k))] });
  return { lean: 4, near: leg(0), farLeg: leg(Math.PI), arm: arm(0), farArm: arm(Math.PI) };
}

function profile(x, y, h, o, face) {
  const P = { ...PROFILE.stand, ...(o.pose === "walk" && o.phase !== undefined ? walkCycle(o.phase) : PROFILE[o.pose ?? "stand"] ?? {}) };
  if (P.seated && !PROFILE[o.pose].near) Object.assign(P, PROFILE.sit);
  const { skin, hair, top, bottom, shoes, sleeves } = colours(o);
  const wrap = o.wrap ?? cut;
  const u = (p) => [x + p[0] * h, y - p[1] * h];
  const hip = u(P.hip ?? [0, 0.48]);
  const torsoLen = P.seated ? 0.31 : 0.32;
  const lean = (P.lean * Math.PI) / 180;
  const shoulder = [hip[0] + Math.sin(lean) * torsoLen * h, hip[1] - Math.cos(lean) * torsoLen * h];
  const neckTop = [shoulder[0] + Math.sin(lean) * 0.06 * h, shoulder[1] - Math.cos(lean) * 0.06 * h];
  const head = [neckTop[0] + Math.sin(lean) * 0.065 * h, neckTop[1] - Math.cos(lean) * 0.07 * h];
  const dark = (c) => mix(c, C.shadow, 0.22);
  const back = [], front = [];

  // Legs: the far one a shade darker; trousers, or skin below a skirt's hem.
  const leg = (L, colour, near) => {
    const k = u(L.knee), a = u(L.ankle), t = u(L.toe);
    const thigh = lim([hip, k], 0.09 * h, colour), shin = lim([k, a], 0.075 * h, colour);
    const foot = path(`M${f(a[0] - 0.035 * h)},${f(a[1] - 0.01 * h)} L${f(t[0])},${f(t[1] - 0.012 * h)} Q${f(t[0] + 0.01 * h)},${f(t[1] + 0.012 * h)} ${f(t[0] - 0.01 * h)},${f(t[1] + 0.012 * h)} L${f(a[0] - 0.03 * h)},${f(a[1] + 0.03 * h)} Z`, near ? shoes : dark(shoes));
    return g([thigh, shin, foot]);
  };
  if (!o.sari) {
    back.push(leg(P.farLeg, dark(bottom), false));
  }
  // The torso: shoulders to hips, the shape of the garment.
  const sw = 0.075 * h, hw = 0.07 * h, tilt = (deg) => `rotate(${f(deg)} ${f(hip[0])} ${f(hip[1])})`;
  const torsoPath = (hem, flare = 0) => `M${f(hip[0] - sw)},${f(hip[1] - torsoLen * h)} Q${f(hip[0] - sw * 1.1)},${f(hip[1] - torsoLen * h - 0.03 * h)} ${f(hip[0] - sw * 0.5)},${f(hip[1] - torsoLen * h - 0.045 * h)} L${f(hip[0] + sw * 0.55)},${f(hip[1] - torsoLen * h - 0.04 * h)} Q${f(hip[0] + sw * 1.15)},${f(hip[1] - torsoLen * h - 0.02 * h)} ${f(hip[0] + sw)},${f(hip[1] - torsoLen * h + 0.02 * h)} L${f(hip[0] + hw + flare)},${f(hip[1] + hem)} L${f(hip[0] - hw - flare)},${f(hip[1] + hem)} Z`;
  const body = [];
  if (o.sari) {
    // A sari: the blouse, the pleated skirt to the ground, the pallu over the far shoulder.
    body.push(path(torsoPath(0.02 * h), top, { transform: tilt(P.lean) }));
    const hem = P.seated ? 0.3 * h : 0.47 * h;
    body.push(path(`M${f(hip[0] - hw)},${f(hip[1] - 0.02 * h)} L${f(hip[0] + hw)},${f(hip[1] - 0.02 * h)} L${f(hip[0] + hw + 0.04 * h + (P.seated ? 0.22 * h : 0))},${f(hip[1] + hem)} L${f(hip[0] - hw - 0.05 * h)},${f(hip[1] + hem)} Z`, o.sari));
    for (let i = 1; i < 4; i++) body.push(stroke(`M${f(hip[0] - hw + (2 * hw * i) / 4)},${f(hip[1] + 0.02 * h)} L${f(hip[0] - hw - 0.04 * h + ((2 * hw + 0.09 * h) * i) / 4)},${f(hip[1] + hem)}`, dark(o.sari), 0.006 * h, { opacity: 0.5 }));
    body.push(path(`M${f(hip[0] + 0.03 * h)},${f(hip[1] - 0.04 * h)} Q${f(hip[0] - 0.01 * h)},${f(hip[1] - 0.2 * h)} ${f(hip[0] - 0.04 * h)},${f(hip[1] - torsoLen * h - 0.02 * h)} L${f(hip[0] - 0.09 * h)},${f(hip[1] - torsoLen * h + 0.01 * h)} Q${f(hip[0] - 0.1 * h)},${f(hip[1] - 0.12 * h)} ${f(hip[0] - 0.08 * h)},${f(hip[1] + 0.02 * h)} L${f(hip[0] - 0.03 * h)},${f(hip[1] + 0.02 * h)} Q${f(hip[0] - 0.02 * h)},${f(hip[1] - 0.12 * h)} ${f(hip[0] + 0.03 * h)},${f(hip[1] - 0.04 * h)} Z`, mix(o.sari, "#ffffff", 0.08), { transform: tilt(P.lean) }));
  } else if (o.kurta) {
    body.push(path(torsoPath(P.seated ? 0.06 * h : 0.2 * h, 0.02 * h), top, { transform: tilt(P.lean) }));
  } else {
    body.push(path(torsoPath(0.02 * h), top, { transform: tilt(P.lean) }));
    if (o.jacket) body.push(path(`M${f(hip[0] - sw)},${f(hip[1] - torsoLen * h + 0.01 * h)} L${f(hip[0] + sw * 0.3)},${f(hip[1] - torsoLen * h - 0.01 * h)} L${f(hip[0] + sw * 0.7)},${f(hip[1] - 0.14 * h)} L${f(hip[0] + hw * 0.9)},${f(hip[1] + 0.06 * h)} L${f(hip[0] - hw - 0.015 * h)},${f(hip[1] + 0.07 * h)} Z`, o.jacket, { transform: tilt(P.lean) }));
  }
  if (o.dupatta) body.push(path(`M${f(hip[0] + 0.04 * h)},${f(hip[1] - torsoLen * h + 0.02 * h)} Q${f(hip[0] - 0.02 * h)},${f(hip[1] - torsoLen * h - 0.05 * h)} ${f(hip[0] - 0.075 * h)},${f(hip[1] - torsoLen * h + 0.02 * h)} Q${f(hip[0] - 0.11 * h)},${f(hip[1] - 0.1 * h)} ${f(hip[0] - 0.09 * h)},${f(hip[1] + 0.08 * h)} L${f(hip[0] - 0.06 * h)},${f(hip[1] + 0.08 * h)} Q${f(hip[0] - 0.08 * h)},${f(hip[1] - 0.1 * h)} ${f(hip[0] - 0.045 * h)},${f(hip[1] - torsoLen * h + 0.04 * h)} Q${f(hip[0])},${f(hip[1] - torsoLen * h)} ${f(hip[0] + 0.04 * h)},${f(hip[1] - torsoLen * h + 0.02 * h)} Z`, o.dupatta, { transform: tilt(P.lean) }));

  // Arms: the far one behind the body, the near one in front; sleeves in the top's colour.
  const arm = (A, near) => {
    const s = [shoulder[0] + (near ? 0.005 : -0.01) * h, shoulder[1] + 0.03 * h], e = u(A.elbow), w = u(A.wrist);
    const sleeve = near ? top : dark(top), skinC = near ? skin : dark(skin);
    const bits = [lim([s, e], 0.06 * h, sleeve)];
    if (sleeves === "long") bits.push(lim([e, w], 0.052 * h, sleeve)); else bits.push(lim([e, w], 0.046 * h, skinC));
    const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const hx = w[0] + Math.cos(ang) * 0.035 * h, hy = w[1] + Math.sin(ang) * 0.035 * h;
    if (A.hand === "point") bits.push(lim([w, [w[0] + Math.cos(ang) * 0.075 * h, w[1] + Math.sin(ang) * 0.075 * h]], 0.022 * h, skinC), ellipse(hx - Math.cos(ang) * 0.01 * h, hy - Math.sin(ang) * 0.01 * h, 0.03 * h, 0.022 * h, skinC, { transform: `rotate(${f((ang * 180) / Math.PI)} ${f(hx)} ${f(hy)})` }));
    else bits.push(ellipse(hx, hy, 0.032 * h, 0.02 * h, skinC, { transform: `rotate(${f((ang * 180) / Math.PI)} ${f(hx)} ${f(hy)})` }));
    return { bits: g(bits), hand: [hx, hy], ang };
  };
  const farA = P.farArm ? arm(P.farArm, false) : null;
  if (farA) back.push(farA.bits);
  back.push(...body);
  if (!o.sari) front.push(leg(P.near, bottom, true));
  else front.push(path(`M${f(u(P.near.ankle)[0] - 0.02 * h)},${f(y - 0.03 * h)} L${f(u(P.near.toe)[0])},${f(y - 0.012 * h)} Q${f(u(P.near.toe)[0] + 0.01 * h)},${f(y + 0.01 * h)} ${f(u(P.near.toe)[0] - 0.01 * h)},${f(y + 0.012 * h)} L${f(u(P.near.ankle)[0] - 0.02 * h)},${f(y + 0.02 * h)} Z`, shoes));

  // The neck and the head: an oval with a brow and a nose, no features drawn.
  front.push(lim([[neckTop[0] - Math.sin(lean) * 0.07 * h, neckTop[1] + Math.cos(lean) * 0.07 * h], neckTop], 0.045 * h, skin));
  const hr = 0.058 * h, hry = 0.0675 * h, hx = head[0], hy = head[1];
  const headPath = `M${f(hx - hr * 0.95)},${f(hy + hry * 0.2)} C${f(hx - hr * 1.05)},${f(hy - hry * 0.7)} ${f(hx - hr * 0.5)},${f(hy - hry * 1.02)} ${f(hx + hr * 0.1)},${f(hy - hry)} C${f(hx + hr * 0.8)},${f(hy - hry * 0.98)} ${f(hx + hr * 1.02)},${f(hy - hry * 0.45)} ${f(hx + hr * 0.95)},${f(hy - hry * 0.08)} L${f(hx + hr * 1.2)},${f(hy + hry * 0.18)} L${f(hx + hr * 0.9)},${f(hy + hry * 0.3)} C${f(hx + hr * 0.85)},${f(hy + hry * 0.75)} ${f(hx + hr * 0.5)},${f(hy + hry * 1.02)} ${f(hx)},${f(hy + hry)} C${f(hx - hr * 0.7)},${f(hy + hry * 0.98)} ${f(hx - hr * 0.95)},${f(hy + hry * 0.7)} ${f(hx - hr * 0.95)},${f(hy + hry * 0.2)} Z`;
  // Hair behind the head (long hair, a bun, a ponytail), then the head, then the hair on it.
  const style = o.hairStyle ?? "short";
  if (style === "long") front.push(path(`M${f(hx - hr * 0.6)},${f(hy - hry * 0.9)} Q${f(hx - hr * 1.5)},${f(hy + hry * 0.6)} ${f(hx - hr * 1.3)},${f(hy + hry * 2.6)} L${f(hx - hr * 0.1)},${f(hy + hry * 2.4)} Q${f(hx - hr * 0.2)},${f(hy + hry * 1.2)} ${f(hx + hr * 0.3)},${f(hy + hry * 0.3)} Z`, hair));
  if (style === "bun") front.push(circle(hx - hr * 1.05, hy - hry * 0.25, hr * 0.42, hair));
  if (style === "tied") front.push(path(`M${f(hx - hr * 0.9)},${f(hy - hry * 0.3)} Q${f(hx - hr * 1.9)},${f(hy + hry * 0.4)} ${f(hx - hr * 1.5)},${f(hy + hry * 1.6)} L${f(hx - hr * 1.2)},${f(hy + hry * 1.5)} Q${f(hx - hr * 1.3)},${f(hy + hry * 0.5)} ${f(hx - hr * 0.8)},${f(hy + hry * 0.1)} Z`, hair));
  front.push(path(headPath, skin));
  if (style !== "bald" && !o.turban) front.push(path(`M${f(hx - hr * 1.0)},${f(hy + hry * 0.25)} C${f(hx - hr * 1.12)},${f(hy - hry * 0.75)} ${f(hx - hr * 0.5)},${f(hy - hry * 1.12)} ${f(hx + hr * 0.15)},${f(hy - hry * 1.08)} C${f(hx + hr * 0.75)},${f(hy - hry * 1.05)} ${f(hx + hr * 1.0)},${f(hy - hry * 0.7)} ${f(hx + hr * 0.92)},${f(hy - hry * 0.5)} C${f(hx + hr * 0.5)},${f(hy - hry * 0.62)} ${f(hx - hr * 0.1)},${f(hy - hry * 0.55)} ${f(hx - hr * 0.6)},${f(hy - hry * 0.2)} Q${f(hx - hr * 0.78)},${f(hy)} ${f(hx - hr * 1.0)},${f(hy + hry * 0.25)} Z`, hair));
  if (style === "bald") front.push(path(`M${f(hx - hr * 1.0)},${f(hy + hry * 0.25)} C${f(hx - hr * 1.05)},${f(hy - hry * 0.3)} ${f(hx - hr * 0.9)},${f(hy - hry * 0.55)} ${f(hx - hr * 0.7)},${f(hy - hry * 0.6)} L${f(hx - hr * 0.6)},${f(hy + hry * 0.2)} Z`, hair));
  if (o.turban) {
    const t = o.turban;
    front.push(path(`M${f(hx - hr * 1.2)},${f(hy + hry * 0.1)} C${f(hx - hr * 1.55)},${f(hy - hry * 1.2)} ${f(hx - hr * 0.6)},${f(hy - hry * 1.85)} ${f(hx + hr * 0.4)},${f(hy - hry * 1.7)} C${f(hx + hr * 1.25)},${f(hy - hry * 1.5)} ${f(hx + hr * 1.3)},${f(hy - hry * 0.7)} ${f(hx + hr * 1.05)},${f(hy - hry * 0.35)} C${f(hx + hr * 0.4)},${f(hy - hry * 0.55)} ${f(hx - hr * 0.5)},${f(hy - hry * 0.45)} ${f(hx - hr * 1.2)},${f(hy + hry * 0.1)} Z`, t));
    front.push(stroke(`M${f(hx - hr * 1.1)},${f(hy - hry * 0.6)} C${f(hx - hr * 0.3)},${f(hy - hry * 1.3)} ${f(hx + hr * 0.6)},${f(hy - hry * 1.25)} ${f(hx + hr * 1.12)},${f(hy - hry * 0.55)}`, dark(t), 0.009 * h, { opacity: 0.5 }));
    front.push(stroke(`M${f(hx - hr * 0.9)},${f(hy - hry * 1.15)} C${f(hx - hr * 0.1)},${f(hy - hry * 1.65)} ${f(hx + hr * 0.8)},${f(hy - hry * 1.45)} ${f(hx + hr * 1.15)},${f(hy - hry * 0.95)}`, dark(t), 0.009 * h, { opacity: 0.4 }));
  }
  if (o.beard) front.push(path(`M${f(hx + hr * 0.95)},${f(hy + hry * 0.28)} C${f(hx + hr * 0.9)},${f(hy + hry * 1.1)} ${f(hx + hr * 0.4)},${f(hy + hry * 1.5)} ${f(hx - hr * 0.3)},${f(hy + hry * 1.4)} C${f(hx - hr * 0.7)},${f(hy + hry * 1.2)} ${f(hx - hr * 0.95)},${f(hy + hry * 0.8)} ${f(hx - hr * 0.9)},${f(hy + hry * 0.3)} C${f(hx - hr * 0.5)},${f(hy + hry * 0.9)} ${f(hx + hr * 0.4)},${f(hy + hry * 0.9)} ${f(hx + hr * 0.95)},${f(hy + hry * 0.28)} Z`, o.beard));
  if (o.dupatta && o.headCover) front.push(path(`M${f(hx - hr * 1.15)},${f(hy + hry * 0.3)} C${f(hx - hr * 1.3)},${f(hy - hry * 1.0)} ${f(hx - hr * 0.3)},${f(hy - hry * 1.3)} ${f(hx + hr * 0.5)},${f(hy - hry * 1.15)} C${f(hx + hr * 0.95)},${f(hy - hry * 1.0)} ${f(hx + hr * 1.05)},${f(hy - hry * 0.6)} ${f(hx + hr * 0.9)},${f(hy - hry * 0.55)} C${f(hx + hr * 0.3)},${f(hy - hry * 0.75)} ${f(hx - hr * 0.5)},${f(hy - hry * 0.6)} ${f(hx - hr * 0.9)},${f(hy - hry * 0.2)} Z`, o.dupatta));

  // The near arm, cut apart so its shadow falls on the body, and whatever it holds.
  const near = arm(P.arm, true);
  const held = prop(o, near.hand, near.ang, h, y);
  const shadow = o.shadow === false ? "" : ground(x + (P.seated ? 0.16 * h : 0.06 * h), y + 0.01 * h, (P.seated ? 0.3 : 0.26) * h, 0.05 * h);
  // Mirrored first, filtered after: Chrome's lighting filters turn black inside a mirrored group.
  const mirror = (m) => (face === -1 ? g(m, { transform: `translate(${f(x)} 0) scale(-1 1) translate(${f(-x)} 0)` }) : m);
  const pieces = [mirror(g([...back, ...front])), mirror(g([near.bits, ...held]))];
  return g([shadow, g(pieces.map((m) => wrap(room(x, y, h) + m)), { class: "fig" }), dabs(x, y, h, pieces.join(""))]);
}

function facing(x, y, h, o) {
  const P = FRONT[o.pose ?? "stand"] ?? FRONT.stand;
  const { skin, hair, top, bottom, shoes, sleeves } = colours(o);
  const wrap = o.wrap ?? cut;
  const u = (p) => [x + p[0] * h, y - p[1] * h];
  const hipY = y - (P.hip ? P.hip[1] : 0.48) * h, torsoLen = P.seated ? 0.31 : 0.32;
  const shoulderY = hipY - torsoLen * h, neckTopY = shoulderY - 0.055 * h, headY = neckTopY - 0.07 * h;
  const dark = (c) => mix(c, C.shadow, 0.18);
  const back = [], front = [];
  const sw = 0.115 * h, hw = 0.095 * h;

  // Legs, side by side; feet as short ovals.
  const leg = (L, sign) => {
    const k = u([L.knee[0] * sign, L.knee[1]]), a = u([L.ankle[0] * sign, L.ankle[1]]);
    return g([lim([[x + sign * 0.045 * h, hipY], k], 0.085 * h, bottom), lim([k, a], 0.072 * h, bottom), ellipse(a[0] + sign * 0.005 * h, a[1] + 0.022 * h, 0.04 * h, 0.022 * h, shoes)]);
  };
  const legL = P.legL ?? P.legR;
  if (!o.sari) back.push(leg(legL, -1), leg(P.legR, 1));
  // Torso.
  const torso = `M${f(x - sw)},${f(shoulderY + 0.02 * h)} Q${f(x - sw)},${f(shoulderY - 0.02 * h)} ${f(x - sw + 0.03 * h)},${f(shoulderY - 0.025 * h)} L${f(x - 0.035 * h)},${f(shoulderY - 0.035 * h)} Q${f(x)},${f(shoulderY - 0.015 * h)} ${f(x + 0.035 * h)},${f(shoulderY - 0.035 * h)} L${f(x + sw - 0.03 * h)},${f(shoulderY - 0.025 * h)} Q${f(x + sw)},${f(shoulderY - 0.02 * h)} ${f(x + sw)},${f(shoulderY + 0.02 * h)} L${f(x + hw + (o.kurta && !P.seated ? 0.02 * h : 0))},${f(hipY + (o.sari ? 0.02 : o.kurta ? (P.seated ? 0.06 : 0.2) : 0.02) * h)} L${f(x - hw - (o.kurta && !P.seated ? 0.02 * h : 0))},${f(hipY + (o.sari ? 0.02 : o.kurta ? (P.seated ? 0.06 : 0.2) : 0.02) * h)} Z`;
  if (o.sari) {
    const hem = P.seated ? 0.3 * h : 0.47 * h;
    back.push(path(`M${f(x - hw)},${f(hipY - 0.02 * h)} L${f(x + hw)},${f(hipY - 0.02 * h)} L${f(x + hw + 0.06 * h)},${f(hipY + hem)} L${f(x - hw - 0.06 * h)},${f(hipY + hem)} Z`, o.sari));
    for (let i = 1; i < 5; i++) back.push(stroke(`M${f(x - hw + (2 * hw * i) / 5)},${f(hipY + 0.02 * h)} L${f(x - hw - 0.06 * h + ((2 * hw + 0.12 * h) * i) / 5)},${f(hipY + hem)}`, dark(o.sari), 0.006 * h, { opacity: 0.45 }));
    back.push(ellipse(x - 0.04 * h, y, 0.04 * h, 0.02 * h, shoes), ellipse(x + 0.04 * h, y, 0.04 * h, 0.02 * h, shoes));
  }
  back.push(path(torso, top));
  if (o.sari) back.push(path(`M${f(x + 0.06 * h)},${f(hipY + 0.02 * h)} Q${f(x + 0.02 * h)},${f(hipY - 0.15 * h)} ${f(x - 0.04 * h)},${f(shoulderY - 0.02 * h)} L${f(x - 0.1 * h)},${f(shoulderY - 0.01 * h)} Q${f(x - 0.09 * h)},${f(hipY - 0.1 * h)} ${f(x - 0.03 * h)},${f(hipY + 0.02 * h)} Z`, mix(o.sari, "#ffffff", 0.08)));
  if (o.jacket) back.push(path(`M${f(x - sw)},${f(shoulderY + 0.01 * h)} L${f(x - 0.03 * h)},${f(shoulderY - 0.03 * h)} L${f(x - 0.005 * h)},${f(hipY - 0.1 * h)} L${f(x - hw)},${f(hipY + 0.07 * h)} L${f(x - hw - 0.012 * h)},${f(hipY + 0.07 * h)} Z M${f(x + sw)},${f(shoulderY + 0.01 * h)} L${f(x + 0.03 * h)},${f(shoulderY - 0.03 * h)} L${f(x + 0.005 * h)},${f(hipY - 0.1 * h)} L${f(x + hw)},${f(hipY + 0.07 * h)} L${f(x + hw + 0.012 * h)},${f(hipY + 0.07 * h)} Z`, o.jacket));
  if (o.dupatta) back.push(path(`M${f(x - sw + 0.02 * h)},${f(shoulderY + 0.03 * h)} Q${f(x)},${f(shoulderY + 0.16 * h)} ${f(x + sw - 0.02 * h)},${f(shoulderY + 0.03 * h)} L${f(x + sw - 0.02 * h)},${f(shoulderY)} Q${f(x)},${f(shoulderY + 0.1 * h)} ${f(x - sw + 0.02 * h)},${f(shoulderY)} Z`, o.dupatta), path(`M${f(x - sw + 0.03 * h)},${f(shoulderY + 0.02 * h)} L${f(x - sw - 0.005 * h)},${f(hipY + 0.12 * h)} L${f(x - sw + 0.035 * h)},${f(hipY + 0.12 * h)} L${f(x - sw + 0.06 * h)},${f(shoulderY + 0.05 * h)} Z`, o.dupatta));

  // Arms.
  const arm = (A, sign) => {
    const s = [x + sign * (sw - 0.02 * h), shoulderY + 0.03 * h], e = u([A.elbow[0] * (A === P.armL ? 1 : sign), A.elbow[1]]), w = u([A.wrist[0] * (A === P.armL ? 1 : sign), A.wrist[1]]);
    const bits = [lim([s, e], 0.058 * h, top), sleeves === "long" ? lim([e, w], 0.05 * h, top) : lim([e, w], 0.044 * h, skin)];
    const ang = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const hx = w[0] + Math.cos(ang) * 0.032 * h, hy = w[1] + Math.sin(ang) * 0.032 * h;
    bits.push(ellipse(hx, hy, 0.03 * h, 0.02 * h, skin, { transform: `rotate(${f((ang * 180) / Math.PI)} ${f(hx)} ${f(hy)})` }));
    return { bits: g(bits), hand: [hx, hy], ang };
  };
  const armL = P.armL ? arm(P.armL, 1) : arm(P.armR, -1), armR = arm(P.armR, 1);

  // Neck and head; hair behind, then on.
  front.push(rect(x - 0.024 * h, neckTopY - 0.01 * h, 0.048 * h, 0.075 * h, skin));
  const hr = 0.063 * h, hry = 0.07 * h, hx = x, hy = headY;
  const style = o.hairStyle ?? "short";
  if (style === "long") front.push(path(`M${f(hx - hr * 1.05)},${f(hy - hry * 0.3)} Q${f(hx - hr * 1.45)},${f(hy + hry * 1.2)} ${f(hx - hr * 1.2)},${f(hy + hry * 2.5)} L${f(hx + hr * 1.2)},${f(hy + hry * 2.5)} Q${f(hx + hr * 1.45)},${f(hy + hry * 1.2)} ${f(hx + hr * 1.05)},${f(hy - hry * 0.3)} Z`, hair));
  if (style === "bun") front.push(circle(hx, hy - hry * 1.05, hr * 0.4, hair));
  front.push(path(`M${f(hx - hr)},${f(hy)} C${f(hx - hr)},${f(hy - hry * 1.35)} ${f(hx + hr)},${f(hy - hry * 1.35)} ${f(hx + hr)},${f(hy)} C${f(hx + hr)},${f(hy + hry * 0.75)} ${f(hx + hr * 0.5)},${f(hy + hry * 1.05)} ${f(hx)},${f(hy + hry)} C${f(hx - hr * 0.5)},${f(hy + hry * 1.05)} ${f(hx - hr)},${f(hy + hry * 0.75)} ${f(hx - hr)},${f(hy)} Z`, skin));
  if (style !== "bald" && !o.turban) front.push(path(`M${f(hx - hr * 1.05)},${f(hy + hry * 0.05)} C${f(hx - hr * 1.1)},${f(hy - hry * 1.3)} ${f(hx + hr * 1.1)},${f(hy - hry * 1.3)} ${f(hx + hr * 1.05)},${f(hy + hry * 0.05)} L${f(hx + hr * 0.95)},${f(hy + hry * 0.05)} C${f(hx + hr * 0.95)},${f(hy - hry * 0.6)} ${f(hx + hr * 0.3)},${f(hy - hry * 0.62)} ${f(hx - hr * 0.2)},${f(hy - hry * 0.52)} C${f(hx - hr * 0.7)},${f(hy - hry * 0.45)} ${f(hx - hr * 0.92)},${f(hy - hry * 0.4)} ${f(hx - hr * 0.95)},${f(hy + hry * 0.05)} Z`, hair));
  if (style === "bald") front.push(path(`M${f(hx - hr * 1.02)},${f(hy + hry * 0.1)} C${f(hx - hr * 1.02)},${f(hy - hry * 0.4)} ${f(hx - hr * 0.9)},${f(hy - hry * 0.55)} ${f(hx - hr * 0.75)},${f(hy - hry * 0.6)} L${f(hx - hr * 0.78)},${f(hy + hry * 0.1)} Z M${f(hx + hr * 1.02)},${f(hy + hry * 0.1)} C${f(hx + hr * 1.02)},${f(hy - hry * 0.4)} ${f(hx + hr * 0.9)},${f(hy - hry * 0.55)} ${f(hx + hr * 0.75)},${f(hy - hry * 0.6)} L${f(hx + hr * 0.78)},${f(hy + hry * 0.1)} Z`, hair));
  if (o.turban) front.push(path(`M${f(hx - hr * 1.25)},${f(hy + hry * 0.05)} C${f(hx - hr * 1.5)},${f(hy - hry * 1.5)} ${f(hx + hr * 1.5)},${f(hy - hry * 1.75)} ${f(hx + hr * 1.25)},${f(hy + hry * 0.05)} C${f(hx + hr * 0.6)},${f(hy - hry * 0.45)} ${f(hx - hr * 0.6)},${f(hy - hry * 0.45)} ${f(hx - hr * 1.25)},${f(hy + hry * 0.05)} Z`, o.turban), stroke(`M${f(hx - hr * 1.15)},${f(hy - hry * 0.5)} C${f(hx - hr * 0.3)},${f(hy - hry * 1.35)} ${f(hx + hr * 0.7)},${f(hy - hry * 1.3)} ${f(hx + hr * 1.2)},${f(hy - hry * 0.6)}`, dark(o.turban), 0.009 * h, { opacity: 0.5 }), stroke(`M${f(hx - hr * 0.95)},${f(hy - hry * 1.05)} C${f(hx - hr * 0.1)},${f(hy - hry * 1.7)} ${f(hx + hr * 0.9)},${f(hy - hry * 1.55)} ${f(hx + hr * 1.1)},${f(hy - hry * 1.0)}`, dark(o.turban), 0.009 * h, { opacity: 0.4 }));
  if (o.beard) front.push(path(`M${f(hx - hr * 0.95)},${f(hy + hry * 0.25)} C${f(hx - hr * 0.9)},${f(hy + hry * 1.2)} ${f(hx - hr * 0.4)},${f(hy + hry * 1.45)} ${f(hx)},${f(hy + hry * 1.45)} C${f(hx + hr * 0.4)},${f(hy + hry * 1.45)} ${f(hx + hr * 0.9)},${f(hy + hry * 1.2)} ${f(hx + hr * 0.95)},${f(hy + hry * 0.25)} C${f(hx + hr * 0.5)},${f(hy + hry * 0.85)} ${f(hx - hr * 0.5)},${f(hy + hry * 0.85)} ${f(hx - hr * 0.95)},${f(hy + hry * 0.25)} Z`, o.beard));
  if (o.dupatta && o.headCover) front.push(path(`M${f(hx - hr * 1.2)},${f(hy + hry * 0.4)} C${f(hx - hr * 1.35)},${f(hy - hry * 1.35)} ${f(hx + hr * 1.35)},${f(hy - hry * 1.35)} ${f(hx + hr * 1.2)},${f(hy + hry * 0.4)} L${f(hx + hr * 1.05)},${f(hy + hry * 0.4)} C${f(hx + hr * 1.05)},${f(hy - hry * 0.75)} ${f(hx - hr * 1.05)},${f(hy - hry * 0.75)} ${f(hx - hr * 1.05)},${f(hy + hry * 0.4)} Z`, o.dupatta));

  const heldR = prop(o, armR.hand, armR.ang, h, y);
  const shadow = o.shadow === false ? "" : ground(x + 0.05 * h, y + 0.01 * h, 0.27 * h, 0.05 * h);
  const pieces = [g([armL.bits, ...back, ...front]), g([armR.bits, ...heldR])];
  return g([shadow, g(pieces.map((m) => wrap(room(x, y, h) + m)), { class: "fig" }), dabs(x, y, h, pieces.join(""))]);
}

/**
 * The shadow a figure leaves on the ground: an ellipse a little to the lower right of the feet,
 * darkest under them and fading to nothing at its rim. A gradient and not a blur, so it is as soft
 * for a small figure far off as for a large one near, and no filter's box can cut it square.
 */
function ground(cx, cy, rx, ry) {
  const id = uid("gs"), stop = (at, op) => `<stop offset="${at}" stop-color="${C.shadow}" stop-opacity="${op}"/>`;
  return `<radialGradient id="${id}">${stop(0, 0.38)}${stop(0.45, 0.24)}${stop(0.8, 0.06)}${stop(1, 0)}</radialGradient>` + ellipse(cx, cy, rx, ry, `url(#${id})`);
}

/**
 * Room for a figure's shadow. A filter works inside a box measured from the piece it is on, and a
 * person is narrow: without this unpainted rectangle around them the soft shadow is cut off square
 * a little way from the body, and shows as a faint box on pale ground.
 */
const room = (x, y, h) => rect(x - 0.6 * h, y - 1.15 * h, 1.2 * h, 1.4 * h, "none");

/**
 * A figure's own brushwork. The frame's strokes are broader than a face, so `render.mjs` holds them
 * back over people (it finds them by the `fig` class) and each figure is given these instead: small
 * dabs laid down the length of the body, each a grey a little above or below mid-grey, blended in
 * overlay and lit like the frame's strokes, and kept to the figure by its own silhouette. They are
 * kept off the head, where one would read as a hand to the face, seeded by where the figure is drawn, and a film moves its walkers from outside, so the dabs
 * travel with them. Figures too small for a dab to be more than a pixel go without.
 */
function dabs(x, y, h, silhouette) {
  if (h < 90) return "";
  const r = rng(Math.round(x * 7 + y * 13 + h * 3) + 11), id = uid("fig"), gauss = () => (r() + r() + r() - 1.5) * 2;
  const x0 = x - 0.55 * h, y0 = y - 1.12 * h, W = 1.1 * h, H = 1.16 * h, marks = [];
  for (let i = 0; i < 320; i++) {
    const cx = x0 + r() * W, cy = y0 + (0.31 + 0.69 * r()) * H, L = (0.05 + 0.06 * r()) * h, t = (0.02 + 0.02 * r()) * h, v = Math.round(128 + gauss() * 18);
    marks.push(`<rect x="${f(cx - t / 2)}" y="${f(cy - L / 2)}" width="${f(t)}" height="${f(L)}" rx="${f(t / 2)}" fill="rgb(${v},${v},${v})" transform="rotate(${f((r() - 0.5) * 44)} ${f(cx)} ${f(cy)})"/>`);
  }
  // The side away from the light, and the legs, fall into a cool shade.
  const shade = `<linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="${f(x - 0.1 * h)}" y1="${f(y - 0.95 * h)}" x2="${f(x + 0.2 * h)}" y2="${f(y - 0.55 * h)}"><stop offset="0" stop-color="#FFF1D6"/><stop offset=".35" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C8C1BE"/></linearGradient>`;
  return `<mask id="${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}">${silhouette}</mask>` + shade +
    `<g class="dabs" mask="url(#${id})" style="mix-blend-mode:multiply"><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" fill="url(#${id}s)"/></g>` +
    `<g class="dabs" mask="url(#${id})" style="mix-blend-mode:overlay" opacity=".55"><g filter="url(#relief)"><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}" fill="#808080"/>${marks.join("")}</g></g>`;
}

/** What a hand holds: papers, a book, a folder, a bag, a stick, a cup. */
function prop(o, [hx, hy], ang, h, y) {
  if (!o.prop) return [];
  const fill = o.propFill ?? C.stock[0], out = [];
  const deg = (ang * 180) / Math.PI;
  if (o.prop === "papers") out.push(g([rect(hx - 0.02 * h, hy - 0.07 * h, 0.075 * h, 0.095 * h, fill), ...[0.2, 0.4, 0.6].map((t) => rect(hx - 0.008 * h, hy - 0.07 * h + t * 0.095 * h, 0.05 * h, 0.004 * h, C.stock[3]))], { transform: `rotate(${f(deg + 80)} ${f(hx)} ${f(hy)})` }));
  if (o.prop === "book") out.push(g([rect(hx - 0.025 * h, hy - 0.055 * h, 0.08 * h, 0.11 * h, fill), rect(hx - 0.025 * h, hy - 0.055 * h, 0.012 * h, 0.11 * h, mix(fill, C.shadow, 0.25))], { transform: `rotate(${f(deg + 80)} ${f(hx)} ${f(hy)})` }));
  if (o.prop === "folder") out.push(g([rect(hx - 0.025 * h, hy - 0.065 * h, 0.09 * h, 0.12 * h, fill, { rx: 0.004 * h }), rect(hx - 0.025 * h, hy - 0.07 * h, 0.035 * h, 0.012 * h, fill)], { transform: `rotate(${f(deg + 80)} ${f(hx)} ${f(hy)})` }));
  if (o.prop === "bag") out.push(stroke(`M${f(hx)},${f(hy)} L${f(hx)},${f(hy + 0.05 * h)}`, mix(fill, C.shadow, 0.3), 0.008 * h), rect(hx - 0.05 * h, hy + 0.05 * h, 0.1 * h, 0.09 * h, fill, { rx: 0.008 * h }));
  if (o.prop === "stick") out.push(stroke(`M${f(hx + 0.01 * h)},${f(hy - 0.02 * h)} L${f(hx + 0.03 * h)},${f(y)}`, C.wood[3], 0.012 * h));
  if (o.prop === "cup") out.push(path(`M${f(hx - 0.02 * h)},${f(hy - 0.03 * h)} L${f(hx + 0.03 * h)},${f(hy - 0.03 * h)} L${f(hx + 0.025 * h)},${f(hy + 0.015 * h)} L${f(hx - 0.015 * h)},${f(hy + 0.015 * h)} Z`, fill));
  if (o.prop === "phone") out.push(rect(hx - 0.012 * h, hy - 0.03 * h, 0.03 * h, 0.055 * h, C.night[2], { rx: 0.004 * h, transform: `rotate(${f(deg + 70)} ${f(hx)} ${f(hy)})` }));
  return out;
}

/** A group of people in conversation, laid out along a baseline; each entry is person() options with its own x offset. */
export const group = (x, y, h, list) => g(list.map(([dx, o]) => person(x + dx * h, y, h, o)));

export { far as farWrap };
