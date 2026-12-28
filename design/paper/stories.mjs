/**
 * The three stories (a seminar room before the journey, a Punjab road blocked by a rock, a
 * community centre at the journey's end), the panorama that joins them along one road, and
 * Home's worked example (the stubble fields, the government building and the locked gate).
 * Each story has its cast, cut with the figure kit and kept in the same dress between the
 * story, its thumbnail and the panorama: the research team round the seminar table, the
 * farmers and the officials either side of the rock, the gathering at the centre. The
 * farmers and the officials are placed by farmers() and officials(), so the same small
 * groups (turned to each other, not lined up) appear wherever the road is drawn, scaled to
 * the road's width where they stand; the gathering scales with community()'s `cast`, and
 * its benches grow their legs to meet the seated figures' feet at whatever scale. The light
 * is from the upper left everywhere, so each sun sits in the left of its sky.
 */
import { C, rng, g, path, rect, circle, ellipse, poly, line, stroke, rrect, cut, raised, far, flat, laid, T, f, mix, smooth,
  sky, hills, mound, cloud, sun, road, tree, tufts, sheet, book, bookRow, sashWindow, archWindow, plant, roundTable, chair, sideChair, cup, pendant,
  seedling, rootedTree, flag, rock, field, tractor, farmhouse, waterTower, civic, house, signpost, haze } from "./kit.mjs";
import { steam, floorboards } from "./interiors.mjs";
import { person, SKIN, HAIR, CLOTH } from "./figures.mjs";

/* ------------------------------------------------------------------ the casts */

/* The research team: the lead in a teal kurta, a junior in shirt and jacket, a grey-haired senior, an analyst with her notebook. */
const TEAM = {
  lead: { skin: SKIN[3], hairStyle: "tied", hair: HAIR[0], kurta: true, top: CLOTH.teal, bottom: CLOTH.cream, dupatta: CLOTH.sand },
  junior: { skin: SKIN[2], hairStyle: "short", hair: HAIR[1], top: CLOTH.white, jacket: CLOTH.navy, bottom: CLOTH.slate },
  senior: { skin: SKIN[1], hairStyle: "short", hair: HAIR[5], top: CLOTH.cream, jacket: CLOTH.moss, bottom: CLOTH.stone },
  analyst: { skin: SKIN[4], hairStyle: "long", hair: HAIR[0], top: CLOTH.plum, bottom: CLOTH.ink, prop: "book", propFill: CLOTH.sand },
};
/* The Punjab road: a turbaned elder, a woman in a plum salwar kameez with her chunni over her head, a younger man in shirtsleeves; across the rock, a greying district official in a khaki shirt and an extension worker with her folder. */
const FARMERS = {
  elder: { skin: SKIN[3], turban: CLOTH.mustard, beard: HAIR[4], kurta: true, top: CLOTH.white, bottom: CLOTH.sand, shoes: CLOTH.clay },
  woman: { skin: SKIN[3], hairStyle: "tied", hair: HAIR[0], kurta: true, top: CLOTH.plum, bottom: CLOTH.cream, dupatta: CLOTH.sand, headCover: true, shoes: CLOTH.clay },
  young: { skin: SKIN[2], hairStyle: "short", hair: HAIR[0], top: CLOTH.slate, bottom: CLOTH.sand, sleeves: "short", shoes: CLOTH.ash },
};
const OFFICIALS = {
  official: { skin: SKIN[1], hairStyle: "short", hair: HAIR[4], top: CLOTH.stone, sleeves: "short", bottom: CLOTH.ash, shoes: CLOTH.ink },
  extension: { skin: SKIN[3], hairStyle: "bun", hair: HAIR[0], kurta: true, top: CLOTH.sage, bottom: CLOTH.cream, dupatta: CLOTH.rust, prop: "folder", propFill: CLOTH.sand },
};
/** The farmers as a group that talks, scaled by s about the elder's feet: the woman half a step beyond him and turned back to him, the elder on his stick, the young man a step ahead pointing at what blocks them. Far to near. */
const farmers = (x, y, s = 1) => [
  person(x + 68 * s, y - 18 * s, 174 * s, { face: -1, pose: "talk", ...FARMERS.woman }),
  person(x, y, 190 * s, { face: 1, pose: "stand", prop: "stick", ...FARMERS.elder }),
  person(x + 170 * s, y - 12 * s, 194 * s, { face: 1, pose: "point", ...FARMERS.young }),
];
/** The official looking back across at the farmers, the extension worker half a step behind him and turned to the viewer with her folder. */
const officials = (x, y, s = 1) => [
  person(x + 54 * s, y - 24 * s, 122 * s, { face: 0, pose: "hold", ...OFFICIALS.extension }),
  person(x, y, 130 * s, { face: -1, pose: "talk", ...OFFICIALS.official }),
];
/* The community centre: the worker at the door, a visitor, an elder with his stick, a man reading on the bench, a mother and child, a man in a wheelchair. */
const CENTRE = {
  worker: { skin: SKIN[3], hairStyle: "tied", hair: HAIR[0], kurta: true, top: CLOTH.white, bottom: CLOTH.stone, dupatta: CLOTH.rust, prop: "folder", propFill: CLOTH.sand },
  visitor: { skin: SKIN[2], hairStyle: "short", hair: HAIR[1], top: CLOTH.sky, bottom: CLOTH.ash },
  elder: { skin: SKIN[3], hairStyle: "bald", hair: HAIR[5], beard: HAIR[5], kurta: true, top: CLOTH.cream, bottom: CLOTH.white, prop: "stick" },
  reader: { skin: SKIN[4], hairStyle: "short", hair: HAIR[0], top: CLOTH.olive, bottom: CLOTH.navy, prop: "papers" },
  parent: { skin: SKIN[2], hairStyle: "long", hair: HAIR[1], kurta: true, top: CLOTH.plum, bottom: CLOTH.cream, dupatta: CLOTH.sand },
  child: { skin: SKIN[2], hairStyle: "short", hair: HAIR[0], top: CLOTH.teal, bottom: CLOTH.navy },
  rider: { skin: SKIN[1], hairStyle: "short", hair: HAIR[3], top: CLOTH.slate, bottom: CLOTH.stone },
};
/* Home's university team, laying the bridge in their shirtsleeves. */
const BUILDERS = {
  a: { skin: SKIN[2], hairStyle: "long", hair: HAIR[1], top: CLOTH.clay, bottom: CLOTH.ink },
  b: { skin: SKIN[4], hairStyle: "short", hair: HAIR[0], top: CLOTH.sky, sleeves: "short", bottom: CLOTH.ink },
};

