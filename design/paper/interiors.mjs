/**
 * The indoor scenes: the dining room with its locked door and the same room with the door open
 * (KARM), the long table with the covered dish (About), the two armchairs by the window (Home's
 * closing), the two chairs and the lamp (Practice's closing), and the KARM
 * intro: an open book on a desk whose pages rise into a road (the film's frames, by `t`).
 * The dining room has its guests: four seated along the far side of the laid table, waiting while
 * the door is locked, and once it is open two more coming in through the doorway. The other rooms
 * are empty; their chairs, the laid table and the lit lamp say people are expected.
 */
import { C, rng, g, path, rect, circle, ellipse, poly, line, stroke, rrect, cut, raised, far, laid, flat, wash, T, f, mix, ease, span,
  sky, hills, mound, cloud, sun, road, sampleSpline, tree, chair, sideChair, armchair, roundTable, teapot, cup, pendant, tableLamp, door, archWindow, sashWindow,
  plant, openBook, book, bookRow, sheet, plate, cloche, candle, framedPicture, seedling, haze } from "./kit.mjs";
import { person, SKIN, HAIR, CLOTH } from "./figures.mjs";

/** Steam: three soft threads rising from (x, y). */
export const steam = (x, y, h) => g([-1, 0, 1].map((k) => stroke(`M${f(x + k * h * 0.3)},${f(y)} c${f(h * 0.2)},${f(-h * 0.3)} ${f(-h * 0.2)},${f(-h * 0.6)} ${f(k * h * 0.08)},${f(-h)}`, "#ffffff", h * 0.1, { opacity: 0.55, filter: "url(#blur2)" })));

/** A wine glass. */
export const glass = (x, y, s, fill = C.cool[1]) => cut(g([rect(x - s * 0.04, y - s * 0.5, s * 0.08, s * 0.4, fill), ellipse(x, y, s * 0.26, s * 0.05, fill),
  path(`M${f(x - s * 0.3)},${f(y - s * 1.2)} C${f(x - s * 0.32)},${f(y - s * 0.6)} ${f(x + s * 0.32)},${f(y - s * 0.6)} ${f(x + s * 0.3)},${f(y - s * 1.2)} Z`, fill)]));

/* ------------------------------------------------------------------ the dining room and its door */

/**
 * A floor of boards running toward us from the back wall at `floorY`: seventeen a side, each its own
 * quad converging on a vanishing point a little above the floor line, in two close tones that
 * alternate, a darker seam between them and butt joints staggered down their lengths.
 */
export function floorboards(W, H, floorY, { floor = C.wood[1], plank = C.wood[2] } = {}) {
  const out = [rect(-W, floorY, 3 * W, 2 * H, floor)];
  const vx = W / 2, vy = floorY - 0.3 * (H - floorY), nearY = H + 300, d = W * 0.034, side = 17;
  // Where a board edge that meets the floor line at x reaches a depth y on the screen.
  const across = (x, y) => vx + (x - vx) * ((y - vy) / (floorY - vy));
  // Depth 0 is the back wall, 1 the foot of the frame; the screen compresses the far end.
  const deep = (z) => vy + (floorY - vy) / (1 - z * (1 - (floorY - vy) / (nearY - vy)));
  const seam = mix(plank, C.shadow, 0.3), tones = [mix(plank, floor, 0.35), mix(plank, floor, 0.55)];
  const r = rng(Math.round(W + floorY));
  for (let k = -side; k < side; k++) {
    const x0 = vx + k * d, x1 = x0 + d, tone = mix(tones[(k + side) % 2], floor, r() * 0.35);
    out.push(poly([[x0, floorY], [x1, floorY], [across(x1, nearY), nearY], [across(x0, nearY), nearY]], tone));
    out.push(line(x0, floorY, across(x0, nearY), nearY, seam, 1.5, { opacity: 0.5 }));
    // One or two butt joints down each board, staggered against its neighbours'.
    for (let j = 0; j < 2; j++) {
      const z = Math.min(0.94, Math.max(0.06, (j + 0.5 + (r() - 0.5) * 0.7) / 2)), y = deep(z);
      if (j === 1 && r() < 0.35) continue;
      out.push(line(across(x0, y), y, across(x1, y), y, seam, 1.5, { opacity: 0.45 }));
    }
  }
  out.push(line(vx + side * d, floorY, across(vx + side * d, nearY), nearY, seam, 1.5, { opacity: 0.5 }));
  return out;
}

