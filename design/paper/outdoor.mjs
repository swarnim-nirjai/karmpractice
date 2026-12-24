/**
 * The outdoor scenes: the Home hero and its film (the road beyond the page), the closing road on
 * KARM, the Chat plane and the 404 signpost. Each takes { phone } for its taller composition and,
 * where it is filmed, `t` (0 to 1) for the moment in the film. The hero and the closing road have
 * people on their roads, cut as the figures kit cuts them and sized to the road's width where they
 * stand; the Chat plane and the signpost are empty, as their pages ask for a quiet picture.
 */
import { C, rng, g, path, rect, circle, ellipse, poly, line, stroke, rrect, cut, raised, far, wash, T, f, mix, ease,
  sky, hills, mound, cloud, sun, road, tree, plane, tufts, openBook, sheet, book, civic, house, signpost, envelope, ribbon, haze } from "./kit.mjs";
import { person, SKIN, HAIR, CLOTH } from "./figures.mjs";

/* The research team of the Stories page, setting out on the hero's road: the same four as TEAM in
 * stories.mjs (which keeps its cast to itself), copied here so Home and Stories share one cast. */
const TEAM = {
  lead: { skin: SKIN[3], hairStyle: "tied", hair: HAIR[0], kurta: true, top: CLOTH.teal, bottom: CLOTH.cream, dupatta: CLOTH.sand },
  junior: { skin: SKIN[2], hairStyle: "short", hair: HAIR[1], top: CLOTH.white, jacket: CLOTH.navy, bottom: CLOTH.slate },
  senior: { skin: SKIN[1], hairStyle: "short", hair: HAIR[5], top: CLOTH.cream, jacket: CLOTH.moss, bottom: CLOTH.stone },
  analyst: { skin: SKIN[4], hairStyle: "long", hair: HAIR[0], top: CLOTH.plum, bottom: CLOTH.ink },
};

/* ------------------------------------------------------------------ Home hero: the road beyond the page */

/**
 * A dawn landscape of layered card. In the foreground an open book lies on the desk; a ribbon of
 * paper lifts off its pages and becomes the road, winding over the hills to a small civic
 * building on the far ridge, its windows lit. On the road, the research team setting out: the
 * senior just off the page with his case, the lead and the junior climbing the first bend
 * together, the analyst ahead paused to point out the building; and a traveller nearly there.
 * Three folded planes glide across. The upper third is calm sky, where the headline sits.
 *
 * `t` (one loop of the film): the camera eases a little into the layers and back, the planes cross
 * the frame, the cloud banks drift, the morning haze breathes, the walkers stride.
 */
