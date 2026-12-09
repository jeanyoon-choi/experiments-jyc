// 치환 (pc/2d-mobiles/5): what each part of a tile is, and the word its cell reads.
// /4 made one cell of a whole layer (an app's bar, a post). Here a cell is one
// part of it, as SCC's substitution/3 has it: a name, a handle, the minutes
// since posting, a count, an icon, a photograph, a face, a line of copy. The
// painters record their parts as they paint (paint/kit.ts); this file reads
// them. Three readings (칸이 읽는 것):
// - keyword: what circulates. Every part of a tile about a keyword of the main
//   screen reads that keyword ("AI AI AI AI", the artist's notes 1118); a tile
//   about none reads its parts as under `element`.
// - element: what each part is (NAME, HANDLE, TIME, COUNT, LIKE, PHOTO).
// - command: SCC's 규율 vocabulary, by what the part does (`semantic.ts` there).
// Pure, and used on both sides: the main thread says what a tile's cells read
// (`readingOf`), the painting worker sets each part's word (`wordOf`).

import type { CellReading, Part, TileSpec } from "../paint/types";

export const WORDS = { keyword: 0, element: 1, command: 2 } as const;

/** Painted tiles that are no part of the interface, and get no cells: the heart a like throws. */
const NO_CELLS = new Set(["system.heart"]);
const APPS = new Set(["instagram", "reels", "tiktok", "x", "facebook", "linkedin", "tinder", "yelp", "netflix", "news", "stocks", "shop", "messages"]);

/**
 * What a tile's cells read, or null for a tile with no cells (the goldfish, a heart).
 * `label` gives a keyword as the screen names it.
 */
export function readingOf(spec: TileSpec, words: number, face: number, fill: boolean, label: (keyword: string) => string): CellReading | null {
  const [owner] = spec.painter.split(".") as [string, string];
  if (owner === "main" || owner === "sub" || NO_CELLS.has(spec.painter)) return null;
  const data = spec.data as { app?: string; sponsored?: boolean } | null;
  const app = APPS.has(owner) ? owner : (data?.app ?? null);
  return { words, face, fill, app, label: spec.keyword ? label(spec.keyword).toUpperCase() : null, ad: spec.painter === "system.ad" || data?.sponsored === true };
}

export const readingKey = (words: number, face: number, fill: boolean) => `${words}|${face}|${fill ? 1 : 0}`;

/**
 * Which of the four kinds of cell a part is; 화면 chooses among them (gl/shaders.ts):
 * 1 a picture (a photograph, a frame of video), 2 a face, 3 copy (body text, a title, a tag in it), 4 the interface
 * (everything else: names, handles, times, counts, icons, labels, boxes). 5 is the interface where it lies on a
 * picture (filters/cell-map.ts gives it): a cell of its own while the picture shows, the picture's cell once it does not.
 */
export const CLASS = { none: 0, picture: 1, face: 2, copy: 3, ui: 4, onPicture: 5 } as const;

export function classOf(part: Part) {
  if (part.kind === "media") return CLASS.picture;
  if (part.kind === "face") return CLASS.face;
  if (part.kind === "text" && (part.role === "copy" || part.role === "title" || part.role === "tag")) return CLASS.copy;
  return CLASS.ui;
}

// What each part is.
const ELEMENT: Record<string, string> = {
  name: "NAME",
  handle: "HANDLE",
  time: "TIME",
  count: "COUNT",
  tag: "TAG",
  title: "TITLE",
  copy: "TEXT",
  control: "BUTTON",
  face: "FACE",
  icon: "ICON",
  like: "LIKE",
  reply: "REPLY",
  repost: "REPOST",
  share: "SHARE",
  save: "SAVE",
  follow: "FOLLOW",
  search: "SEARCH",
  message: "MESSAGE",
  notify: "ALERT",
  post: "POST",
  home: "HOME",
  watch: "PLAY",
  more: "MORE",
  back: "BACK",
  profile: "PROFILE",
  menu: "MENU",
  select: "SELECT",
  rate: "RATING",
  track: "CHART",
  buy: "BUY",
  verify: "VERIFIED",
  price: "PRICE",
  logo: "LOGO",
  sound: "SOUND",
  rank: "RANK",
};
const VIDEO_APPS = new Set(["reels", "tiktok", "netflix"]);
const APP_WORDS: Record<string, string> = { shop: "DEALS" };

// SCC substitution's 규율 words (its `semantic.ts`): by what a part does, and by what it is.
const COMMAND: Record<string, string> = {
  name: "PERFORM",
  handle: "VERIFY",
  time: "SCHEDULE",
  count: "TRACK",
  tag: "OBEY",
  title: "OBEY",
  copy: "REPORT",
  control: "COMPLY",
  face: "CONFORM",
  icon: "COMPLY",
  like: "CONFORM",
  reply: "REPORT",
  repost: "REPEAT",
  share: "PERFORM",
  save: "REPEAT",
  follow: "OBEY",
  search: "TRACK",
  message: "REPORT",
  notify: "COMPLY",
  post: "PERFORM",
  home: "RETURN",
  watch: "REPEAT",
  more: "OPTIMIZE",
  back: "COMPLY",
  profile: "PERFORM",
  menu: "PLAN",
  select: "COMPLY",
  rate: "VERIFY",
  track: "TRACK",
  buy: "OBEY",
  verify: "VERIFY",
  price: "TRACK",
  logo: "RETURN",
  sound: "REPEAT",
  rank: "TRACK",
};
// The prominent media of each app has its own invitation. SCC's four platforms keep its reading
// (Instagram PERFORM, TikTok and YouTube REPEAT, X REPORT); the other apps are read the same way here, as in /4.
const MEDIA_COMMAND: Record<string, string> = {
  instagram: "PERFORM",
  reels: "REPEAT",
  tiktok: "REPEAT",
  x: "REPORT",
  facebook: "CONFORM",
  linkedin: "PERFORM",
  tinder: "CONFORM",
  yelp: "VERIFY",
  netflix: "REPEAT",
  news: "REPORT",
  stocks: "TRACK",
  shop: "OPTIMIZE",
  messages: "REPORT",
};

/** The word a part's cell reads; "" for a cell with none (a box, a line). */
export function wordOf(part: Part, cells: CellReading): string {
  if (part.kind === "box" || part.kind === "line") return "";
  if (cells.words === WORDS.keyword && cells.label) return cells.label;
  if (cells.words === WORDS.command) {
    if (part.kind === "media") return cells.ad ? "OBEY" : ((cells.app && MEDIA_COMMAND[cells.app]) || "CONFORM");
    if (part.kind === "app") return "RETURN";
    return COMMAND[part.role] ?? "COMPLY";
  }
  if (part.kind === "media") return cells.ad ? "AD" : cells.app && VIDEO_APPS.has(cells.app) ? "VIDEO" : "PHOTO";
  if (part.kind === "app") return (APP_WORDS[part.role] ?? part.role).toUpperCase();
  return ELEMENT[part.role] ?? (part.kind === "icon" ? "ICON" : "TEXT");
}

/** A keyword's colour, as a hue 0–1: the same keyword is the same colour on every glass, so its spread can be followed. */
export function hueOf(keyword: string) {
  let h = 2166136261;
  for (let index = 0; index < keyword.length; index += 1) h = Math.imul(h ^ keyword.charCodeAt(index), 16777619);
  // Golden-ratio steps keep neighbouring hashes far apart on the wheel.
  return (((h >>> 0) % 4096) * 0.61803398875) % 1;
}