/** The room's walls and floor: warm stock above a dado rail, floorboards below, a rug. */
function room(W, H, floorY, { wallTop = C.warm[0], wallLow = C.stock[2], rail = C.stock[0], floor = C.wood[1], plank = C.wood[2], rug } = {}) {
  const back = [rect(-W, -2 * H, 3 * W, 2 * H + floorY, wallTop)];
  back.push(rect(-W, floorY * 0.62, 3 * W, floorY * 0.38, wallLow));
  back.push(cut(rect(-W, floorY * 0.62 - 10, 3 * W, 16, rail)));
  back.push(...floorboards(W, H, floorY, { floor, plank }));
  back.push(cut(rect(-W, floorY - 8, 3 * W, 14, rail)));
  if (rug) back.push(cut(poly(rug.pts, rug.fill)), flat(poly(rug.pts.map(([x, y], i) => [x + (i < 2 ? (i ? -1 : 1) : i === 2 ? -1 : 1) * 26, y + (i < 2 ? -18 : 18)]), mix(rug.fill, C.shadow, 0.08))));
  return back;
}

function diningRoom({ open = false, phone = false } = {}) {
  const W = 2000, H = 1200, floorY = 720;
  const back = room(W, H, floorY, { rug: { pts: [[300, 1000], [1700, 1000], [1560, 760], [440, 760]], fill: C.cool[1] } });
  // Two pictures either side of the door (the phone's crop would slice them, so it goes without), a console with books.
  if (!phone) for (const x of [470, 1530]) back.push(framedPicture(x, 330, 190, 140, x));
  // The console and its plant step in a little on phones so the crop does not slice them.
  const kx = phone ? -70 : 0;
  back.push(cut(g([rect(1430 + kx, 560, 200, 14, C.wood[2]), rect(1440 + kx, 574, 10, 140, C.wood[2]), rect(1610 + kx, 574, 10, 140, C.wood[2])])), bookRow(1450 + kx, 560, 110, 60, [C.cool[4], C.green[5], C.burgundy, C.warm[4]], 7));
  back.push(plant(1595 + kx, 560, 60, C.stock[3], C.green[4]));
  // The door at the back: burgundy and padlocked, or open on the morning with a path leading away.
  const dx = 885, dw = 230, dy = 220, dh = 500;
  // Hills and the road are all the view: a tree in the opening stood at the arrivals' hips.
  const outside = [
    sky(2000, 1200, 560, C.cool[1], "#F6E7CF"),
    hills({ W: 700, y: 560, amp: 16, fill: C.green[1], seed: 4, bottom: 900, n: 4 }).replace("<path", `<path transform="translate(650 0)"`),
    road([[1000, 740], [1050, 650], [980, 600], [1010, 556]], 120, 14, C.stock[1], { wrap: g }),
  ];
  back.push(door(dx, dy, dw, dh, { locked: !open, frame: C.stock[0], light: "#F6E7CF", outside, lockX: 0.68, lockY: 0.5 }));
  if (open) back.push(poly([[dx + 6, floorY - 4], [dx + dw - 6, floorY - 4], [dx + dw + 300, H + 60], [dx - 300, H + 60]], "#FFF1D6", { opacity: 0.55, filter: "url(#soft)" }));

  // The guests already seated along the far side, the whole table turned in on the door between
  // them: an older man in a dark jacket and the woman beside him both looking right, a woman in
  // a sari and a bearded man in a turban at the far end both looking left, hands resting on the
  // cloth beside their glasses. The inner pair sit clear of the door frame, far enough from the
  // middle that no hand lands on the covered dish. Drawn after the chairs and before the table
  // so the cloth takes their legs; the same four in the same seats in both rooms, so the
  // cross-fade opens the door and nothing else moves. Each is [x, h, options]: the kit seats a
  // figure's hips 0.42 h above its feet, so the feet go 0.42 h below the chair's seat (y 748).
  const seatY = 748;
  const guests = [
    [600, 314, { face: 1, skin: SKIN[1], hair: HAIR[4], hairStyle: "short", top: CLOTH.white, jacket: CLOTH.ink, bottom: CLOTH.ash }],
    [780, 300, { face: 1, skin: SKIN[2], hair: HAIR[1], hairStyle: "tied", top: CLOTH.slate, bottom: CLOTH.ink, prop: "cup", propFill: C.cool[1] }],
    [1220, 306, { face: -1, skin: SKIN[3], hair: HAIR[0], hairStyle: "bun", sari: CLOTH.plum, top: CLOTH.sand, prop: "papers" }],
    [1400, 322, { face: -1, skin: SKIN[3], turban: CLOTH.navy, beard: HAIR[1], kurta: true, top: CLOTH.cream, bottom: CLOTH.sand }],
  ];
  const chairs = guests.map(([x]) => chair(x, 900, 330, C.wood[2], C.cool[3]));
  const seated = guests.map(([x, h, o]) => person(x, seatY + 0.42 * h, h, { pose: "sit", shadow: false, ...o }));
  // Once the door is open, two more guests in the doorway. The room is a shallow stage (the far
  // chairs all but touch the wall), so the eye puts the threshold at the seated guests' depth
  // and an adult there stands 280 to 300, filling the arch the way a person fills a doorway.
  // A man a step inside with a hand raised to the room, his dark top reading against the
  // daylight, and behind him on the threshold a woman with a bag, turned his way; both vanish
  // behind the big cloche from the knees down, so no feet show above the table.
  const arriving = !open ? [] : [
    person(958, 730, 282, { face: 1, pose: "carry", prop: "bag", propFill: CLOTH.clay, skin: SKIN[2], hair: HAIR[1], hairStyle: "long", kurta: true, top: CLOTH.rust, bottom: CLOTH.cream, dupatta: CLOTH.sand }),
    person(1034, 762, 300, { face: 0, pose: "wave", skin: SKIN[4], hair: HAIR[0], hairStyle: "short", top: CLOTH.navy, bottom: CLOTH.stone }),
  ];
  const table = [];
  const ty = 766;
  // The cloth's shadow on the floor under its front edge, drawn out to the lower right, away from the key light.
  table.push(poly([[478, 892], [1536, 892], [1604, 948], [552, 948]], C.shadow, { opacity: 0.2, filter: "url(#soft)" }));
  // Three folds fall down the cloth's front drop, from the table's edge, each a shade darker than the cloth.
  const fold = (x, lean) => stroke(`M${f(x)},${ty} C${f(x + lean * 0.3)},${f(ty + 50)} ${f(x + lean)},${f(ty + 80)} ${f(x + lean * 1.2)},${f(ty + 118)}`, mix(C.stock[0], C.shadow, 0.12), 2);
  table.push(cut(g([rect(500, 900, 26, 120, C.wood[2]), rect(1474, 900, 26, 120, C.wood[2]),
    rect(470, 740, 1060, 26, C.stock[0]),
    path(`M470,766 L1530,766 L1530,880 ${Array.from({ length: 14 }, (_, i) => `Q${f(1530 - (i + 0.5) * 75.7)},${i % 2 ? 906 : 898} ${f(1530 - (i + 1) * 75.7)},890`).join(" ")} Z`, C.stock[0]),
    fold(640, 8), fold(1160, -6), fold(1392, 7),
    rect(930, 740, 140, 150, C.cool[2], { opacity: 0.8 })])));
  // Place settings along the far edge, each glass on the side its guest faces, by the resting
  // hand; the covered dish in the middle on the runner; a candle at each end, out past the end
  // guests' glasses.
  for (const [x, , o] of guests) table.push(plate(x, ty - 12, 44), glass(x + 58 * o.face, ty - 16, 44));
  table.push(cloche(1000, ty - 10, 78));
  table.push(candle(510, ty - 8, 90, open), candle(1490, ty - 8, 90, open));
  // The pendant hangs above the doorway's heads and clear of the padlock.
  table.push(pendant(1000, -260, 560, 74, true, 0.95));
  // Two chairs close to us, seen from behind, framing the room.
  const near = phone ? [560, 1440] : [250, 1750];
  const fore = g(near.map((x) => chair(x, 1330, 560, C.wood[4], C.cool[3])));
  return {
    W, H,
    phone: [400, -80, 1200, 1350],
    brush: { horizon: floorY },
    parts: [{ id: "wall", body: back.join("") }, { id: "table", body: [...arriving, ...chairs, ...seated, ...table].join("") }, { id: "chair", body: fore }],
  };
}

