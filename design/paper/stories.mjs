/**
 * The three stories (a seminar room before the journey, a Punjab road blocked by a rock, a
 * community centre at the journey's end), the panorama that joins them along one road, and
 * Home's worked example (the stubble fields, the government building and the locked gate).
 */
import { C, rng, g, path, rect, circle, ellipse, poly, line, stroke, rrect, cut, raised, far, flat, T, f, mix,
  sky, hills, mound, cloud, sun, road, tree, tufts, sheet, book, bookRow, sashWindow, archWindow, plant, roundTable, chair, sideChair, cup, pendant,
  seedling, rootedTree, flag, rock, field, tractor, farmhouse, waterTower, civic, house, signpost, haze } from "./kit.mjs";
import { steam } from "./interiors.mjs";

/* ------------------------------------------------------------------ story 1: before the journey begins */

/** A bright seminar room: a round table with a seedling in a pot, notebooks and cups, chairs around it, a pinboard of sheets. */
export function seminarRoom({ W = 1800, H = 1200, cutaway = false } = {}) {
  const floorY = 760, back = [], marks = [];
  back.push(rect(-W, -2 * H, 3 * W, 2 * H + floorY, C.stock[1]));
  back.push(rect(-W, floorY, 3 * W, 2 * H, C.wood[0]));
  for (let k = -16; k <= 16; k++) back.push(line(900 + k * 50, floorY, 900 + k * 440, H + 400, C.wood[1], 2.5, { opacity: 0.45 }));
  back.push(cut(rect(-W, floorY - 8, 3 * W, 14, C.stock[0])));
  // Two tall windows, the hills outside, and a pinboard between them.
  for (const x of [200, 1300]) {
    back.push(`<clipPath id="sw${x}"><rect x="${x}" y="150" width="300" height="440"/></clipPath>`);
    back.push(g([rect(x, 150, 300, 440, "#F3E6D0"), far(hills({ W: 300, y: 420, amp: 12, fill: C.cool[2], seed: x, bottom: 600, n: 4 }).replace("<path", `<path transform="translate(${x} 0)"`)),
      cut(hills({ W: 300, y: 470, amp: 10, fill: C.green[2], seed: x + 2, bottom: 600, n: 4 }).replace("<path", `<path transform="translate(${x} 0)"`))], { "clip-path": `url(#sw${x})` }));
    back.push(sashWindow(x, 150, 300, 440, C.stock[0], "none"));
  }
  back.push(cut(rect(640, 200, 520, 340, C.warm[1])), cut(rect(656, 216, 488, 308, C.stock[2])));
  const r = rng(3);
  for (let i = 0; i < 6; i++) back.push(sheet(690 + (i % 3) * 160, 250 + Math.floor(i / 3) * 140, 110, 100, (r() - 0.5) * 8, { lines: 4, wrap: raised }));
  back.push(cut(g([rect(1660, 500, 160, 12, C.wood[2]), rect(1668, 512, 8, 248, C.wood[2]), rect(1804, 512, 8, 248, C.wood[2])])), bookRow(1676, 500, 130, 70, [C.cool[4], C.green[5], C.burgundy, C.warm[4]], 5));
  back.push(plant(1740, 756, 80, C.stock[3], C.green[4]));
  // The table and chairs; the seedling in the middle, notebooks and cups at the places.
  const furniture = [];
  for (const x of [640, 1160]) furniture.push(chair(x, 1000, 330, C.wood[2], C.green[3]));
  furniture.push(roundTable(900, 880, 760, C.stock[0], C.wood[3]));
  furniture.push(book(560, 862, 160, 36, C.cool[4]), book(1080, 864, 160, 36, C.green[5]), cup(760, 872, 40, C.cool[1]), cup(1040, 872, 40, C.cool[1]), steam(760, 840, 50));
  furniture.push(sheet(1120, 846, 130, 70, 14, { lines: 4 }), sheet(640, 848, 120, 70, -10, { lines: 4, fill: C.stock[1] }));
  furniture.push(seedling(900, 866, 110, C.stock[3], C.sage, C.green[5]));
  furniture.push(sideChair(360, 1010, 330, C.wood[2], C.green[3], 1), sideChair(1440, 1010, 330, C.wood[2], C.green[3], -1));
  furniture.push(pendant(900, -200, 520, 70, true, 1.1));
  return { back, furniture, marks };
}