/** Someone in a wheelchair, in profile: the seat and back with push handles, the figure with its feet up on the footplate, then the big wheel, the castor and the plate in front. */
function wheelchair(x, y, h, o = {}) {
  const face = o.face ?? 1, u = (k) => f(x + k * h), v = (k) => f(y - k * h), m = C.cool[6];
  const flip = face === -1 ? { transform: `translate(${f(x)} 0) scale(-1 1) translate(${f(-x)} 0)` } : {};
  const wheel = (cx, cy, r) => g([circle(cx, cy, r, C.night[2]), circle(cx, cy, r * 0.8, C.cool[1]),
    ...[0.3, 1.35, 2.4].map((a) => line(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, cx - Math.cos(a) * r * 0.78, cy - Math.sin(a) * r * 0.78, m, r * 0.06)),
    circle(cx, cy, r * 0.14, m)]);
  const behind = g([
    poly([[u(-0.07), v(0.44)], [u(-0.11), v(0.76)], [u(-0.16), v(0.76)], [u(-0.12), v(0.44)]], C.night[1]),
    stroke(`M${u(-0.13)},${v(0.77)} L${u(-0.23)},${v(0.79)}`, m, 0.028 * h),
    rect(u(-0.12), v(0.43), 0.34 * h, 0.045 * h, C.night[1]),
    stroke(`M${u(0.2)},${v(0.42)} L${u(0.2)},${v(0.08)} L${u(0.3)},${v(0.045)}`, m, 0.024 * h),
  ], flip);
  const front = g([wheel(u(-0.02), v(0.18), 0.18 * h), wheel(u(0.2), v(0.05), 0.05 * h), rect(u(0.26), v(0.045), 0.16 * h, 0.016 * h, m, { rx: 0.004 * h })], flip);
  const shadow = ellipse(x + face * 0.1 * h, y + 0.006 * h, 0.3 * h, 0.022 * h, C.shadow, { opacity: 0.22, filter: "url(#blur2)" });
  return g([shadow, cut(behind), person(x, y - 0.035 * h, h, { ...o, pose: "sit", shadow: false }), cut(front)]);
}

/* ------------------------------------------------------------------ story 1: before the journey begins */

