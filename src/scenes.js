/**
 * The painted scenes, as the asset sheet lists them: each file in /media (karm-[page]-[scene].webp,
 * with a -mobile version for phones), its sizes, and its alt text. Text never goes in a picture:
 * labels and headlines are written in the page.
 */
export const MEDIA = "/media/";

/** Phones get the taller compositions (the sheet's mobile sizes). */
export const PHONE = "(max-width: 700px)";

export const SCENES = {
  homeHero: {
    file: "karm-home-hero", size: [2400, 1350], phone: [1080, 1440], hero: true,
    alt: "Oil painting of a landscape at dawn: a road lifts from an open book on a desk and winds over the hills to a lit building on the far ridge, a research team walking up it, one ahead pointing the way.",
  },
  /** The KARM intro film (V02) starts from this still; it keeps its wide frame on phones too. */
  karmIntro: {
    file: "karm-intro-book", size: [1920, 1080],
    alt: "Oil painting of an open book on a desk whose pages rise into hills and a winding road towards a sunrise."
  },
  homeCropBurning: {
    file: "karm-home-crop-burning", size: [2000, 1200], phone: [1080, 1350],
    alt: "Oil painting of stubble fields where two farmers stand by a tractor, a government building where two officials talk, a locked gate between them, and two researchers laying a bridge across the stream that divides them.",
  },
  homeClosing: {
    file: "karm-home-closing-chairs", size: [1800, 1000], phone: [1080, 1200],
    alt: "Oil painting of two armchairs and a teapot with cups on a small table by a tall sunny window.",
  },
  doorClosed: {
    file: "karm-locked-door-closed", size: [2000, 1200], phone: [1080, 1350],
    alt: "Painted dining room with a long table laid for a meal, four guests seated along it and waiting, and a tall burgundy door at the back locked with a padlock.",
  },
  doorOpen: {
    file: "karm-locked-door-open", size: [2000, 1200], phone: [1080, 1350],
    alt: "The same painted dining room with the door now open, two more guests coming in through it, daylight flowing in across the floor and a path leading away outside.",
  },
  karmClosing: {
    file: "karm-closing-road", size: [2400, 900], phone: [1080, 1100],
    alt: "Painted winding road over the hills: two people confer over papers at the milestone, a man by the signpost reads its boards, and at the lit house someone waves a traveller in.",
  },
  storyBefore: {
    file: "karm-story-1-before", size: [1800, 1200], phone: [1080, 1350],
    alt: "Painted seminar room where a research team of four meets round a table with notebooks and a seedling, one of them standing at a pinboard of notes.",
  },
  storySlows: {
    file: "karm-story-2-slows", size: [1800, 1200], phone: [1080, 1350],
    alt: "Painted Punjab countryside: a tractor on a road blocked by a large burgundy rock, three farmers talking on the near side of it and two officials beyond.",
  },
  storyFindsWay: {
    file: "karm-story-3-finds-way", size: [1800, 1200], phone: [1080, 1350],
    alt: "Painted community centre with its door lit, where a worker hands a visitor a folder; outside, people on the benches, an elder at the notice board, a child and a man in a wheelchair by the road.",
  },
  storiesPanorama: {
    file: "karm-stories-panorama", size: [4800, 1200], phone: [1080, 900],
    alt: "A wide painted strip joining the three stories along one road: a team setting out from a university, a road blocked by a rock with farmers and officials either side, and a community gathered outside a centre.",
  },
  aboutDishes: {
    file: "karm-about-dishes", size: [1800, 1000], phone: [1080, 1200],
    alt: "Painted dining room with a long table laid for eight, a covered silver dish in the middle and every chair empty.",
  },
  chatPlane: {
    file: "karm-chat-plane", size: [1600, 900], phone: [1080, 900],
    alt: "Oil painting of a folded paper plane lifting out of an open envelope on a ribbon into a morning sky.",
  },
  notFound: {
    file: "karm-404-signpost", size: [1600, 1000], phone: [1080, 1200],
    alt: "Painted signpost with blank arrows pointing in different directions on a quiet hill, with a paper plane above.",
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
    thumb: "karm-thumb-story-1", thumbAlt: "A research team round a table with a seedling, one of them at the pinboard, in a painted seminar room.",
  },
  {
    id: "journey-slows", stage: "When the Journey Slows Down", scene: "storySlows",
    thumb: "karm-thumb-story-2", thumbAlt: "Farmers and officials either side of a large burgundy rock blocking a painted countryside road.",
  },
  {
    id: "research-finds-its-way", stage: "When Research Finds Its Way", scene: "storyFindsWay",
    thumb: "karm-thumb-story-3", thumbAlt: "People gathered on benches outside a painted community centre, a man in a wheelchair among them.",
  },
];