export function storyBefore() {
  const W = 1800, H = 1200, s = seminarRoom({ W, H });
  return {
    W, H,
    phone: [200, -350, 1300, 1625],
    thumb: [370, 480, 1060, 795],
    parts: [{ id: "room", body: s.back.join("") }, { id: "table", body: s.furniture.join("") }],
  };
}

/* ------------------------------------------------------------------ story 2: when the journey slows down */

/** Punjab in stubble season: fields of warm card, a farmhouse and a water tower, a road blocked by a burgundy rock. */
export function punjab({ W = 1800, H = 1200, sunny = true, roadOn = true } = {}) {
  const back = [], land = [], fore = [];
  if (sunny) back.push(sky(W, H, 560, C.cool[1], "#F6E7CF"), sun(1480, 230, 66));
  back.push(far(cloud(300, 210, 40)), far(cloud(1000, 150, 34)));
  back.push(far(hills({ W, y: 560, amp: 24, fill: C.cool[2], seed: 3, bottom: 1600, n: 8 })));
  if (sunny) back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  land.push(field(-200, W + 200, 580, 1600, C.warm[1], { seed: 2, tick: C.warm[3], gap: 30, wrap: cut }));
  land.push(farmhouse(1240, 650, 280, C.stock[1], C.warm[3]), waterTower(1500, 640, 260, C.cool[3], C.wood[3]));
  for (const x of [1120, 1660, 1740]) land.push(tree(x, 652, 90, C.green[3], C.wood[3]));
  land.push(field(-200, W + 200, 700, 1600, C.warm[2], { seed: 3, tick: C.warm[4], gap: 26, wrap: cut }));
  land.push(field(-200, W + 200, 860, 1600, C.warm[1], { seed: 4, tick: C.warm[3], gap: 32, wrap: cut }));
  if (roadOn) land.push(road([[-60, 1180], [300, 1060], [700, 980], [1000, 900], [1240, 820], [1360, 720], [1400, 660]], 240, 24, C.stock[1], { edge: C.stock[4] }));
  land.push(tractor(420, 1030, 1.2, C.cool[4], C.cool[2]));
  if (roadOn) land.push(rock(1040, 920, 220));
  land.push(tufts([[200, 1140, 24], [1400, 1120, 22], [1700, 1040, 20], [900, 1150, 18]], C.warm[4]));
  fore.push(field(-200, W + 200, 1040, 1700, C.warm[2], { seed: 9, tick: C.warm[4], gap: 28, wrap: cut }));
  return { back, land, fore };
}

export function storySlows() {
  const W = 1800, H = 1200, s = punjab({ W, H });
  return {
    W, H,
    phone: [200, -350, 1300, 1625],
    thumb: [420, 620, 1060, 795],
    parts: [{ id: "sky", body: s.back.join("") }, { id: "fields", body: [...s.land, ...s.fore].join("") }],
  };
}

/* ------------------------------------------------------------------ story 3: when research finds its way */

/** A community centre: a modest building with a lit doorway, a notice board, benches, a rooted tree, the road going on past a flag. */
function communityCentre(x, y, w) {
  const h = w * 0.5;
  return cut(g([
    rect(x - w / 2, y - h, w, h, C.stock[1]),
    rect(x - w / 2 - w * 0.03, y - h - w * 0.05, w * 1.06, w * 0.07, C.cool[4]),
    poly([[x - w * 0.56, y - h - w * 0.04], [x, y - h - w * 0.24], [x + w * 0.56, y - h - w * 0.04]], C.cool[4]),
    // A lit doorway in the middle, a window each side.
    path(`M${f(x - w * 0.1)},${f(y)} L${f(x - w * 0.1)},${f(y - h * 0.62)} A${f(w * 0.1)},${f(w * 0.1)} 0 0 1 ${f(x + w * 0.1)},${f(y - h * 0.62)} L${f(x + w * 0.1)},${f(y)} Z`, C.marigold, { opacity: 0.9 }),
    ...[-0.32, 0.32].map((d) => g([rect(x + d * w - w * 0.08, y - h * 0.7, w * 0.16, h * 0.4, C.warm[0]), rect(x + d * w - w * 0.005, y - h * 0.7, w * 0.01, h * 0.4, C.stock[1]), rect(x + d * w - w * 0.08, y - h * 0.5, w * 0.16, w * 0.01, C.stock[1])])),
    // A plain sign board over the door.
    rect(x - w * 0.2, y - h * 0.86, w * 0.4, h * 0.12, C.sage),
  ]));
}