/** A bright seminar room: a round table with a seedling in a pot, notebooks and cups, chairs around it, a pinboard of sheets; the team at the table, their lead on her feet explaining. */
export function seminarRoom({ W = 1800, H = 1200, cutaway = false } = {}) {
  const floorY = 760, back = [], marks = [];
  back.push(rect(-W, -2 * H, 3 * W, 2 * H + floorY, C.stock[1]));
  back.push(...floorboards(W, H, floorY, { floor: C.wood[0], plank: C.wood[1] }));
  back.push(cut(rect(-W, floorY - 8, 3 * W, 14, C.stock[0])));
  // Two tall windows, the hills outside, and a pinboard between them.
  for (const x of [200, 1300]) {
    back.push(`<clipPath id="sw${x}"><rect x="${x}" y="150" width="300" height="440"/></clipPath>`);
    back.push(g([rect(x, 150, 300, 440, "#F3E6D0"), laid(hills({ W: 300, y: 420, amp: 12, fill: C.cool[2], seed: x, bottom: 600, n: 4 }).replace("<path", `<path transform="translate(${x} 0)"`)),
      laid(hills({ W: 300, y: 470, amp: 10, fill: C.green[2], seed: x + 2, bottom: 600, n: 4 }).replace("<path", `<path transform="translate(${x} 0)"`))], { "clip-path": `url(#sw${x})` }));
    back.push(sashWindow(x, 150, 300, 440, C.stock[0], "none"));
  }
  // The pinboard sits level with the windows' sills, low enough for a raised hand to reach its lower notes.
  back.push(cut(rect(640, 250, 520, 340, C.warm[1])), cut(rect(656, 266, 488, 308, C.stock[2])));
  const r = rng(3);
  for (let i = 0; i < 6; i++) back.push(sheet(672 + (i % 3) * 160, 300 + Math.floor(i / 3) * 140, 110, 100, (r() - 0.5) * 8, { lines: 4, wrap: raised }));
  back.push(cut(g([rect(1660, 500, 160, 12, C.wood[2]), rect(1668, 512, 8, 248, C.wood[2]), rect(1804, 512, 8, 248, C.wood[2])])), bookRow(1676, 500, 130, 70, [C.cool[4], C.green[5], C.burgundy, C.warm[4]], 5));
  back.push(plant(1740, 756, 80, C.stock[3], C.green[4]));
  // The lead has stood up from her side chair and points at the pinboard's lower-left note, standing between the
  // window and the junior's chair, a step deeper into the room than the table and so a little smaller than the team.
  back.push(person(600, 782, 320, { face: 1, pose: "point", ...TEAM.lead }));
  // The table and chairs; the seedling in the middle, notebooks and cups at the places. The junior
  // and the senior sit in the chairs behind the table (hips on the seats, so their feet rest a
  // little above the chairs' legs), the analyst on the side chair with her notebook, her knees at the table's edge.
  // The side chairs are lower-seated than the dining chairs, so hers is cut at 300 for her hips to meet its cushion.
  const furniture = [];
  for (const x of [665, 1135]) furniture.push(chair(x, 1000, 330, C.wood[2], C.green[3]));
  furniture.push(person(665, 995, 350, { face: 0, pose: "sit", shadow: false, ...TEAM.junior }), person(1135, 990, 338, { face: 0, pose: "sit", shadow: false, ...TEAM.senior }));
  furniture.push(roundTable(900, 880, 760, C.stock[0], C.wood[3]));
  furniture.push(book(560, 862, 160, 36, C.cool[4]), book(1080, 864, 160, 36, C.green[5]), cup(760, 872, 40, C.cool[1]), cup(1040, 872, 40, C.cool[1]), steam(760, 840, 50));
  furniture.push(sheet(1120, 846, 130, 70, 14, { lines: 4 }), sheet(640, 848, 120, 70, -10, { lines: 4, fill: C.stock[1] }));
  furniture.push(seedling(900, 866, 110, C.stock[3], C.sage, C.green[5]));
  furniture.push(sideChair(360, 1010, 300, C.wood[2], C.green[3], 1), sideChair(1388, 1010, 300, C.wood[2], C.green[3], -1));
  furniture.push(person(1363, 1000, 345, { face: -1, pose: "sit", shadow: false, ...TEAM.analyst }));
  // The pendant's cord comes in from above the phone crop; its shade hangs clear of the pinboard's frame.
  furniture.push(pendant(900, -400, 590, 70, true, 1.1));
  return { back, furniture, marks };
}

export function storyBefore() {
  const W = 1800, H = 1200, s = seminarRoom({ W, H });
  return {
    W, H,
    phone: [285, -180, 1230, 1384],
    thumb: [330, 380, 1140, 855],
    brush: { horizon: 760 },
    parts: [{ id: "room", body: s.back.join("") }, { id: "table", body: s.furniture.join("") }],
  };
}