export const doorClosed = (o = {}) => diningRoom({ ...o, open: false });
export const doorOpen = (o = {}) => diningRoom({ ...o, open: true });

/* ------------------------------------------------------------------ About: the covered dish, the empty chairs */

export function dishes() {
  const W = 1800, H = 1000, floorY = 560, vx = 900;
  const back = room(W, H, floorY, { wallTop: C.stock[1], wallLow: C.stock[3], floor: C.wood[1], plank: C.wood[2] });
  // Two arched windows on the back wall, the same morning in both, and the wall plain between them for the lamp.
  const ww = 220, wy = 110, wh = 290;
  for (const [k, wx] of [[0, 380], [1, 1200]]) {
    const view = (o) => hills({ W: 240, bottom: 900, n: 4, ...o }).replace("<path", `<path transform="translate(${wx} 0)"`);
    back.push(`<clipPath id="small${k}"><path d="M${wx},${wy + wh} L${wx},${wy + ww / 2} A${ww / 2},${ww / 2} 0 0 1 ${wx + ww},${wy + ww / 2} L${wx + ww},${wy + wh} Z"/></clipPath>`);
    back.push(g([sky(600, 600, wy + 200, C.cool[1], "#F6E7CF").replace(/<rect/g, `<rect transform="translate(${wx} 0)"`), cloud(wx + 130 - 50 * k, wy + 90, 16),
      view({ y: wy + 210, amp: 10, fill: C.cool[2], seed: 2 + k }), view({ y: wy + 240, amp: 8, fill: C.green[2], seed: 5 + k }),
      tree(wx + (k ? 160 : 60), wy + 246, 52, C.green[3], C.wood[3], { wrap: far })], { "clip-path": `url(#small${k})` }));
    back.push(archWindow(wx, wy, ww, wh, C.stock[0], "none"));
  }
  back.push(plant(1060, 548, 56, C.stock[3], C.green[4]), plant(740, 548, 48, C.stock[3], C.green[3]));

  // The long table in one-point perspective, eight empty chairs along it.
  const farY = 610, nearY = 960, fl = 790, fr = 1010, nl = 470, nr = 1330;
  const at = (side, t) => [side < 0 ? nl + (fl - nl) * t : nr + (fr - nr) * t, nearY + (farY - nearY) * t];
  const tableBits = [], chairs = [];
  for (const t of [0.86, 0.62, 0.38, 0.12]) for (const side of [-1, 1]) {
    const [x, y] = at(side, t), s = 1 - 0.62 * t;
    chairs.push({ t, body: sideChair(x + side * 60 * s, y + 150 * s, 330 * s, C.wood[4], C.cool[3], -side) });
  }
  tableBits.push(...chairs.filter((c) => c.t > 0.5).map((c) => c.body));
  tableBits.push(cut(g([
    poly([[fl, farY], [fr, farY], [nr, nearY], [nl, nearY]], C.stock[0]),
    poly([[nl, nearY], [nr, nearY], [nr, nearY + 90], [nl, nearY + 90]], C.stock[1]),
    poly([[fl, farY], [nl, nearY], [nl, nearY + 90], [fl, farY + 40]], C.stock[2]),
    poly([[fr, farY], [nr, nearY], [nr, nearY + 90], [fr, farY + 40]], C.stock[2]),
    poly([[vx - 34, farY], [vx + 34, farY], [vx + 90, nearY], [vx - 90, nearY]], C.cool[1], { opacity: 0.9 }),
  ])));
  for (const t of [0.86, 0.62, 0.38, 0.12]) for (const side of [-1, 1]) {
    const [x, y] = at(side, t), s = 1 - 0.62 * t;
    tableBits.push(plate(x - side * 70 * s, y - 8 * s, 46 * s), glass(x - side * 20 * s, y - 14 * s, 40 * s));
  }
  tableBits.push(...chairs.filter((c) => c.t <= 0.5).map((c) => c.body));

  // The domed dish in the middle, still covered; the lamp above it.
  const dx = vx, dy = 772;
  const dish = [plate(dx, dy, 120, C.cool[1]), cloche(dx, dy - 4, 104, C.cool[0]), pendant(dx, -200, 640, 80, true)];
  return {
    W, H,
    phone: [330, -200, 1140, 1267],
    brush: { horizon: floorY },
    parts: [{ id: "wall", body: back.join("") }, { id: "table", body: tableBits.join("") }, { id: "dish", body: dish.join("") }],
  };
}