export function hero({ phone = false, t } = {}) {
  const W = 2400, H = 1350, cx = 1200;
  const moving = t !== undefined, turn = 2 * Math.PI * (t ?? 0);
  const wave = (k, ph = 0) => (moving ? Math.sin(turn * k + ph) - Math.sin(ph) : 0);
  const push = moving ? (1 - Math.cos(turn)) / 2 : 0;
  const at = (body, dx, dy, a = 0, ox = 0, oy = 0) => (moving ? g(body, { transform: `translate(${f(dx)} ${f(dy)})${a ? ` rotate(${f(a)} ${f(ox)} ${f(oy)})` : ""}` }) : body);
  const cam = (k) => (moving ? T.scale(+(1 + 0.045 * k * push).toFixed(5), cx, 700) : undefined);

  // Sky, the low sun and two thin banks of cloud, all far off.
  const back = [sky(W, H, 860, C.cool[1], "#F6E7CF")];
  back.push(at(sun(760, 700, 86, { halo: 1.2 }), 0, -8 * push));
  // The clouds sit outside the phone's crop (x 550 to 1850), drift included, so no fragment of them shows at its edges.
  back.push(...[[330, 470, 70, 0], [2110, 420, 86, 2]].map(([x, y, s, ph], i) => at(far(cloud(x, y, s, C.stock[0])), 22 * wave(1, ph), 0)));
  // The far ridge, in slate; the civic building sits on it at the road's end, with a few blocks of a town.
  back.push(far(hills({ W, y: 905, amp: 26, fill: C.cool[2], seed: 9, bottom: 2600, n: 9, lift: -40 })));
  back.push(far(g([
    rect(1455, 862, 70, 42, C.cool[2]), rect(1535, 870, 48, 34, C.cool[3]), rect(1150, 868, 56, 36, C.cool[2]), rect(1218, 878, 40, 26, C.cool[3]),
  ])));
  back.push(civic(1360, 905, 240, { wall: C.stock[1], shade: C.cool[3], columns: 7, lit: true, wrap: far }));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", moving ? 0.26 + 0.04 * wave(1, 1) : 0.26));

  // The middle hills, in sage greys, with a few trees along their crests: each about two people
  // tall for where it stands, against the walkers at the same depth.
  const mid = [cut(hills({ W, y: 960, amp: 34, fill: C.green[1], seed: 14, bottom: 2600, n: 10, lift: -40 }))];
  const r = rng(41);
  for (const x of [250, 330, 2010, 2130, 2260]) mid.push(tree(x, 962 + (r() - 0.5) * 20, 90 + r() * 30, C.green[3], C.wood[3], { wrap: far }));
  mid.push(cut(hills({ W, y: 1050, amp: 36, fill: C.green[2], seed: 23, bottom: 2600, n: 9, lift: -70 })));
  // (The trees at 480 and 1915 stand outside the phone's crop, so no crown is sliced by its edge.)
  for (const x of [480, 640, 1760, 1915]) mid.push(tree(x, 1052 + (r() - 0.5) * 24, 130 + r() * 30, C.green[4], C.wood[3]));
  mid.push(haze(-W, -H, 3 * W, 3 * H, "#F6E7CF", 0.1));

  // The near slopes, warmer, and the road: a ribbon of card lifting from the book and winding to the building.
  const near = [cut(hills({ W, y: 1150, amp: 40, fill: C.green[3], seed: 37, bottom: 2600, n: 9, lift: -90 }))];
  near.push(road([[520, 1330], [700, 1250], [980, 1190], [820, 1090], [1040, 1010], [1260, 975], [1300, 930]], 170, 22, C.stock[1], { edge: C.stock[4] }));
  near.push(tufts([[300, 1200, 26], [1500, 1130, 20], [1960, 1180, 26], [1120, 1098, 14], [2200, 1120, 18]], C.green[5]));
  for (const x of [1560, 1650]) near.push(tree(x, 1140 + (r() - 0.5) * 20, 190 + r() * 40, C.green[5], C.wood[4]));
  // The journey's people, far to near, their feet on the road and each cut about 1.3 times as
  // tall as the road is wide where they stand, so the group carries the picture; the senior at
  // the road's foot a head taller again so the near layer reads as near. In the film the
  // walkers stride on the spot (seven or eight strides a loop) and sway a hand's width along the
  // road, back where they began as the loop closes; the pair keep step with each other.
  const stride = (k, ph) => (moving ? (k * t + ph) % 1 : ph);
  const walker = (x, y, h, o, k, ph, [dx, dy], sw = ph * 6) => at(person(x, y, h, { pose: "walk", phase: stride(k, ph), ...o }), 0.07 * h * dx * wave(1, sw), 0.07 * h * dy * wave(1, sw));
  near.push(
    walker(1232, 985, 60, { face: 1, wrap: far, skin: SKIN[3], turban: CLOTH.sky, beard: HAIR[1], kurta: true, top: CLOTH.sand, bottom: CLOTH.white, prop: "bag", propFill: CLOTH.ash }, 8, 0.6, [1, -0.15]),
    person(1012, 1024, 104, { face: 1, pose: "point", ...TEAM.analyst }),
    walker(948, 1134, 148, { face: -1, ...TEAM.junior, prop: "papers" }, 7, 0.45, [-0.91, -0.41], 2),
    walker(900, 1150, 156, { face: -1, ...TEAM.lead, prop: "folder", propFill: CLOTH.stone }, 7, 0.3, [-0.91, -0.41], 2),
    walker(805, 1236, 208, { face: 1, ...TEAM.senior, prop: "bag", propFill: CLOTH.clay }, 7, 0.2, [1, -0.17]),
  );

  // The desk: the book, a few sheets and a cup at the foot of the frame; the road rises from its gutter.
  const desk = [raised(hills({ W, y: 1250, amp: 22, fill: C.warm[2], seed: 51, bottom: 2600, n: 8, lift: -30 }))];
  desk.push(sheet(1700, 1235, 300, 190, -8, { lines: 7, wrap: raised }), sheet(1860, 1265, 280, 170, 6, { fill: C.stock[1], lines: 6, wrap: raised }));
  desk.push(book(2120, 1245, 220, 46, C.cool[4], C.brass[1]), book(2140, 1200, 200, 44, C.green[5]));
  desk.push(openBook(540, 1286, 600, C.burgundy));
  // Planes gliding up and to the right; in the film they cross the frame over the loop.
  const planes = [[520, 760, 46, -16, 0.0], [1620, 640, 36, -12, 0.42], [1080, 560, 26, -10, 0.74]].map(([x, y, s, a, ph], i) => {
    if (!moving) return plane(x, y, s, 1, a);
    const u = (t + ph) % 1, px = -200 + u * (W + 400), py = y - 90 * Math.sin(u * Math.PI) + 12 * Math.sin(turn * 2 + i);
    return plane(px, py, s, 1, a - 6 * Math.cos(turn * 2 + i));
  });
  return {
    W, H,
    phone: [550, -383, 1300, 1733],
    light: { grain: 0.04, vignette: 0.9 },
    // The brush: the sky meets the far ridge at 900; the headline sits in the calm sky above 472.
    brush: { horizon: 900, calmTop: 472 },
    parts: [
      { id: "sky", body: back.join(""), transform: cam(0.25) },
      { id: "hills", body: mid.join(""), transform: cam(0.5) },
      { id: "near", body: [...near, ...planes].join(""), transform: cam(0.8) },
      { id: "desk", body: desk.join(""), transform: cam(1.15) },
    ],
  };
}

