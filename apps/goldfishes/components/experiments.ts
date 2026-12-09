import type { ComponentType } from "react";

export type GoldfishExperiment = {
  key: string;
  legacyKeys?: readonly string[];
  area: "screen" | "pc";
  section: "default" | "2d" | "dated";
  date: string | null;
  /**
   * ISO date of its latest major revision: behaviour or meaning changed at the
   * user's request (not renames, moves, config, docs or refactors). The date
   * view lists the experiment under this date; dated archives keep `date`.
   */
  updated?: string;
  phrase: string;
  load: () => Promise<{ default: ComponentType }>;
};

export const goldfishExperiments: readonly GoldfishExperiment[] = [
  { key: "pc/archive/native-windows/1", legacyKeys: ["pc/native-windows/1", "pc/0915/1"], area: "pc", section: "dated", date: "2026-09-15", phrase: "Native desktop · preserved configurable baseline", load: () => import("./pc/archive/native-windows/1/controller") },
  { key: "pc/archive/native-windows/2", legacyKeys: ["pc/native-windows/2", "pc/0915/2"], area: "pc", section: "dated", date: "2026-09-15", phrase: "Native windows · accumulation, drift and interrupted attention", load: () => import("./pc/archive/native-windows/2/controller") },
  { key: "pc/archive/native-windows/3", legacyKeys: ["pc/native-windows/3", "pc/0915/3"], area: "pc", section: "dated", date: "2026-09-15", phrase: "Return and interrupt · new pages mixed with random tab revisits", load: () => import("./pc/archive/native-windows/3/controller") },
  {
    key: "screen/archive/default",
    legacyKeys: ["screen/default", "default", "3d/1"],
    area: "screen",
    section: "default",
    date: null,
    phrase: "Orthographic 3D goldfish attraction field",
    load: () => import("./screen/archive/default"),
  },
  {
    key: "screen/archive/2d/1",
    legacyKeys: ["screen/2d/1", "2d/1"],
    area: "screen",
    section: "2d",
    date: null,
    phrase: "Glyph swarm and media attention cells",
    load: () => import("./screen/archive/2d/1"),
  },
  {
    key: "screen/archive/attraction-targets/1",
    legacyKeys: ["screen/attraction-targets/1", "screen/0804/tube", "0804/tube", "3d/2", "0804/1"],
    area: "screen",
    section: "dated",
    date: "2026-08-04",
    phrase: "Tube stations as persistent attraction targets",
    load: () => import("./screen/archive/attraction-targets/1"),
  },
  {
    key: "screen/archive/attraction-targets/2",
    legacyKeys: ["screen/attraction-targets/2", "screen/0804/html", "0804/html"],
    area: "screen",
    section: "dated",
    date: "2026-08-04",
    phrase: "Live HTML forms as bidirectional attraction targets",
    load: () => import("./screen/archive/attraction-targets/2"),
  },
  {
    key: "screen/archive/attraction-targets/3",
    legacyKeys: ["screen/attraction-targets/3", "screen/0804/node-edge", "0804/node-edge"],
    area: "screen",
    section: "dated",
    date: "2026-08-04",
    phrase: "Entropy-generated 3D topology as a persistent attraction field",
    load: () => import("./screen/archive/attraction-targets/3"),
  },
  {
    key: "screen/archive/pillars/1",
    legacyKeys: ["screen/pillars/1", "screen/0804/pillars", "0804/pillars", "3d/3", "0804/2"],
    area: "screen",
    section: "dated",
    date: "2026-08-04",
    phrase: "Randomized vertical attention pillars",
    load: () => import("./screen/archive/pillars/1"),
  },
  {
    key: "screen/archive/pillars/2",
    legacyKeys: ["screen/pillars/2", "screen/0806/side-view", "0806/side-view"],
    area: "screen",
    section: "dated",
    date: "2026-08-06",
    phrase: "Pillars fork with a side-on initial view",
    load: () => import("./screen/archive/pillars/2"),
  },
  {
    key: "screen/archive/media-grid/1",
    legacyKeys: ["screen/media-grid/1", "screen/0806/compositional-grid", "0806/compositional-grid"],
    area: "screen",
    section: "dated",
    date: "2026-08-06",
    phrase: "Locally reconfiguring composite media grid",
    load: () => import("./screen/archive/media-grid/1"),
  },
  {
    key: "screen/archive/pillars/3",
    legacyKeys: ["screen/pillars/3", "screen/0806/duration", "0806/duration"],
    area: "screen",
    section: "dated",
    date: "2026-08-06",
    phrase: "Temporal pillars accumulating beneath a fixed present",
    load: () => import("./screen/archive/pillars/3"),
  },
  {
    key: "screen/archive/pillars/4",
    legacyKeys: ["screen/pillars/4", "screen/0806/temporal-decay", "0806/temporal-decay"],
    area: "screen",
    section: "dated",
    date: "2026-08-06",
    phrase: "Short-lived active strata leaving frozen pillars",
    load: () => import("./screen/archive/pillars/4"),
  },
  {
    key: "screen/archive/keyword-field/2",
    legacyKeys: ["screen/keyword-field/2", "screen/0908/aggregated", "0908/aggregated"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "A goldfish school attending a spreading keyword field",
    load: () => import("./screen/archive/keyword-field/2"),
  },
  {
    key: "screen/archive/keyword-field/1",
    legacyKeys: ["screen/keyword-field/1", "screen/0908/dots", "0908/dots"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Instagram/4 keyword field preserved unchanged",
    load: () => import("./screen/archive/keyword-field/1"),
  },
  {
    key: "screen/archive/overlay-3d/1",
    legacyKeys: ["screen/overlay-3d/1", "screen/0908/overlay", "0908/overlay"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Original Instagram/4 field with a transparent goldfish school",
    load: () => import("./screen/archive/overlay-3d/1"),
  },
  {
    key: "screen/archive/overlay-3d/2",
    legacyKeys: ["screen/overlay-3d/2", "screen/0908/overlay-2", "0908/overlay-2"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Original 3D goldfish school with configurable keyword surfaces",
    load: () => import("./screen/archive/overlay-3d/2"),
  },
  {
    key: "screen/archive/overlay-3d/3",
    legacyKeys: ["screen/overlay-3d/3", "screen/0908/overlay-3", "0908/overlay-3"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Original 3D goldfish school with switchable technology typefaces",
    load: () => import("./screen/archive/overlay-3d/3"),
  },
  {
    key: "screen/archive/overlay-3d/4",
    legacyKeys: ["screen/overlay-3d/4", "screen/0908/overlay-4", "0908/overlay-4"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Recorded underwater textures from goldfish approach events",
    load: () => import("./screen/archive/overlay-3d/4"),
  },
  {
    key: "screen/archive/overlay-3d/5",
    legacyKeys: ["screen/overlay-3d/5", "screen/0908/overlay-5", "0908/overlay-5"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Slower, roomier attention field with approach rings initially hidden",
    load: () => import("./screen/archive/overlay-3d/5"),
  },
  {
    key: "screen/archive/overlay-2d/1",
    legacyKeys: ["screen/overlay-2d/1", "screen/0908/overlay-2d", "0908/overlay-2d"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Original Instagram/4 field with Canvas2D goldfish glyphs",
    load: () => import("./screen/archive/overlay-2d/1"),
  },
  {
    key: "screen/archive/overlay-2d/2",
    legacyKeys: ["screen/overlay-2d/2", "screen/0908/overlay-2d-2", "0908/overlay-2d-2"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Persistent individual goldfish trails replacing influence edges",
    load: () => import("./screen/archive/overlay-2d/2"),
  },
  {
    key: "screen/archive/overlay-2d/3",
    legacyKeys: ["screen/overlay-2d/3", "screen/0908/overlay-2d-3", "0908/overlay-2d-3"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Local attention and trail memory co-evolving with the keyword field",
    load: () => import("./screen/archive/overlay-2d/3"),
  },
  {
    key: "screen/archive/overlay-2d/4",
    legacyKeys: ["screen/overlay-2d/4", "screen/0908/overlay-2d-4", "0908/overlay-2d-4"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Explicit fish targets, attention contact and keyword propagation",
    load: () => import("./screen/archive/overlay-2d/4"),
  },
  {
    key: "screen/archive/attention-print/1",
    legacyKeys: ["screen/attention-print/1", "screen/0908/attention-print", "0908/attention-print"],
    area: "screen",
    section: "dated",
    date: "2026-09-08",
    phrase: "Serial technology signs interrupted by living attention and accumulated ink",
    load: () => import("./screen/archive/attention-print/1"),
  },
  {
    key: "screen/archive/tech-eyes/1",
    legacyKeys: ["screen/tech-eyes/1", "screen/0922/default", "0922/default"],
    area: "screen",
    section: "dated",
    date: "2026-09-22",
    phrase: "Preserved overlay-5 attention field as the 0922 baseline",
    load: () => import("./screen/archive/tech-eyes/1"),
  },
  {
    key: "screen/archive/tech-eyes/2",
    legacyKeys: ["screen/tech-eyes/2", "screen/tech-eyes/3", "screen/0922/interactive", "0922/interactive"],
    area: "screen",
    section: "dated",
    date: "2026-09-28",
    phrase: "Click to place each story bubble freely among the goldfish",
    load: () => import("./screen/archive/tech-eyes/2"),
  },
  {
    key: "screen/bubble/1",
    area: "screen",
    section: "dated",
    date: "2026-10-20",
    phrase: "SCC bubble/3's PageRank foam raft and goldfish, opening on 기본값 3",
    load: () => import("./screen/bubble/1"),
  },
  {
    key: "screen/bubble/2",
    area: "screen",
    section: "dated",
    date: "2026-10-20",
    phrase: "bubble/1's raft with every bubble a lobe of Koons's coated mirror steel",
    load: () => import("./screen/bubble/2"),
  },
  {
    key: "screen/bubble/3",
    area: "screen",
    section: "dated",
    date: "2026-10-22",
    phrase: "bubble/2's raft as a material lab: physically based parameters, a view from above or the side, looks to switch between",
    load: () => import("./screen/bubble/3"),
  },
  {
    key: "screen/bubble/4",
    area: "screen",
    section: "dated",
    date: "2026-10-22",
    updated: "2026-10-24",
    phrase: "bubble/3 copied as the start of the goldfish's lifecycle",
    load: () => import("./screen/bubble/4"),
  },
  {
    key: "screen/bubble/5",
    area: "screen",
    section: "dated",
    date: "2026-10-25",
    phrase: "bubble/4 with its pages shown as 3D objects — AI sparkle, cloud, GPU, robot — in the bubbles' material",
    load: () => import("./screen/bubble/5"),
  },
  {
    key: "screen/bubble/6",
    area: "screen",
    section: "dated",
    date: "2026-10-25",
    updated: "2026-10-26",
    phrase: "bubble/5 with the web's attention bounded and tiring: it keeps churning without a few pages taking it all",
    load: () => import("./screen/bubble/6"),
  },
  {
    key: "screen/bubble/7",
    area: "screen",
    section: "dated",
    date: "2026-10-27",
    updated: "2026-11-07",
    phrase: "bubble/6 with an object lab: one object at a time, morphing like liquid metal from one shape into the next, its settings shared with the raft",
    load: () => import("./screen/bubble/7"),
  },
  {
    key: "screen/bubble/8",
    area: "screen",
    section: "dated",
    date: "2026-11-03",
    updated: "2026-11-07",
    phrase: "bubble/7 beyond Koons's steel: materials to switch (liquid, gel, plaster and marble, concrete, glass, a maximal mix), objects in groups (tech logos, celebrity heads, currency signs) and up to 1,000 goldfish",
    load: () => import("./screen/bubble/8"),
  },
  {
    key: "screen/bubble/9",
    area: "screen",
    section: "dated",
    date: "2026-11-05",
    updated: "2026-11-24",
    phrase: "bubble/8 with its bugs fixed, as the ground for a new vocabulary of signs",
    load: () => import("./screen/bubble/9"),
  },
  {
    key: "screen/simulation/0",
    legacyKeys: ["simulation/0"],
    area: "screen",
    section: "dated",
    date: "2026-11-18",
    phrase: "The logic apart from the visuals: two myopic agents (model M9) — goldfish after something less boring, bubbles after their own audience — and nothing new unless a finger is drawn across the field",
    load: () => import("./screen/simulation/0"),
  },
  {
    key: "screen/simulation/1",
    area: "screen",
    section: "dated",
    date: "2026-11-24",
    updated: "2026-11-25",
    phrase: "bubble/9's body with its decisions made the agents' own: a bubble is as large as the goldfish it holds, a goldfish swims free until a bubble is worth it, and a finger drawn across the screen lays new bubbles",
    load: () => import("./screen/simulation/1"),
  },
  {
    key: "screen/simulation/2",
    area: "screen",
    section: "dated",
    date: "2026-11-25",
    updated: "2026-12-05",
    phrase: "bubble/9's circulation kept and its dice taken out: a bubble that holds too much tires and bursts, a bubble that changes takes its neighbour's disposition and object, goldfish have tastes, and new bubbles come only from a finger drawn across the screen",
    load: () => import("./screen/simulation/2"),
  },
  {
    key: "screen/simulation/3",
    area: "screen",
    section: "dated",
    date: "2026-12-04",
    updated: "2026-12-04",
    phrase: "simulation/2 with a 2D image texture to try: the bubbles keep their outlines and hold flat pictures that move as the model does — a bubble takes its sender's picture, which floods in, and touching bubbles' pictures run into one another",
    load: () => import("./screen/simulation/3"),
  },
  {
    key: "screen/simulation/4",
    area: "screen",
    section: "dated",
    date: "2026-12-05",
    updated: "2026-12-09",
    phrase: "simulation/3's raft of 800 bubbles with the pictures in versions to compare: v1 the photographs (cats, kisses, politicians), v2 to v4 generated pictures of news, market, tech and gossip, opening on v4, the charged moments; the objects are the signs that carry them (logos, currencies, app icons)",
    load: () => import("./screen/simulation/4"),
  },
  {
    key: "screen/simulation/reference/agent-models",
    area: "screen",
    section: "dated",
    date: "2026-11-24",
    phrase: "Reference, not a model to follow: a specimen book of 24 agent-based models, each with its diagram, equations, a simulation to run and its paper",
    load: () => import("./screen/simulation/reference/agent-models"),
  },
  {
    key: "pc/3d-mobiles/1",
    area: "pc",
    section: "dated",
    date: "2026-11-13",
    phrase: "A light trial: the goldfish in a white studio holding an oversized upright mobile by its edges, the screen a feed of short clips that keeps being swiped on; one fish, or a hundred in a grid",
    load: () => import("./pc/3d-mobiles/1"),
  },
  {
    key: "pc/3d-mobiles/2",
    area: "pc",
    section: "dated",
    date: "2026-11-23",
    phrase: "2d-mobiles/2 in three dimensions: a wall of a hundred goldfish each holding a mobile, its glass running that experiment's working app interfaces",
    load: () => import("./pc/3d-mobiles/2"),
  },
  {
    key: "pc/2d-mobiles/1",
    legacyKeys: ["pc/mobiles/1"],
    area: "pc",
    section: "dated",
    date: "2026-10-27",
    phrase: "One phone per goldfish: each bubble it reaches arrives as the same hype event in hyper-real clones of eight apps, over socket feed/1",
    load: () => import("./pc/2d-mobiles/1"),
  },
  {
    key: "pc/2d-mobiles/2",
    legacyKeys: ["pc/mobiles/2"],
    area: "pc",
    section: "dated",
    date: "2026-10-28",
    phrase: "From zero after mobiles/1: every phone moves every moment on one GPU compositor, each strike an interrupt you see, the goldfish its thumb",
    load: () => import("./pc/2d-mobiles/2"),
  },
  {
    key: "pc/2d-mobiles/3",
    area: "pc",
    section: "dated",
    date: "2026-11-24",
    phrase: "2d-mobiles/2 with no device around the glass: only the mobiles' screens in a grid, its gaps, margins, columns, corners and cut all options",
    load: () => import("./pc/2d-mobiles/3"),
  },
  {
    key: "pc/2d-mobiles/4",
    area: "pc",
    section: "dated",
    date: "2026-11-25",
    phrase: "2d-mobiles/3 with filters over its honest interface: each layer a cell reading its keyword, the water the goldfish moves, each glass through its goldfish's eye",
    load: () => import("./pc/2d-mobiles/4"),
  },
  {
    key: "pc/2d-mobiles/5",
    area: "pc",
    section: "dated",
    date: "2026-12-08",
    updated: "2026-12-09",
    phrase: "2d-mobiles/4 with its 치환 taken down a level: a cell is no longer a whole layer but each part of it, a name, a handle, a count, an icon, a photograph, a line of copy, so UI만 leaves only the photographs",
    load: () => import("./pc/2d-mobiles/5"),
  },
  {
    key: "pc/archive/news-phones/1",
    legacyKeys: ["pc/news-phones/1", "pc/0908/default"],
    area: "pc",
    section: "dated",
    date: "2026-09-08",
    phrase: "Independent keyword-driven news phones, one per goldfish",
    load: () => import("./pc/archive/news-phones/1"),
  },
  {
    key: "pc/archive/news-phones/2",
    legacyKeys: ["pc/news-phones/2", "pc/0908/variations"],
    area: "pc",
    section: "dated",
    date: "2026-09-08",
    phrase: "Mobile colour and keyword surface variations",
    load: () => import("./pc/archive/news-phones/2"),
  },
  {
    key: "pc/archive/image-search/1",
    legacyKeys: ["pc/image-search/1", "pc/0910/image-search"],
    area: "pc",
    section: "dated",
    date: "2026-09-10",
    phrase: "Desktop image-search grammar under subsecond technology-query replacement",
    load: () => import("./pc/archive/image-search/1"),
  },
];

// Dated archives stay addressable as `/<area>/<MMDD>`: an experiment belongs to
// the archive of its registry date and to any former dated folder in its
// legacy keys.
export function getGoldfishDateKey(date: string) {
  return date.slice(5).replace("-", "");
}

export const goldfishExperimentDateKeys = Array.from(
  new Set(
    goldfishExperiments.flatMap((experiment) =>
      experiment.date === null ? [] : [getGoldfishDateKey(experiment.date)],
    ),
  ),
);

export function findGoldfishExperiment(path: readonly string[]) {
  const key = path.join("/");
  return goldfishExperiments.find(
    (experiment) =>
      experiment.key === key || experiment.legacyKeys?.includes(key),
  );
}

export function getGoldfishExperimentsForDate(
  dateKey: string,
  area: GoldfishExperiment["area"] = "screen",
) {
  return goldfishExperiments.filter(
    (experiment) =>
      experiment.area === area &&
      experiment.section === "dated" &&
      experiment.date !== null &&
      (getGoldfishDateKey(experiment.date) === dateKey ||
        experiment.legacyKeys?.some((key) =>
          key.startsWith(`${area}/${dateKey}/`),
        )),
  );
}