/* ------------------------------------------------------------------ story 2: when the journey slows down */

/** Punjab in stubble season: fields of warm sand, a farmhouse and a water tower, a road blocked by a burgundy rock; the farmers by their tractor on this side of it, the officials on the other, looking across. `tractorAt` is [x, y, scale], or null to leave the tractor to the caller. */
export function punjab({ W = 1800, H = 1200, sunny = true, roadOn = true, tractorAt = [430, 1030, 1.5] } = {}) {
  const back = [], land = [], fore = [];
  if (sunny) back.push(sky(W, H, 560, C.cool[1], "#F6E7CF"), sun(360, 230, 66));
  back.push(laid(cloud(760, 190, 40)), laid(cloud(1180, 140, 34)));
  back.push(laid(hills({ W, y: 560, amp: 24, fill: C.cool[2], seed: 3, bottom: 1600, n: 8 })));
  if (sunny) back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  land.push(field(-200, W + 200, 580, 1600, C.warm[1], { seed: 2, tick: C.warm[3], gap: 30, wrap: laid }));
  // The farmhouse and the water tower keep inside the phone crop (x 1500), the tower's legs clear of the house's corner.
  land.push(farmhouse(1200, 650, 280, C.stock[1], C.warm[3]), waterTower(1420, 640, 260, C.cool[3], C.wood[3]));
  for (const x of [1075, 1660, 1740]) land.push(tree(x, 652, 90, C.green[3], C.wood[3]));
  land.push(field(-200, W + 200, 700, 1600, C.warm[2], { seed: 3, tick: C.warm[4], gap: 26, wrap: laid }));
  land.push(field(-200, W + 200, 860, 1600, C.warm[1], { seed: 4, tick: C.warm[3], gap: 32, wrap: laid }));
  if (roadOn) land.push(road([[-60, 1180], [300, 1060], [700, 980], [1000, 900], [1240, 820], [1360, 720], [1400, 660]], 240, 24, C.stock[1], { edge: C.stock[4] }));
  if (tractorAt) land.push(tractor(...tractorAt, C.cool[4], C.cool[2]));
  if (roadOn) land.push(rock(1040, 925, 290));
  land.push(tufts([[200, 1140, 24], [1400, 1120, 22], [1700, 1040, 20], [900, 1150, 18]], C.warm[4]));
  // The official and the extension worker on the road beyond the rock, where it has narrowed to half its width, and
  // cut to that width; the three farmers on the road between their tractor and the rock, the young one pointing at
  // it, their feet well up on the ground so the fore strip (drawn after them) leaves their shoes and shadows showing.
  const people = [...officials(1215, 858, 0.85), ...farmers(620, 1026)];
  fore.push(field(-200, W + 200, 1040, 1700, C.warm[2], { seed: 9, tick: C.warm[4], gap: 28, wrap: laid }));
  return { back, land, people, fore };
}

export function storySlows() {
  const W = 1800, H = 1200, s = punjab({ W, H });
  return {
    W, H,
    phone: [285, -180, 1230, 1384],
    thumb: [290, 470, 1060, 795],
    brush: { horizon: 560 },
    parts: [{ id: "sky", body: s.back.join("") }, { id: "fields", body: [...s.land, ...s.people, ...s.fore].join("") }],
  };
}

/* ------------------------------------------------------------------ story 3: when research finds its way */

/** A community centre: a modest building with a lit doorway, a notice board, benches, a rooted tree, the road going on past a flag; the people it serves gathered in front. */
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