/* ------------------------------------------------------------------ Home's closing: two armchairs by the window */

export function closingChairs({ phone = false } = {}) {
  const W = 1800, H = 1000, floorY = 640;
  const back = room(W, H, floorY, { wallTop: C.warm[0], wallLow: C.stock[2], floor: C.wood[1], plank: C.wood[2], rug: { pts: [[380, 940], [1420, 940], [1300, 700], [500, 700]], fill: C.green[1] } });
  // A tall arched window, the morning outside; its light falls across the floor.
  const wx = 700, ww = 400, wy = 90, wh = 480;
  back.push(`<clipPath id="win"><path d="M${wx},${wy + wh} L${wx},${wy + ww / 2} A${ww / 2},${ww / 2} 0 0 1 ${wx + ww},${wy + ww / 2} L${wx + ww},${wy + wh} Z"/></clipPath>`);
  back.push(g([sky(1800, 1000, wy + 330, C.cool[1], "#F6E7CF"), sun(wx + 290, wy + 200, 46), laid(cloud(wx + 110, wy + 120, 22)),
    laid(hills({ W: 420, y: wy + 360, amp: 14, fill: C.cool[2], seed: 2, bottom: 900, n: 4 }).replace("<path", `<path transform="translate(${wx - 10} 0)"`)),
    laid(hills({ W: 420, y: wy + 410, amp: 12, fill: C.green[2], seed: 5, bottom: 900, n: 4 }).replace("<path", `<path transform="translate(${wx - 10} 0)"`)),
    tree(wx + 90, wy + 412, 70, C.green[3], C.wood[3], { wrap: far })], { "clip-path": "url(#win)" }));
  back.push(archWindow(wx, wy, ww, wh, C.stock[0], "none"));
  back.push(poly([[wx + 20, floorY], [wx + ww - 20, floorY], [wx + ww + 260, H + 40], [wx - 260, H + 40]], "#FFF1D6", { opacity: 0.4, filter: "url(#soft)" }));
  // Curtains either side.
  for (const [x, dir] of [[wx - 70, 1], [wx + ww + 70, -1]]) back.push(cut(path(`M${f(x)},${f(wy - 30)} L${f(x + dir * 90)},${f(wy - 30)} L${f(x + dir * 60)},${f(floorY - 10)} L${f(x - dir * 20)},${f(floorY - 10)} Z`, C.green[1])));
  back.push(cut(rect(wx - 90, wy - 40, ww + 180, 14, C.wood[3])));
  back.push(bookRow(180, 520, 300, 80, [C.cool[4], C.green[5], C.burgundy, C.warm[4], C.cool[5]], 9), cut(g([rect(160, 520, 340, 12, C.wood[2]), rect(170, 532, 10, 108, C.wood[2]), rect(480, 532, 10, 108, C.wood[2])])));
  back.push(plant(1420, 632, 110, C.stock[3], C.green[4]));
  const chairs = [armchair(460, 880, 300, C.cool[3], C.cool[2], 1), armchair(1340, 880, 300, C.green[4], C.green[2], -1)];
  const table = [roundTable(900, 790, 260, C.wood[1], C.wood[3]), teapot(880, 782, 56, C.cool[1], C.cool[2]), cup(960, 786, 34, C.cool[1]), cup(820, 790, 34, C.cool[1]), steam(880, 740, 60)];
  table.push(book(930, 760, 70, 16, C.burgundy));
  return {
    W, H,
    phone: [360, -200, 1080, 1200],
    brush: { horizon: floorY },
    parts: [{ id: "wall", body: back.join("") }, { id: "chairs", body: chairs.join("") }, { id: "table", body: table.join("") }],
  };
}

