/**
 * The paper scenes, as the asset sheet lists them: each file in /media (karm-[page]-[scene].webp,
 * with a -mobile version for phones), its sizes, and its alt text. Text never goes in a picture:
 * labels and headlines are written in the page.
 */
export const MEDIA = "/media/";

/** Phones get the taller compositions (the sheet's mobile sizes). */
export const PHONE = "(max-width: 700px)";

export const SCENES = {
  homeHero: {
    file: "karm-home-hero", size: [2400, 1350], phone: [1080, 1440], hero: true,
    alt: "Layered paper landscape at dawn: an open book on a desk, a road of paper lifting from its pages and winding over the hills to a lit building on the far ridge, with paper planes gliding across the sky.",
  },
  /** The KARM intro film (V02) starts from this still; it keeps its wide frame on phones too. */
  karmIntro: {
    file: "karm-intro-book", size: [1920, 1080],
    alt: "Paper scene of an open book on a desk whose pages rise into hills and a winding road towards a sunrise."
  },
  homeCropBurning: {
    file: "karm-home-crop-burning", size: [2000, 1200], phone: [1080, 1350],
    alt: "Paper scene of stubble fields with a tractor on one side and a government building on the other, a locked gate between them, and a paper bridge being laid across the stream that divides them.",
  },
  homeClosing: {
    file: "karm-home-closing-chairs", size: [1800, 1000], phone: [1080, 1200],
    alt: "Paper scene of two armchairs and a teapot with cups on a small table by a tall sunny window.",
  },
  doorClosed: {
    file: "karm-locked-door-closed", size: [2000, 1200], phone: [1080, 1350],
    alt: "Paper dining room with a long table laid for a meal, the chairs empty, and a tall burgundy door at the back locked with a padlock.",
  },
  doorOpen: {
    file: "karm-locked-door-open", size: [2000, 1200], phone: [1080, 1350],
    alt: "The same paper dining room with the door now open, daylight flowing in across the floor and a path leading away outside.",
  },
  karmClosing: {
    file: "karm-closing-road", size: [2400, 900], phone: [1080, 1100],
    alt: "Paper winding road over the hills from a milestone, past a signpost, to a small house with a lit window.",
  },
  storyBefore: {
    file: "karm-story-1-before", size: [1800, 1200], phone: [1080, 1350],
    alt: "Paper seminar room with a round table, notebooks and cups at each place, a seedling in a pot in the middle and a pinboard of notes on the wall.",
  },
  storySlows: {
    file: "karm-story-2-slows", size: [1800, 1200], phone: [1080, 1350],
    alt: "Paper Punjab countryside with stubble fields, a farmhouse and a water tower, a tractor on a road that is blocked by a large burgundy rock.",
  },
  storyFindsWay: {
    file: "karm-story-3-finds-way", size: [1800, 1200], phone: [1080, 1350],
    alt: "Paper community centre with its door lit, a notice board and benches outside, a rooted tree beside it, and the road continuing past a flag into the distance.",
  },
  storiesPanorama: {
    file: "karm-stories-panorama", size: [4800, 1200], phone: [1080, 900],
    alt: "A wide paper strip joining the three stories along one road: a university, a countryside road blocked by a rock, and a community centre.",
  },
  aboutDishes: {
    file: "karm-about-dishes", size: [1800, 1000], phone: [1080, 1200],
    alt: "Paper dining room with a long table laid for eight, a covered silver dish in the middle and every chair empty.",
  },
  chatPlane: {
    file: "karm-chat-plane", size: [1600, 900], phone: [1080, 900],
    alt: "A folded paper plane lifting out of an open envelope on a paper ribbon into a morning sky.",
  },
  notFound: {
    file: "karm-404-signpost", size: [1600, 1000], phone: [1080, 1200],
    alt: "A paper signpost with blank arrows pointing in different directions on a quiet hill, with a paper plane above.",
  },
  practiceTalk: {
    file: "karm-practice-lets-talk", size: [1800, 1000], phone: [1080, 1200],
    alt: "Two empty chairs facing each other with a lit lamp on a small table between them, in a quiet room with two windows.",
  },
};

/** The three stories, in the order of the journey, each with its thumbnail (a crop of its scene). */
export const STORIES = [
  {
    id: "before-the-journey", stage: "Before the Journey Begins", scene: "storyBefore",
    thumb: "karm-thumb-story-1", thumbAlt: "A round table with notebooks and a seedling in a pot, in a paper seminar room.",
  },
  {
    id: "journey-slows", stage: "When the Journey Slows Down", scene: "storySlows",
    thumb: "karm-thumb-story-2", thumbAlt: "A paper countryside road through stubble fields, blocked by a large burgundy rock.",
  },
  {
    id: "research-finds-its-way", stage: "When Research Finds Its Way", scene: "storyFindsWay",
    thumb: "karm-thumb-story-3", thumbAlt: "A paper community centre with benches outside and a road continuing past a flag.",
  },
];
