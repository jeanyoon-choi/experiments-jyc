// The ranked web's shape, its limits and its default parameters (the model itself: model.ts).

export const MAX_PAGES = 1_000;
export const DEFAULT_PAGES = 100;
export const DEFAULT_DAMPING = 0.85;
export const DAMPING_RANGE = [0.5, 0.95] as const;
/** Uniform floor in appeal, in units of 1/N: small favours high rank, large is even. */
export const FLOOR_RANGE = [0.05, 20] as const;
/** Candidate links one page keeps. */
export const MAX_CANDIDATES = 5;
/** Disconnected groups (echo chambers): links form only within a group. */
export const MAX_GROUPS = 4;
export const DEFAULT_DIVERSITY = 0.6;

/**
 * One group's character, relative to the parameters the panel sets: its share
 * of the pages (and of new pages), a shift in its pages' mean log quality, and
 * multipliers on the appeal floor (small: hub-dominated, large: even), how fast
 * attention follows appeal, and link discovery.
 */
export type GroupProfile = {
  share: number;
  quality: number;
  floor: number;
  adaptation: number;
  discovery: number;
};

export type Candidate = { target: number; weight: number; fading: boolean };

export type RankedWeb = {
  size: number;
  readonly out: Candidate[][];
  readonly rank: Float64Array;
  /** Log of each page's hidden quality. */
  readonly quality: Float64Array;
  /** Each page's fatigue from holding more than `burstAt` times its share. */
  readonly fatigue: Float64Array;
  damping: number;
  randomState: number;
  /** Number of groups; 1 is one connected web. */
  groups: number;
  /** Each page's group. Automatic links stay inside it; only a hand-drawn link crosses. */
  readonly group: Uint8Array;
  readonly profiles: readonly GroupProfile[];
  /** Pages per group. */
  readonly groupSize: Uint16Array;
};

export type WebParameters = {
  /** Appeal floor, in units of 1/N. */
  floor: number;
  /** λ: how fast attention follows appeal, per second. */
  adaptation: number;
  /** Rate per page per second of discovering a new candidate. */
  discovery: number;
  /** A page tires above this many times its share 1/N, until it bursts. */
  burstAt: number;
  /** Seconds over which fatigue wears off. */
  recovery: number;
};

export const DEFAULT_PARAMETERS: WebParameters = {
  floor: 3,
  adaptation: 0.6,
  discovery: 0.25,
  burstAt: 50,
  recovery: 10,
};

/** Most log quality watching gives a page by default (영향 상한); it then reverts like any other quality. */
export const ATTENDED_QUALITY = 1.5;