/** `cast` scales the people (the panorama shows them smaller); those on the benches keep their hips on the seats. */
export function community({ W = 1800, H = 1200, sunny = true, roadOn = true, cast = 1 } = {}) {
  const back = [], land = [], fore = [];
  if (sunny) back.push(sky(W, H, 560, C.cool[1], "#F6E7CF"), sun(420, 230, 66));
  back.push(laid(cloud(760, 170, 40)), laid(cloud(1430, 210, 46)));
  back.push(laid(hills({ W, y: 560, amp: 30, fill: C.cool[2], seed: 11, bottom: 1600, n: 8 })));
  if (sunny) back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  land.push(laid(hills({ W, y: 680, amp: 20, fill: C.green[1], seed: 13, bottom: 1600, n: 8 })));
  if (roadOn) land.push(road([[260, 1290], [560, 1090], [980, 960], [1360, 880], [1560, 770], [1480, 650], [1600, 575]], 300, 28, C.stock[1], { edge: C.stock[4] }));
  land.push(communityCentre(900, 700, 560));
  land.push(rootedTree(1330, 712, 300));
  for (const x of [420, 500]) land.push(tree(x, 700, 110, C.green[3], C.wood[3]));
  // A notice board and two benches in front. A seated figure's feet fall 0.42 of its height below its hips, so the
  // benches' legs are cut to that drop at the cast's scale: the seats at 762, the feet on the ground at the road's edge.
  const k = cast, seat = 762, seated = (top, h) => top + 0.42 * h, legs = seated(seat, 196 * k) - seat - 14;
  land.push(cut(g([rect(600, 740, 10, 90, C.wood[3]), rect(690, 740, 10, 90, C.wood[3]), rect(585, 690, 130, 70, C.wood[2]), rect(595, 700, 110, 50, C.stock[1])])), sheet(610, 706, 36, 38, -4, { lines: 2, wrap: flat }), sheet(656, 708, 34, 36, 5, { lines: 2, wrap: flat }));
  for (const x of [780, 1060]) land.push(cut(g([rect(x - 70, seat, 140, 14, C.wood[2]), rect(x - 60, seat + 14, 10, legs, C.wood[3]), rect(x + 50, seat + 14, 10, legs, C.wood[3]), rect(x - 70, seat - 30, 140, 10, C.wood[2]), rect(x - 60, seat - 20, 10, 20, C.wood[3]), rect(x + 50, seat - 20, 10, 20, C.wood[3])])));
  // The gathering: the worker in the lit doorway handing a visitor his folder; the elder reading the notice board;
  // a man on one bench reading his papers, turned towards the board; a mother on the other, in profile so her seat
  // reads, facing her adolescent son, who has turned to talk to the man in the wheelchair drawn up beside them.
  const people = [
    person(882, 704, 150 * k, { face: 1, pose: "hold", ...CENTRE.worker }),
    person(952, 724, 154 * k, { face: -1, pose: "hold", ...CENTRE.visitor }),
    person(556, 858, 200 * k, { face: 1, pose: "stand", ...CENTRE.elder }),
    person(790, seated(seat, 192 * k), 192 * k, { face: -1, pose: "sit", shadow: false, ...CENTRE.reader }),
    person(1030, seated(seat, 196 * k), 196 * k, { face: 1, pose: "sit", shadow: false, ...CENTRE.parent }),
    person(1125, 888, 140 * k, { face: 1, pose: "talk", ...CENTRE.child }),
    wheelchair(1262, 905, 185 * k, { face: -1, ...CENTRE.rider }),
  ];
  fore.push(laid(hills({ W, y: 1130, amp: 26, fill: C.green[2], seed: 17, bottom: 1600, n: 7 })));
  if (roadOn) fore.push(flag(470, 1120, 210, C.sage));
  fore.push(tufts([[220, 1140, 22], [1500, 1130, 22], [1130, 1160, 16], [1700, 1150, 18]], C.green[5]));
  return { back, land, people, fore };
}

export function storyFindsWay() {
  const W = 1800, H = 1200, s = community({ W, H });
  return {
    W, H,
    phone: [285, -180, 1230, 1384],
    thumb: [430, 380, 940, 705],
    brush: { horizon: 560 },
    parts: [{ id: "sky", body: s.back.join("") }, { id: "centre", body: [...s.land, ...s.people].join("") }, { id: "flag", body: s.fore.join("") }],
  };
}

/* ------------------------------------------------------------------ the panorama: one road through the three stories */

/**
 * One painting, not three: a single sky and far ridge, then one ground the whole width of the
 * strip (a pale band of far ground under the ridge, two lawns below it) with the Punjab fields
 * laid into its middle, their edges wandering down the strip and the lawns lapping back over
 * them, so the sand and the grass meet on soft, irregular lines and the horizon is one line.
 * The road crosses all of it. On phones the strip becomes a stacked triptych (see stackedStories).
 */