/* ------------------------------------------------------------------ Practice's closing: two chairs and a lamp */

export function letsTalk({ phone = false } = {}) {
  const W = 1800, H = 1000, floorY = 640;
  const back = room(W, H, floorY, { wallTop: C.stock[1], wallLow: C.stock[3], floor: C.wood[1], plank: C.wood[2], rug: { pts: [[420, 930], [1380, 930], [1280, 720], [520, 720]], fill: C.warm[1] } });
    for (const x of [390, 1410]) back.push(`<clipPath id="lw${x}"><rect x="${x - 130}" y="130" width="260" height="400"/></clipPath>`, g([rect(x - 130, 130, 260, 400, "#F3E6D0"), laid(hills({ W: 260, y: 400, amp: 12, fill: C.cool[2], seed: x, bottom: 530, n: 4 }).replace("<path", `<path transform="translate(${x - 130} 0)"`)), laid(hills({ W: 260, y: 450, amp: 10, fill: C.green[1], seed: x + 1, bottom: 530, n: 4 }).replace("<path", `<path transform="translate(${x - 130} 0)"`))], { "clip-path": `url(#lw${x})` }));
  back.push(sashWindow(260, 130, 260, 400, C.stock[0], "none"), sashWindow(1280, 130, 260, 400, C.stock[0], "none"));
  back.push(framedPicture(900, 300, 220, 160, 4));
  back.push(plant(1620, 632, 100, C.stock[3], C.green[4]));
  const chairs = [sideChair(560, 900, 330, C.wood[4], C.green[3], 1), sideChair(1240, 900, 330, C.wood[4], C.cool[3], -1)];
  const table = [roundTable(900, 800, 200, C.wood[1], C.wood[3]), tableLamp(900, 790, 90), cup(830, 800, 30, C.cool[1]), sheet(930, 785, 70, 46, 8, { lines: 4 })];
  return {
    W, H,
    phone: [360, -200, 1080, 1200],
    brush: { horizon: floorY },
    parts: [{ id: "wall", body: back.join("") }, { id: "chairs", body: chairs.join("") }, { id: "lamp", body: table.join("") }],
  };
}

