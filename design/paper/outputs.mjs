/**
 * Every file the site uses, with its size and byte budget: desktop under 250KB, mobile under
 * 150KB, the hero under 400KB, its transparent layers under 300KB, thumbnails under 80KB.
 */
import { hero, closingRoad, chatPlane, signpostScene } from "./outdoor.mjs";
import { doorClosed, doorOpen, dishes, closingChairs, letsTalk, introBook } from "./interiors.mjs";
import { storyBefore, storySlows, storyFindsWay, storiesPanorama, cropBurning } from "./stories.mjs";
import { paperGrain, washOf, hillsDivider, linenTile } from "./textures.mjs";

const KB = 1024;

/** A scene's desktop file and its phone file (its own composition, or a crop of the wide one). */
function pair(name, scene, [w, h], [pw, ph], { budget = 250 * KB, phoneBudget = 150 * KB, also } = {}) {
  const wide = scene(), tall = () => scene({ phone: true });
  return [
    { name, scene, w, h, box: [0, 0, wide.W, wide.H], budget, also },
    { name: `${name}-mobile`, scene: tall, w: pw, h: ph, box: tall().phone, budget: phoneBudget },
  ];
}

/** A thumbnail cropped from its scene, centred on the subject. */
const thumb = (name, scene) => ({ name, scene, w: 800, h: 600, box: scene().thumb, budget: 80 * KB, grade: true });

/** One file of a scene at its own size. */
const one = (name, scene, w, h, budget = 250 * KB, extra = {}) => ({ name, scene, w, h, box: [0, 0, scene().W, scene().H], budget, ...extra });

/** Cut-out layers for parallax: the back layer opaque, the others transparent. */
function layers(name, scene, [w, h], list) {
  const s = scene();
  return list.map(([suffix, only, transparent]) => ({ name: `${name}-${suffix}`, scene, w, h, box: [0, 0, s.W, s.H], only, transparent, budget: 300 * KB }));
}

export const OUTPUTS = [
  ...pair("karm-home-hero", hero, [2400, 1350], [1080, 1440], { budget: 400 * KB, also: [{ name: "karm-home-hero-1x", w: 1200, budget: 150 * KB }] }),
  ...layers("karm-home-hero", hero, [2400, 1350], [["back", ["sky"]], ["hills", ["hills"], true], ["near", ["near"], true], ["desk", ["desk"], true]]),
  one("karm-intro-book", introBook, 1920, 1080),
  ...pair("karm-home-crop-burning", cropBurning, [2000, 1200], [1080, 1125]),
  ...pair("karm-home-closing-chairs", closingChairs, [1800, 1000], [1080, 1200]),
  ...pair("karm-locked-door-closed", doorClosed, [2000, 1200], [1080, 1215]),
  ...pair("karm-locked-door-open", doorOpen, [2000, 1200], [1080, 1215]),
  ...pair("karm-closing-road", closingRoad, [2400, 900], [1080, 1100]),
  ...pair("karm-story-1-before", storyBefore, [1800, 1200], [1080, 1215]),
  ...pair("karm-story-2-slows", storySlows, [1800, 1200], [1080, 1215]),
  ...pair("karm-story-3-finds-way", storyFindsWay, [1800, 1200], [1080, 1215]),
  thumb("karm-thumb-story-1", storyBefore), thumb("karm-thumb-story-2", storySlows), thumb("karm-thumb-story-3", storyFindsWay),
  ...pair("karm-stories-panorama", storiesPanorama, [4800, 1200], [1080, 900], { budget: 400 * KB }),
  ...pair("karm-about-dishes", dishes, [1800, 1000], [1080, 1200]),
  ...pair("karm-chat-plane", chatPlane, [1600, 900], [1080, 900]),
  ...layers("karm-chat-plane", chatPlane, [1600, 900], [["sky", ["sky"]], ["flight", ["flight"], true]]),
  ...pair("karm-404-signpost", signpostScene, [1600, 1000], [1080, 1200]),
  ...pair("karm-practice-lets-talk", letsTalk, [1800, 1000], [1080, 1200]),
  one("karm-tex-paper-grain", paperGrain, 1024, 1024, 120 * KB), one("karm-tex-linen", linenTile, 1024, 1024, 120 * KB),
  one("karm-bg-wash-mint", washOf("#CFE8DC"), 1600, 1000, 60 * KB), one("karm-bg-wash-rose", washOf("#E8C4C4"), 1600, 1000, 60 * KB),
  one("karm-bg-wash-buttercream", washOf("#FBE9B7"), 1600, 1000, 60 * KB), one("karm-bg-wash-blue", washOf("#C9DDEE"), 1600, 1000, 60 * KB),
  one("karm-divider-hills", hillsDivider, 2400, 240, 60 * KB, { transparent: true }),
];
