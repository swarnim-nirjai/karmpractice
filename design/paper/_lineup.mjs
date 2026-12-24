// A line-up of figures, to judge the kit: node design/paper/_lineup.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { launch } from "./chrome.mjs";
import { compose, draw, PREVIEW } from "./render.mjs";
import { C, rect, wash } from "./kit.mjs";
import { person, SKIN, HAIR, CLOTH } from "./figures.mjs";
const W = 2400, H = 700, y = 560, h = 300;
const people = [
  [120, { face: 1, pose: "stand", skin: SKIN[2], hairStyle: "short", top: CLOTH.white, bottom: CLOTH.navy }],
  [330, { face: 1, pose: "walk", skin: SKIN[3], hairStyle: "short", top: CLOTH.slate, bottom: CLOTH.stone, prop: "bag", propFill: CLOTH.clay }],
  [560, { face: 1, pose: "point", skin: SKIN[1], hairStyle: "bun", top: CLOTH.sage, bottom: CLOTH.ink }],
  [790, { face: -1, pose: "talk", skin: SKIN[4], hairStyle: "bald", beard: HAIR[4], top: CLOTH.cream, bottom: CLOTH.navy, jacket: CLOTH.moss }],
  [1010, { face: 1, pose: "hold", prop: "papers", skin: SKIN[2], hairStyle: "long", top: CLOTH.rose, bottom: CLOTH.slate }],
  [1230, { face: 1, pose: "stand", skin: SKIN[3], turban: CLOTH.mustard, beard: HAIR[1], kurta: true, top: CLOTH.white, bottom: CLOTH.sand, prop: "stick" }],
  [1450, { face: -1, pose: "stand", skin: SKIN[3], hairStyle: "tied", sari: CLOTH.teal, top: CLOTH.mustard }],
  [1680, { face: 0, pose: "talk", skin: SKIN[1], hairStyle: "short", top: CLOTH.navy, bottom: CLOTH.ash, jacket: CLOTH.ink }],
  [1900, { face: 0, pose: "hold", skin: SKIN[2], hairStyle: "long", kurta: true, top: CLOTH.sage, bottom: CLOTH.cream, dupatta: CLOTH.rust, prop: "folder" }],
  [2120, { face: 0, pose: "stand", skin: SKIN[4], turban: CLOTH.wine, beard: HAIR[0], kurta: true, top: CLOTH.cream, bottom: CLOTH.white }],
  [2300, { face: 1, pose: "sit", skin: SKIN[2], hairStyle: "short", top: CLOTH.sky, bottom: CLOTH.navy }],
];
const walkers = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((p, i) => [150 + i * 300, { face: 1, pose: "walk", phase: p, skin: SKIN[2], hairStyle: "short", top: CLOTH.slate, bottom: CLOTH.navy }]);
const scene = (list) => ({ W, H, parts: [{ id: "bg", body: wash(0, 0, W, H, C.stock[1], C.stock[3]) + rect(0, y, W, H - y, C.warm[1]) }, { id: "people", body: list.map(([x, o]) => person(x, y, h, o)).join("") }] });
mkdirSync(PREVIEW, { recursive: true });
const c = await launch();
writeFileSync(`${PREVIEW}/lineup.png`, await draw(c, compose(scene(people), { box: [0, 0, W, H], w: 1600, h: 467 }), 1600, 467, { format: "png" }));
writeFileSync(`${PREVIEW}/walkers.png`, await draw(c, compose(scene(walkers), { box: [0, 0, W, H], w: 1600, h: 467 }), 1600, 467, { format: "png" }));
await c.close();
console.log("ok");