export function community({ W = 1800, H = 1200, sunny = true, roadOn = true } = {}) {
  const back = [], land = [], fore = [];
  if (sunny) back.push(sky(W, H, 560, C.cool[1], "#F6E7CF"), sun(420, 230, 66));
  back.push(far(cloud(760, 170, 40)), far(cloud(1430, 210, 46)));
  back.push(far(hills({ W, y: 560, amp: 30, fill: C.cool[2], seed: 11, bottom: 1600, n: 8 })));
  if (sunny) back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  land.push(cut(hills({ W, y: 680, amp: 20, fill: C.green[1], seed: 13, bottom: 1600, n: 8 })));
  if (roadOn) land.push(road([[260, 1290], [560, 1090], [980, 960], [1360, 880], [1560, 770], [1480, 650], [1600, 575]], 300, 28, C.stock[1], { edge: C.stock[4] }));
  land.push(communityCentre(900, 700, 560));
  land.push(rootedTree(1330, 712, 300));
  for (const x of [420, 500]) land.push(tree(x, 700, 110, C.green[3], C.wood[3]));
  // A notice board and two benches in front, a bicycle leaning on the wall.
  land.push(cut(g([rect(600, 740, 10, 90, C.wood[3]), rect(690, 740, 10, 90, C.wood[3]), rect(585, 690, 130, 70, C.wood[2]), rect(595, 700, 110, 50, C.stock[1])])), sheet(610, 706, 36, 38, -4, { lines: 2, wrap: flat }), sheet(656, 708, 34, 36, 5, { lines: 2, wrap: flat }));
  for (const x of [780, 1060]) land.push(cut(g([rect(x - 70, 790, 140, 14, C.wood[2]), rect(x - 60, 804, 10, 40, C.wood[3]), rect(x + 50, 804, 10, 40, C.wood[3]), rect(x - 70, 760, 140, 10, C.wood[2]), rect(x - 60, 770, 10, 20, C.wood[3]), rect(x + 50, 770, 10, 20, C.wood[3])])));
  fore.push(cut(hills({ W, y: 1130, amp: 26, fill: C.green[2], seed: 17, bottom: 1600, n: 7 })));
  if (roadOn) fore.push(flag(470, 1120, 210, C.sage));
  fore.push(tufts([[220, 1140, 22], [1500, 1130, 22], [1130, 1160, 16], [1700, 1150, 18]], C.green[5]));
  return { back, land, fore };
}

export function storyFindsWay() {
  const W = 1800, H = 1200, s = community({ W, H });
  return {
    W, H,
    phone: [200, -350, 1300, 1625],
    thumb: [430, 380, 940, 705],
    parts: [{ id: "sky", body: s.back.join("") }, { id: "centre", body: s.land.join("") }, { id: "flag", body: s.fore.join("") }],
  };
}

/* ------------------------------------------------------------------ the panorama: one road through the three stories */