export function storiesPanorama({ phone = false } = {}) {
  const W = 4800, H = 1200, PW = 1600;
  const back = [sky(W, H, 570, C.cool[1], "#F6E7CF"), sun(500, 200, 70)];
  back.push(...[900, 1400, 2300, 3100, 4500].map((x, i) => laid(cloud(x, 120 + (i % 3) * 40, 36 + (i % 2) * 8))));
  back.push(laid(hills({ W: phone ? 5600 : W, y: 560, amp: 34, fill: C.cool[2], seed: 31, bottom: 1800, n: 20 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  // The ground, full width under all three panels: the far band just below the ridge, then the two lawns.
  const LW = phone ? 5600 : W; // the phone's last row looks past the strip's end
  const lawns = () => [
    laid(hills({ W: LW, y: 586, amp: 10, fill: C.green[0], seed: 5, bottom: 1800, n: 24 })),
    laid(hills({ W: LW, y: 690, amp: 22, fill: C.green[1], seed: 9, bottom: 1800, n: 22 })),
    laid(hills({ W: LW, y: 830, amp: 26, fill: C.green[2], seed: 19, bottom: 1800, n: 22 })),
  ];
  back.push(...lawns());

  // Panel 1: the university, a civic block with arched windows, trees about it.
  const uni = [civic(760, 850, 900, { wall: C.stock[1], shade: C.stock[3], columns: 9 })];
  for (const x of [220, 320, 1240, 1340]) uni.push(tree(x, 852, 150, C.green[4], C.wood[3]));
  // Panel 2: the Punjab fields, clipped to the middle of the strip (their own far ridge is left out: the strip has
  // one); the tractor and the rock are drawn after the road, which runs through all three panels.
  const pj = punjab({ W: 1800, H: 1200, sunny: false, roadOn: false, tractorAt: null });
  const fields = g(g([...pj.land, ...pj.fore], { transform: T.move(PW - 100, 0) }), { mask: "url(#mid)" });
  // Panel 3: the community centre; its gathering, cut smaller for the road's width there, goes in after the road too, so the wheelchair sits on it.
  const cm = community({ W: 1800, H: 1200, sunny: false, roadOn: false, cast: 0.62 });
  const centre = g(cm.land.slice(1), { transform: T.move(2 * PW - 100, 0) });
  const gathering = g(cm.people, { transform: T.move(2 * PW - 100, 0) });

  // The fields' edges wander down the strip (about x 1630 and x 3400, clear of the trees either side), and the
  // lawns lap 20 to 60 units back over the sand along a second, more ragged line: the grounds overlap, not butt.
  const wander = (x, seed) => { const r = rng(seed); return Array.from({ length: 12 }, (_, i) => [x + (r() - 0.5) * 100, -400 + i * 200]); };
  const lap = (pts, seed, dir) => { const r = rng(seed); return pts.map(([x, y]) => [x + dir * (20 + r() * 40), y]); };
  const sandL = wander(PW + 30, 61), sandR = wander(2 * PW + 200, 62), lawnL = lap(sandL, 63, 1), lawnR = lap(sandR, 64, -1);
  const down = (pts) => smooth(pts), up = (pts) => smooth([...pts].reverse()).replace(/^M/, "L");
  // Each ground ends in a soft, ragged edge, so sand and grass are worked into each other wet.
  const lost = (id, d) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-800" y="-500" width="${LW + 1600}" height="2400"><path d="${d}" fill="#fff" filter="url(#ragged)"/></mask>`;
  const clips = [
    `<filter id="ragged" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".006 .03" numOctaves="2" seed="8"/><feDisplacementMap in="b" scale="110" xChannelSelector="R" yChannelSelector="G"/></filter>`,
    lost("mid", `${down(sandL)}${up(sandR)}Z`),
    lost("lawnL", `M-600,-400 L-600,1800 ${up(lawnL)}Z`),
    lost("lawnR", `M${LW + 600},-400 L${LW + 600},1800 ${up(lawnR)}Z`),
  ];

  // The team setting out from the university, the largest figures on the strip since the road is widest there: the
  // senior has turned back to say something to the lead and the junior, the analyst walks on ahead. The farmers and
  // the officials stand either side of the rock at the road's scale there, the young farmer's hand short of the rock.
  const people = [
    ...[[880, 893, 100, 0.2, TEAM.lead], [924, 903, 96, 0.62, TEAM.junior], [1012, 931, 104, -1, TEAM.senior], [1054, 941, 98, 0.86, TEAM.analyst]]
      .map(([x, y, h, phase, who]) => person(x, y, h, { ...(phase < 0 ? { face: -1, pose: "talk" } : { face: 1, pose: "walk", phase }), ...who, prop: undefined })),
    ...officials(2628, 944, 0.62),
    ...farmers(2275, 964, 0.55),
  ];
  const ground = [
    ...clips,
    fields, g(lawns(), { mask: "url(#lawnL)" }), g(lawns(), { mask: "url(#lawnR)" }),
    uni.join(""), centre,
    // A few trees where the sand meets the grass.
    ...[[1604, 648, 74], [1660, 742, 104], [1612, 868, 140], [3392, 652, 74], [3452, 756, 104], [3384, 858, 136]].map(([x, y, h]) => tree(x, y, h, C.green[4], C.wood[3], { wrap: far })),
    road([[760, 848], [774, 892], [880, 934], [1100, 960], [1700, 1010], [2100, 1010], [2500, 930], [2900, 900], [3300, 960], [3700, 1000], [4150, 960], [4500, 820], [4680, 660], [4740, 592]], 120, 36, C.stock[1], { edge: C.stock[4] }),
    tractor(2140, 1040, 1.05, C.cool[4], C.cool[2]),
    rock(2505, 936, 190),
    ...people, gathering,
  ];
  // At the foot of the strip, below what the phone's rows show: the flag on the grass below the road's rise, clear
  // of the gathering, and the tufts.
  const foot = [flag(4440, 1090, 200, C.sage), tufts([[200, 1100, 26], [980, 1120, 24], [3500, 1130, 24], [4650, 1100, 26]], C.green[5])];
  const skyBody = back.join(""), landBody = ground.join("");
  if (phone) return stackedStories(skyBody + landBody);
  return {
    W, H,
    brush: { horizon: 560 },
    parts: [{ id: "sky", body: skyBody }, { id: "land", body: landBody + foot.join("") }],
  };
}

/**
 * The panorama for phones: a stacked triptych, 1440 by 1200, three rows on ivory with 24-unit
 * gutters, each row the same strip markup moved, scaled and clipped to show one story whole (the
 * team leaving the university under its pediment; the tractor, the farmers, the rock, the
 * officials and the water tower; the community centre with its gathering), with figures whole and
 * about a third of each row sky. The rows' heights differ a little, as the stories' subjects do.
 */
function stackedStories(strip) {
  const W = 1440, H = 1200, gap = 20;
  // Each row: the strip's x from x0, its y from y0 to y1, and the row's height; the scale follows. The rows are
  // as tall as their stories need (the pediment to the team's feet, the tower's top to the tractor's wheels, the
  // centre's roof to the wheelchair) and start past the building, the analyst and the officials before them.
  const rows = [[-364, 366, 960, 356], [1222, 354, 1050, 424], [3140, 268, 900, 380]];
  const parts = [{ id: "paper", body: rect(0, 0, W, H, C.ivory) }];
  let top = 0;
  rows.forEach(([x0, y0, y1, h], i) => {
    const s = h / (y1 - y0), id = `rowclip${i + 1}`;
    parts.push({ id: `row${i + 1}`, body: `<clipPath id="${id}"><rect x="0" y="${f(top)}" width="${W}" height="${f(h)}"/></clipPath>` +
      g(g(strip, { transform: `translate(${f(-x0 * s)} ${f(top - y0 * s)}) scale(${s.toFixed(4)})` }), { "clip-path": `url(#${id})` }) });
    top += h + gap;
  });
  const [, y0, y1, h] = rows[0];
  return { W, H, phone: [0, 0, W, H], brush: { horizon: f((560 - y0) * (h / (y1 - y0))) }, parts };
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

/** A low wall in the gate's stock, capped, its courses and staggered joints marked faintly: from x0 to x1, its top at y, 50 tall. */
function boundaryWall(x0, x1, y) {
  const r = rng(Math.round(x0 + x1)), mark = mix(C.stock[2], C.shadow, 0.14), bits = [rect(x0, y + 8, x1 - x0, 42, C.stock[2]), rect(x0, y, x1 - x0, 10, C.stock[3])];
  for (let row = 0; row < 3; row++) {
    const cy = y + 21 + row * 12;
    if (row < 2) bits.push(line(x0, cy, x1, cy, mark, 1.2, { opacity: 0.45 }));
    for (let x = x0 + (row % 2) * 36 + r() * 24; x < x1; x += 72) bits.push(line(x, cy - 10, x, cy - 1, mark, 1.5, { opacity: 0.5 }));
  }
  return cut(g(bits));
}

export function cropBurning({ phone = false } = {}) {
  const W = 2000, H = 1200;
  const back = [sky(W, H, 600, C.cool[1], "#F6E7CF"), sun(480, 250, 66)];
  back.push(laid(cloud(980, 130, 34)), laid(cloud(1400, 180, 40)));
  back.push(laid(hills({ W, y: 600, amp: 26, fill: C.cool[2], seed: 8, bottom: 1600, n: 9 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.2));
  const sides = [];
  // Left: stubble fields in warm strips, the tractor at rest. The ground runs on to 1750, under the phone crop's foot.
  sides.push(field(-200, 1040, 640, 1750, C.warm[1], { seed: 2, tick: C.warm[3], gap: 28 }));
  sides.push(field(-200, 1040, 730, 1750, C.warm[2], { seed: 3, tick: C.warm[4], gap: 24 }));
  sides.push(field(-200, 1040, 850, 1750, C.warm[1], { seed: 4, tick: C.warm[3], gap: 30 }));
  sides.push(field(-200, 1040, 1000, 1750, C.warm[2], { seed: 9, tick: C.warm[4], gap: 26 }));
  sides.push(farmhouse(phone ? 430 : 300, 720, 220, C.stock[1], C.warm[3]), tree(phone ? 600 : 470, 724, 110, C.green[3], C.wood[3]));
  // Right: a lawn in front of the government building (a little to the left on phones, to stay in the crop).
  sides.push(field(1000, 2200, 650, 1750, C.green[1], { seed: 5 }), field(1020, 2200, 800, 1750, C.green[2], { seed: 6 }));
  for (const x of [1180, 1860]) sides.push(tree(x, 760, 150, C.green[4], C.wood[3]));
  // The gap between them: a stream running down from the gate.
  sides.push(cut(path("M985,690 C960,800 1040,900 990,1000 C950,1090 1010,1160 980,1760 L1090,1760 C1110,1160 1050,1090 1090,1000 C1130,900 1040,800 1015,690 Z", mix(C.cool[1], "#C9DDEE", 0.7))));
  sides.push(civic(phone ? 1470 : 1500, 760, phone ? 480 : 520, { wall: C.stock[1], shade: C.stock[3], columns: 6 }));
  // A low wall runs from each gate pillar out past the frame's edges, behind the people and in front of the far
  // ground, so the gate is the one way through the boundary between the farmers' side and the officials'.
  sides.push(boundaryWall(-200, 890, 740), boundaryWall(1110, 2200, 740));
  sides.push(lockedGate(1000, 790, 190, 300));
  const tx = phone ? 470 : 360;
  sides.push(tractor(tx, 960, 1.5, C.cool[4], C.cool[2]));
  // The elder and the young farmer beside their tractor on the stubble, the young one pointing at the gate; on the
  // lawn, a step back so the building keeps its size over them, the official and the extension worker are deep in
  // their own conversation, backs half turned to it: the gate locked, and nobody at it.
  sides.push(...farmers(tx + 185, 1000, 1.08).slice(1));
  sides.push(person(phone ? 1395 : 1430, 904, 172, { face: -1, pose: "hold", ...OFFICIALS.extension }), person(1320, 920, 180, { face: 1, pose: "talk", ...OFFICIALS.official }));
  // The bridge being laid across the gap: flat on the left, still pleated on the right; a stack of papers at its foot.
  // The two researchers stand upright at its ends: one steadies the pleated stack with both hands, the other, at the
  // laid plank's end, calls across the stream to him with an open hand.
  const by = 1060, bridge = [];
  bridge.push(raised(g([rect(860, by - 6, 320, 30, C.stock[1]), rect(860, by + 24, 320, 12, C.stock[3]), ...[0, 1, 2, 3, 4].map((i) => line(900 + i * 60, by - 6, 900 + i * 60, by + 24, C.stock[3], 2, { opacity: 0.5 }))])));
  bridge.push(raised(g([rect(1150, by - 60, 24, 60, C.wood[2]), rect(1176, by - 60, 24, 60, C.wood[2]), rect(1140, by - 64, 70, 10, C.wood[3])])));
  bridge.push(sheet(560, 1090, 150, 100, -6, { lines: 5, wrap: raised }), sheet(600, 1110, 140, 96, 5, { lines: 5, fill: C.stock[1], wrap: raised }));
  bridge.push(sheet(1330, 1096, 150, 100, 7, { lines: 5, wrap: raised }));
  // On phones the young farmer stands over the plank, so she steps left of him there.
  bridge.push(person(phone ? 770 : 830, phone ? 1140 : 1134, 215, { face: 1, pose: "talk", ...BUILDERS.a }), person(1220, 1150, 220, { face: -1, pose: "hold", ...BUILDERS.b }));
  return {
    W, H,
    phone: [300, -60, 1440, 1500],
    brush: { horizon: 600 },
    parts: [{ id: "sky", body: back.join("") }, { id: "sides", body: sides.join("") }, { id: "bridge", body: bridge.join("") }],
  };
}