/* ------------------------------------------------------------------ KARM: the closing road */

/**
 * One road through three stages: a milestone where it begins, a signpost midway, a lit house at its
 * end; and the people at each: a woman by the milestone reading the route off her papers while a
 * colleague beside her talks it through, a man a step short of the signpost reading its boards,
 * someone arriving at the house and waved in by a woman waiting at its near corner. The sun is
 * at the upper left, where the kit's shadows say it is.
 */
export function closingRoad({ phone = false } = {}) {
  if (phone) return closingRoadPhone();
  const W = 2400, H = 900;
  const back = [sky(W, H, 520, C.cool[1], "#F3E6D0")];
  back.push(sun(380, 300, 66, { halo: 1 }));
  back.push(far(cloud(500, 170, 60)), far(cloud(1500, 210, 44)));
  back.push(far(hills({ W, y: 470, amp: 30, fill: C.cool[2], seed: 4, bottom: 1800, n: 9 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F3E6D0", 0.22));
  const land = [cut(hills({ W, y: 560, amp: 28, fill: C.green[1], seed: 7, bottom: 1800, n: 9 }))];
  const r = rng(5);
  for (const x of [120, 260, 560, 760, 1480, 1720, 2330]) land.push(tree(x, 562, 70 + r() * 26, C.green[3], C.wood[3], { wrap: far }));
  land.push(cut(hills({ W, y: 690, amp: 26, fill: C.green[2], seed: 12, bottom: 1800, n: 8 })));
  land.push(cut(hills({ W, y: 830, amp: 22, fill: C.green[3], seed: 30, bottom: 1800, n: 8 })));
  const way = [road([[-60, 960], [260, 820], [640, 760], [960, 700], [1300, 690], [1600, 640], [1830, 612], [1990, 598]], 190, 40, C.stock[1], { edge: C.stock[4] })];
  way.push(house(2040, 600, 150, C.stock[1], C.cool[4], C.marigold, C.wood[3]));
  way.push(tree(2170, 604, 170, C.sage, C.wood[3]));
  way.push(signpost(1320, 690, 200, C.wood, [[1, 0.92, 0.36, -4], [-1, 0.75, 0.32, 4], [1, 0.58, 0.3, 7]]));
  // A milestone at the start, and a few sheets of paper resting by it: the research setting out.
  way.push(cut(g([rrect(372, 760, 34, 70, 8, C.stock[2]), rect(376, 775, 26, 4, C.stock[4]), rect(376, 790, 26, 4, C.stock[4])])));
  way.push(tufts([[120, 868, 24], [640, 878, 20], [1500, 870, 22], [2300, 874, 24], [1060, 790, 14], [1760, 700, 14]], C.green[5]));
  // The people, far to near, each as tall as the road is wide where they stand; the greeter on the
  // ground at the house's near corner, where the road ends, clear of its wall so she stands rather
  // than sticks to the card; the pair at the milestone turned to each other over the papers.
  way.push(
    person(1938, 610, 56, { face: -1, pose: "wave", skin: SKIN[1], hairStyle: "bun", top: CLOTH.sage, bottom: CLOTH.stone }),
    person(1898, 612, 60, { face: 1, pose: "walk", phase: 0.3, skin: SKIN[2], hairStyle: "short", top: CLOTH.slate, bottom: CLOTH.navy, prop: "bag", propFill: CLOTH.clay }),
    person(1195, 706, 118, { face: 1, pose: "stand", skin: SKIN[3], turban: CLOTH.wine, beard: HAIR[2], kurta: true, top: CLOTH.white, bottom: CLOTH.sand }),
    person(462, 814, 178, { face: 1, pose: "hold", prop: "papers", skin: SKIN[2], hairStyle: "bun", sari: CLOTH.ink, top: CLOTH.sand }),
    person(560, 826, 184, { face: -1, pose: "talk", skin: SKIN[1], hairStyle: "short", hair: HAIR[2], top: CLOTH.white, jacket: CLOTH.slate, bottom: CLOTH.navy }),
  );
  return {
    W, H,
    brush: { horizon: 470 },
    parts: [{ id: "sky", body: back.join("") }, { id: "hills", body: land.join("") }, { id: "road", body: way.join("") }],
  };
}

function closingRoadPhone() {
  const W = 1080, H = 1100;
  const back = [sky(W, H, 430, C.cool[1], "#F3E6D0")];
  back.push(sun(230, 260, 58));
  back.push(far(cloud(220, 160, 44)), far(cloud(760, 110, 34)));
  back.push(far(hills({ W, y: 400, amp: 26, fill: C.cool[2], seed: 4, bottom: 2000, n: 5 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F3E6D0", 0.22));
  const land = [cut(hills({ W, y: 470, amp: 22, fill: C.green[1], seed: 7, bottom: 2000, n: 5 }))];
  land.push(cut(hills({ W, y: 700, amp: 30, fill: C.green[2], seed: 12, bottom: 2000, n: 5 })));
  land.push(cut(hills({ W, y: 960, amp: 26, fill: C.green[3], seed: 30, bottom: 2000, n: 5 })));
  const way = [road([[120, 1180], [420, 1010], [640, 900], [470, 760], [560, 620], [720, 520], [800, 478]], 200, 36, C.stock[1], { edge: C.stock[4] })];
  way.push(house(860, 482, 130, C.stock[1], C.cool[4], C.marigold, C.wood[3]));
  way.push(tree(970, 486, 130, C.sage, C.wood[3]));
  way.push(signpost(600, 728, 180, C.wood, [[1, 0.92, 0.36, -4], [-1, 0.75, 0.32, 4], [1, 0.58, 0.3, 7]]));
  way.push(cut(g([rrect(300, 990, 30, 62, 7, C.stock[2]), rect(304, 1004, 22, 4, C.stock[4]), rect(304, 1018, 22, 4, C.stock[4])])));
  way.push(tufts([[90, 1000, 22], [900, 990, 20], [800, 760, 14], [260, 740, 14]], C.green[5]));
  // The same cast; the road climbs steeply here, so the colleague stands a step up it, turned back to
  // her, and the greeter waits on the ground left of the house, a stride ahead of the traveller.
  way.push(
    person(770, 490, 54, { face: -1, pose: "wave", skin: SKIN[1], hairStyle: "bun", top: CLOTH.sage, bottom: CLOTH.stone }),
    person(716, 522, 58, { face: 1, pose: "walk", phase: 0.3, skin: SKIN[2], hairStyle: "short", top: CLOTH.slate, bottom: CLOTH.navy, prop: "bag", propFill: CLOTH.clay }),
    person(464, 748, 112, { face: 1, pose: "stand", skin: SKIN[3], turban: CLOTH.wine, beard: HAIR[2], kurta: true, top: CLOTH.white, bottom: CLOTH.sand }),
    person(486, 1004, 156, { face: -1, pose: "talk", skin: SKIN[1], hairStyle: "short", hair: HAIR[2], top: CLOTH.white, jacket: CLOTH.slate, bottom: CLOTH.navy }),
    person(398, 1046, 166, { face: 1, pose: "hold", prop: "papers", skin: SKIN[2], hairStyle: "bun", sari: CLOTH.ink, top: CLOTH.sand }),
  );
  return { W, H, phone: [0, 0, W, H], brush: { horizon: 400 }, parts: [{ id: "sky", body: back.join("") }, { id: "hills", body: land.join("") }, { id: "road", body: way.join("") }] };
}

/* ------------------------------------------------------------------ Chat: a plane leaving an envelope */

/**
 * The horizon sits at 55% of the height: a cool far ridge just above the ground, two slopes of
 * sage below it, the open envelope at the foot of the frame and the plane climbing out of the top
 * right, a short ribbon of card trailing behind it. The phone crop (6:5) keeps the envelope,
 * with air to its left, and the plane both in frame.
 */
export function chatPlane() {
  const W = 1600, H = 900;
  const back = [sky(W, H, 480, C.cool[1], "#F3E6D0")];
  back.push(sun(300, 170, 50));
  back.push(far(cloud(640, 220, 50)), far(cloud(1120, 140, 60)), far(cloud(1440, 300, 36)));
  back.push(far(hills({ W, y: 500, amp: 26, fill: C.cool[2], seed: 3, bottom: 1400, n: 6 })));
  back.push(far(hills({ W, y: 548, amp: 18, fill: mix(C.cool[2], C.green[1], 0.5), seed: 11, bottom: 1400, n: 6 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F3E6D0", 0.2));
  back.push(cut(hills({ W, y: 610, amp: 24, fill: C.green[1], seed: 8, bottom: 1400, n: 6 })));
  back.push(cut(hills({ W, y: 720, amp: 24, fill: C.green[2], seed: 15, bottom: 1400, n: 5 })));
  back.push(cut(hills({ W, y: 830, amp: 18, fill: C.green[3], seed: 21, bottom: 1400, n: 5 })));
  back.push(tufts([[700, 760, 16], [1020, 846, 16], [1320, 836, 18], [1540, 758, 14], [900, 652, 12]], C.green[5]));
  back.push(envelope(170, 860, 400));
  // The ribbon trails the plane for about half the way back to the envelope, a little wider than it was.
  const flight = [
    ribbon([[790, 486], [900, 424], [1010, 398], [1150, 318]], 28, C.stock[0], C.stock[3]),
    plane(1240, 282, 84, 1, -20),
  ];
  return {
    W, H,
    phone: [100, -50, 1200, 1000],
    brush: { horizon: 500 },
    parts: [{ id: "sky", body: back.join("") }, { id: "flight", body: flight.join("") }],
  };
}

/* ------------------------------------------------------------------ 404: a signpost pointing nowhere */

/**
 * The horizon at 55% of the height; the near hill, the signpost on it and the tufts about 1.3
 * times the size they were, so the subject fills the frame, with the paper plane above.
 */
export function signpostScene() {
  const W = 1600, H = 1000;
  const back = [sky(W, H, 530, C.cool[1], "#F3E6D0")];
  back.push(sun(800, 170, 48));
  back.push(far(cloud(320, 240, 52)), far(cloud(1260, 190, 60)));
  back.push(far(hills({ W, y: 550, amp: 30, fill: C.cool[2], seed: 5, bottom: 1600, n: 6 })));
  back.push(haze(-W, -H, 3 * W, 3 * H, "#F3E6D0", 0.2));
  back.push(cut(hills({ W, y: 620, amp: 24, fill: C.green[1], seed: 2, bottom: 1600, n: 6 })));
  // A road comes out from behind the hill on the right and winds up to the ridge, outside the phone's crop.
  back.push(road([[1500, 1000], [1400, 860], [1480, 770], [1400, 690], [1440, 636]], 80, 12, C.stock[1]));
  const hill = [cut(mound(800, 1010, 1820, 377, C.green[2])), cut(mound(800, 1010, 1430, 300, C.green[3]))];
  hill.push(cut(hills({ W, y: 930, amp: 31, fill: C.green[4], seed: 21, bottom: 1600, n: 6 })));
  hill.push(tufts([[500, 790, 23], [1090, 784, 26], [230, 940, 31], [1380, 934, 31]], C.green[5]));
  const post = [signpost(800, 724, 468, C.wood, [
    [1, 0.94, 0.3, -7, C.wood[0]], [-1, 0.8, 0.28, 5, C.wood[1]], [1, 0.65, 0.25, 9, C.wood[1]], [-1, 0.5, 0.3, -5, C.wood[0]], [1, 0.36, 0.22, -3, C.wood[0]],
  ])];
  post.push(plane(1080, 200, 36, -1, 16));
  return {
    W, H,
    phone: [300, -60, 1000, 1111],
    brush: { horizon: 550 },
    parts: [{ id: "sky", body: back.join("") }, { id: "hill", body: hill.join("") }, { id: "signpost", body: post.join("") }],
  };
}