export function storiesPanorama({ phone = false } = {}) {
  const W = 4800, H = 1200, PW = 1600;
  const back = [sky(W, H, 570, C.cool[1], "#F6E7CF"), sun(4000, 230, 70)];
  back.push(...[500, 1400, 2300, 3100, 4500].map((x, i) => far(cloud(x, 120 + (i % 3) * 40, 36 + (i % 2) * 8))));
  back.push(far(hills({ W, y: 560, amp: 34, fill: C.cool[2], seed: 31, bottom: 1800, n: 20 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  back.push(cut(hills({ W, y: 690, amp: 22, fill: C.green[1], seed: 9, bottom: 1800, n: 22 })), cut(hills({ W, y: 830, amp: 26, fill: C.green[2], seed: 19, bottom: 1800, n: 22 })));

  // Panel 1: the university, a civic block with arched windows, trees about it.
  const uni = [civic(760, 850, 900, { wall: C.stock[1], shade: C.stock[3], columns: 9 })];
  for (const x of [220, 320, 1240, 1340]) uni.push(tree(x, 852, 150, C.green[4], C.wood[3]));
  // Panel 2: the Punjab fields with the rock on the road.
  const pj = punjab({ W: 1800, H: 1200, sunny: false, roadOn: false });
  const fields = g([g(pj.back.slice(2), { transform: T.move(PW - 100, 0) }), g(g([...pj.land, ...pj.fore], { transform: T.move(PW - 100, 0) }), { "clip-path": "url(#mid)" })]);
  // Panel 3: the community centre.
  const cm = community({ W: 1800, H: 1200, sunny: false, roadOn: false });
  const centre = g(cm.land.slice(1), { transform: T.move(2 * PW - 100, 0) });

  const ground = [
    `<clipPath id="mid"><path d="M${PW + 40},-400 C${PW - 60},600 ${PW + 120},900 ${PW + 20},1800 L${2 * PW - 20},1800 C${2 * PW + 80},900 ${2 * PW - 80},600 ${2 * PW + 30},-400 Z"/></clipPath>`,
    uni.join(""), centre, fields,
    road([[760, 850], [1100, 960], [1700, 1010], [2100, 1010], [2500, 930], [2900, 900], [3300, 960], [3700, 1000], [4150, 960], [4500, 820], [4700, 640]], 120, 40, C.stock[1], { edge: C.stock[4] }),
    rock(2500, 936, 150),
    flag(4280, 1090, 200, C.sage),
    tufts([[200, 1100, 26], [980, 1120, 24], [3500, 1130, 24], [4650, 1100, 26]], C.green[5]),
  ];
  return {
    W, H,
    phone: [1960, -100, 1440, 1200],
    parts: [{ id: "sky", body: back.join("") }, { id: "land", body: ground.join("") }],
  };
}

/* ------------------------------------------------------------------ Home: crop burning, an illustrative example */

/** A tall locked gate between two pillars: the obstacle, in burgundy, with a padlock and chain. */
function lockedGate(x, y, w, h) {
  const bits = [];
  for (const s of [-1, 1]) bits.push(rect(x + s * (w / 2) - (s > 0 ? 0 : w * 0.14), y - h, w * 0.14, h, C.stock[2]), rect(x + s * (w / 2) - (s > 0 ? w * 0.02 : w * 0.16), y - h - w * 0.06, w * 0.18, w * 0.07, C.stock[3]));
  for (let i = 1; i < 8; i++) { const bx = x - w / 2 + (i * w) / 8; bits.push(rect(bx - w * 0.014, y - h * 0.86 - Math.sin((i / 8) * Math.PI) * h * 0.08, w * 0.028, h * 0.86 + Math.sin((i / 8) * Math.PI) * h * 0.08, C.burgundy)); }
  bits.push(rect(x - w / 2, y - h * 0.72, w, w * 0.03, C.burgundy), rect(x - w / 2, y - h * 0.2, w, w * 0.03, C.burgundy));
  bits.push(stroke(`M${f(x - w * 0.36)},${f(y - h * 0.86)} Q${f(x)},${f(y - h * 1.02)} ${f(x + w * 0.36)},${f(y - h * 0.86)}`, C.burgundy, w * 0.025));
  const lock = [stroke(`M${f(x - w * 0.12)},${f(y - h * 0.5)} q${f(w * 0.12)},${f(w * 0.12)} ${f(w * 0.24)},0`, C.cool[4], w * 0.02, { "stroke-dasharray": `${f(w * 0.03)} ${f(w * 0.012)}` }),
    stroke(`M${f(x - w * 0.04)},${f(y - h * 0.44)} l0,${f(-w * 0.04)} a${f(w * 0.04)},${f(w * 0.04)} 0 0 1 ${f(w * 0.08)},0 l0,${f(w * 0.04)}`, C.brass[2], w * 0.02),
    rrect(x - w * 0.07, y - h * 0.44, w * 0.14, w * 0.11, w * 0.02, C.brass[1]), circle(x, y - h * 0.44 + w * 0.055, w * 0.016, C.midnight)];
  return g([cut(g(bits)), raised(g(lock))]);
}

export function cropBurning({ phone = false } = {}) {
  const W = 2000, H = 1200;
  const back = [sky(W, H, 600, C.cool[1], "#F6E7CF"), sun(1500, 255, 66)];
  back.push(far(cloud(420, 190, 40)), far(cloud(980, 130, 34)));
  back.push(far(hills({ W, y: 600, amp: 26, fill: C.cool[2], seed: 8, bottom: 1600, n: 9 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  const sides = [];
  // Left: stubble fields in warm card strips, the tractor at rest.
  sides.push(field(-200, 1040, 640, 1600, C.warm[1], { seed: 2, tick: C.warm[3], gap: 28 }));
  sides.push(field(-200, 1040, 730, 1600, C.warm[2], { seed: 3, tick: C.warm[4], gap: 24 }));
  sides.push(field(-200, 1040, 850, 1600, C.warm[1], { seed: 4, tick: C.warm[3], gap: 30 }));
  sides.push(field(-200, 1040, 1000, 1600, C.warm[2], { seed: 9, tick: C.warm[4], gap: 26 }));
  sides.push(farmhouse(300, 720, 220, C.stock[1], C.warm[3]), tree(470, 724, 110, C.green[3], C.wood[3]));
  // Right: a lawn in front of the government building.
  sides.push(field(1000, 2200, 650, 1600, C.green[1], { seed: 5 }), field(1020, 2200, 800, 1600, C.green[2], { seed: 6 }));
  for (const x of [1180, 1860]) sides.push(tree(x, 760, 150, C.green[4], C.wood[3]));
  // The gap between them: a stream running down from the gate.
  sides.push(cut(path("M985,690 C960,800 1040,900 990,1000 C950,1090 1010,1160 980,1400 L1090,1400 C1110,1160 1050,1090 1090,1000 C1130,900 1040,800 1015,690 Z", mix(C.cool[1], "#C9DDEE", 0.7))));
  sides.push(civic(1500, 760, 460, { wall: C.stock[1], shade: C.stock[3], columns: 6 }));
  sides.push(lockedGate(1000, 790, 190, 300));
  sides.push(tractor(phone ? 470 : 360, 960, 1.2, C.cool[4], C.cool[2]));
  // The bridge being laid across the gap: flat on the left, still pleated on the right; a stack of papers at its foot.
  const by = 1060, bridge = [];
  bridge.push(raised(g([rect(860, by - 6, 320, 30, C.stock[1]), rect(860, by + 24, 320, 12, C.stock[3]), ...[0, 1, 2, 3, 4].map((i) => line(900 + i * 60, by - 6, 900 + i * 60, by + 24, C.stock[3], 2, { opacity: 0.5 }))])));
  bridge.push(raised(g([rect(1150, by - 60, 24, 60, C.wood[2]), rect(1176, by - 60, 24, 60, C.wood[2]), rect(1140, by - 64, 70, 10, C.wood[3])])));
  bridge.push(sheet(560, 1090, 150, 100, -6, { lines: 5, wrap: raised }), sheet(600, 1110, 140, 96, 5, { lines: 5, fill: C.stock[1], wrap: raised }));
  bridge.push(sheet(1230, 1080, 150, 100, 7, { lines: 5, wrap: raised }));
  return {
    W, H,
    phone: [300, -330, 1440, 1800],
    parts: [{ id: "sky", body: back.join("") }, { id: "sides", body: sides.join("") }, { id: "bridge", body: bridge.join("") }],
  };
}