/* ------------------------------------------------------------------ KARM intro: a book whose pages rise into a road */

/**
 * An open book on a desk; as the film runs (`t` from 0 to 1) paper hills fold up off its pages,
 * a road unrolls from the gutter to the horizon, trees and clouds rise, the sun comes up and
 * the camera eases in. At 1, the default, it is the finished still; at 0 the film's first frame.
 */
export function introBook({ t = 1 } = {}) {
  const W = 1920, H = 1080, cx = 960;
  const sp = (a, b) => span(t, a, b);
  const spring = (u) => 1 + 2.53 * (u - 1) ** 3 + 1.53 * (u - 1) ** 2;
  const rise = (body, u, baseY) => (u <= 0 ? "" : u >= 1 ? body : g(body, { transform: `translate(0 ${f(baseY)}) scale(1 ${spring(u).toFixed(3)}) translate(0 ${f(-baseY)})` }));
  const push = ease(t), cam = (k) => T.scale(+(1 + 0.05 * k * push).toFixed(5), cx, 560);

  const back = [sky(W, H, 520, C.cool[1], "#F6E7CF"), sun(cx + 240, 440 + 70 * (1 - ease(sp(0, 0.8))), 70, { halo: 1.1 })];
  const drift = -14 * (1 - t);
  back.push(laid(cloud(380 + drift, 200, 40)), laid(cloud(1520 + drift, 170, 46)));
  back.push(laid(hills({ W, y: 510, amp: 26, fill: C.cool[2], seed: 3, bottom: 1400, n: 9 })));
  // Fields between the ridge and the desk, so the book opens onto a landscape.
  back.push(laid(hills({ W, y: 610, amp: 22, fill: C.green[0], seed: 13, bottom: 1400, n: 8 })), laid(hills({ W, y: 706, amp: 20, fill: C.green[1], seed: 17, bottom: 1400, n: 7 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  // The desk, with a lamp, a cup and papers; the open book in the middle.
  const desk = [cut(g([rect(-W, 790, 3 * W, 600, C.wood[1]), ...[830, 880, 950, 1040].map((y) => line(-W, y, 2 * W, y, C.wood[2], 2.5, { opacity: 0.5 })), rect(-W, 786, 3 * W, 10, C.wood[2])]))];
  desk.push(sheet(160, 820, 300, 200, -6, { lines: 7, wrap: raised }), sheet(300, 860, 260, 180, 5, { fill: C.stock[1], lines: 6, wrap: raised }));
  desk.push(book(1500, 850, 240, 50, C.cool[4], C.brass[1]), book(1520, 800, 220, 48, C.green[5]), cup(1420, 900, 46, C.cool[1]));
  desk.push(tableLamp(1700, 850, 110));
  desk.push(openBook(cx, 880, 1240, C.burgundy));
  // Pop-up hills standing on the pages, the road rising from the gutter, trees rising with them; the clouds simply float.
  const popup = [];
  [[cx - 360, 870, 520, 250, C.green[2], 0.06], [cx + 360, 870, 520, 250, C.green[2], 0.1], [cx - 220, 880, 420, 170, C.green[3], 0.16], [cx + 220, 880, 420, 170, C.green[3], 0.2]]
    .forEach(([x, y, w, h, fill, at]) => popup.push(rise(laid(mound(x, y, w, h, fill)), sp(at, at + 0.26), y)));
  const unroll = ease(sp(0.3, 0.72));
  const way = [[cx, 930], [cx + 14, 862], [cx + 62, 790], [cx - 44, 706], [cx + 30, 624], [cx, 534]];
  if (unroll > 0.01) popup.push(road(way, 176, 12, C.stock[1], { edge: C.stock[4], upto: unroll }));
  if (unroll > 0.01 && unroll < 1) {
    const pts = sampleSpline(way, 40), m = unroll * 40, k = Math.min(39, Math.floor(m)), u = m - k;
    const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    const across = 176 + (12 - 176) * unroll + 10, thick = 12 + 16 * (1 - unroll), a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    popup.push(cut(g([rrect(-thick / 2, -across / 2, thick, across, thick / 2, C.stock[2]), line(0, -across / 2 + 4, 0, across / 2 - 4, C.stock[4], 1.5, { opacity: 0.6 })], { transform: `translate(${f(x)} ${f(y)}) rotate(${f(a)})` })));
  }
  [[cx - 520, 760, 0.52], [cx + 540, 765, 0.56], [cx - 380, 730, 0.6], [cx + 400, 735, 0.64]]
    .forEach(([x, y, at]) => popup.push(rise(tree(x, y, 120, C.green[4], C.wood[3]), sp(at, at + 0.2), y)));
  [[cx - 300, 420, 28, 0.64], [cx + 330, 380, 30, 0.7]]
    .forEach(([x, y, sc, at]) => popup.push(rise(cloud(x, y, sc), sp(at, at + 0.2), 860)));
  return { W, H, light: { grain: 0.04, vignette: 0.8 }, brush: { horizon: 520 }, parts: [{ id: "sky", body: back.join(""), transform: cam(0.35) }, { id: "desk", body: desk.join(""), transform: cam(1) }, { id: "popup", body: popup.join(""), transform: cam(1) }] };
}
