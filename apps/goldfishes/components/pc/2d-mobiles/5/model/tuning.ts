// The field's parameters, live from the option menu (controls/) and from
// the query (`?speed=1.4&death=limit`). All of it is the browser's own
// choreography; nothing upstream changes.

export const DEATHS = ["sleep", "limit", "off"] as const;
export type Death = (typeof DEATHS)[number];
export const DEATH_LABELS: Record<Death, string> = { sleep: "꺼짐", limit: "한도 무시", off: "끔" };

export type Tuning = {
  phones: number;
  /** Tempo of use, × (every gesture's length and every pause). */
  speed: number;
  /** Mean seconds between app changes on a phone. */
  hop: number;
  /** Shares of the four ways of changing app. */
  viaBanner: number;
  viaSwipe: number;
  viaSwitcher: number;
  viaHome: number;
  /** Share of a strike's notifications that are opened at once. */
  open: number;
  /** Full-screen ads and checkouts, per minute per phone. */
  ads: number;
  /** The goldfish as the thumb: 1 on, 0 off. */
  thumb: number;
  /** Size of the goldfish-thumb, ×. */
  thumbSize: number;
  death: Death;
  /** Strikes within 10 s that kill a phone (dopamine overdose, NOTES 1020). */
  overdose: number;
  /** Seconds without a new keyword that kill a phone (NOTES 1023: 10 s 정주하면 죽음). */
  stillness: number;
  /** Seconds a dead phone stays dark at least. */
  rest: number;
  /** How far a strong strike ripples to neighbouring phones, 0–1. */
  wave: number;
  /** 콘텐츠 동기: 0 each mobile its own (제각각), 1 every glass the same at the same moment (동시), 2 the same, reaching each mobile as a rumour does, a few first and their neighbours after them (전파). */
  together: number;
  /** 전파: seconds until the last mobile of the field has what the first one had. */
  spread: number;
  /** Field-wide synchrony when the strike rate surges: 1 on, 0 off. */
  sync: number;
  /** 1: the grid covers the viewport and runs over its edges, nothing left empty; 0: the whole grid fits inside, as pc/2d-mobiles/2. */
  cover: number;
  /** Columns of the grid; 0: as many as give the largest mobiles. */
  columns: number;
  /** Between mobiles, sideways and downwards: % of a mobile's width. */
  gapX: number;
  gapY: number;
  /** Around the grid: % of the viewport's width, and of its height. */
  marginX: number;
  marginY: number;
  /** A glass's corner radius, pt (a mobile's own is 55). */
  radius: number;
  /** pt cut off the top of every glass (the status bar's band is 54) and off its bottom (the home bar's is 34). */
  cropTop: number;
  cropBottom: number;
  /** The device's own top (status bar, island or punch hole): 1 shown, 0 not. */
  header: number;
  /** Device pixels per CSS pixel, at most. 3: the display's own on every current screen (user, 2026-11-25: the mobiles' picture set up properly; /2 stops at 2). */
  dpr: number;
  /** Tile px painted per px shown: above 1 a screen stays sharp while it scrolls and glides between pixels. */
  sharp: number;
  // The filters (필터; filters/, gl/post.ts). Everything off is pc/2d-mobiles/3 as it is.
  /** 치환, what a glass shows: 0 원본, 1 치환 (every part a cell), 2 콘텐츠만 (pictures and copy), 3 UI만 (every part but the photographs), 4 이미지만 (as UI만, the cells bare: only the photographs left). */
  sub: number;
  /** What a cell reads: 0 its tile's keyword, 1 what the part is, 2 a command. */
  words: number;
  /** 칸 크기: 0 the cells grown until they meet and cover the glass, 1 each cell the size of its own part. */
  fit: number;
  /** 서체, the face the words are set in (filters/word-paint.ts FACES): 0 Helvetica Neue Bold. */
  face: number;
  /** A cell's colour: 0 먹 (the ground alone), 1 its keyword's colour. */
  ink: number;
  /** The cells' ground: 0 white, 1 black, 2 each owner's own (light or dark). */
  ground: number;
  /** A cell's frame, pt. */
  frame: number;
  /** How much of a cell covers the interface under it, 0–1. */
  cells: number;
  /** 물결: how strongly the water the goldfish moves bends the glass, 0–1 (0: no water). */
  ripple: number;
  /** How the water is made: 0 rings worked out for each drop, 1 a stepped surface whose edges take a wave in, 2 one whose edges turn it back. */
  water: number;
  /** 어안: how far each glass bulges, 0–1 (0: flat). */
  lens: number;
  /** The lens's centre: 0 the middle of the glass, 1 the goldfish. */
  lensAt: number;
};

export const TUNING_DEFAULTS: Tuning = {
  phones: 200,
  speed: 1,
  hop: 3.6,
  viaBanner: 0.45,
  viaSwipe: 0.25,
  viaSwitcher: 0.15,
  viaHome: 0.15,
  open: 0.5,
  ads: 1.6,
  thumb: 0,
  thumbSize: 1,
  // No mobile ever goes dark here (user, 2026-11-25); 꺼짐 and 한도 무시 stay as options.
  death: "off",
  overdose: 32,
  stillness: 14,
  rest: 2.5,
  wave: 0.5,
  together: 0,
  spread: 2.5,
  sync: 1,
  // The arrangement (배치): change these to change what the route opens with.
  cover: 1,
  columns: 0,
  gapX: 2,
  gapY: 2,
  marginX: 0,
  marginY: 0,
  radius: 0,
  cropTop: 54,
  cropBottom: 0,
  header: 0,
  dpr: 3,
  sharp: 1.25,
  // The filters the route opens with, as /4 (user, 2026-11-25): keyword cells, black on white, with no frame, the goldfish's rings,
  // and its lens at full, travelling with it. `?sub=0&ripple=0&lens=0` is pc/2d-mobiles/3 as it is.
  // The route opens in preset 2 (user, 2026-12-09): 200 mobiles, 이미지만 on black, open water, no lens. Preset 1 is what it
  // opened in before (PRESETS below).
  sub: 4,
  words: 0,
  // Cells that cover the glass (user, 2026-12-08: the first /5, each cell its part's own size, left the glass mostly empty).
  fit: 0,
  face: 0,
  ink: 0,
  ground: 1,
  frame: 0,
  cells: 1,
  ripple: 0.75,
  water: 1,
  lens: 0,
  lensAt: 1,
};

/**
 * The route's presets, stepped through at the bottom left (controls/preset.tsx). A preset is the values it sets;
 * every key any preset sets is set by each (from the defaults where it names none), and the others are left as they are.
 */
export type Preset = { label: string; name: string; values: Partial<Tuning> };
export const PRESETS: readonly Preset[] = [
  { label: "1", name: "UI만", values: { phones: 100, sub: 3, ground: 0, ripple: 0.65, water: 0, lens: 1 } },
  { label: "2", name: "이미지만", values: {} },
];
const PRESET_KEYS = [...new Set(PRESETS.flatMap((preset) => Object.keys(preset.values)))] as (keyof Tuning)[];

export function withPreset(tuning: Tuning, preset: Preset): Tuning {
  return { ...tuning, ...Object.fromEntries(PRESET_KEYS.map((key) => [key, TUNING_DEFAULTS[key]])), ...preset.values };
}

/** Which preset the values now are; null when a value any preset sets is another. */
export function presetOf(tuning: Tuning) {
  return PRESETS.find((preset) => PRESET_KEYS.every((key) => tuning[key] === (preset.values[key] ?? TUNING_DEFAULTS[key]))) ?? null;
}

/** The most mobiles a field holds (gl/shaders.ts MAX_PHONES, less the one a field in step shows). */
export const PHONES_MAX = 200;
/** The screen's slots (socket feed/1): past this many mobiles, two share a slot. */
export const FEED_SLOTS = 64;

export type Range = { key: Exclude<keyof Tuning, "death">; label: string; min: number; max: number; step: number; format?: (value: number) => string };

export const RHYTHM_RANGES: readonly Range[] = [
  { key: "speed", label: "빠르기", min: 0.4, max: 6, step: 0.05, format: (v) => `${v.toFixed(2)}×` },
  { key: "hop", label: "앱 바뀌는 간격", min: 1, max: 12, step: 0.2, format: (v) => `${v.toFixed(1)}초` },
  { key: "open", label: "알림을 바로 여는 비율", min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)}%` },
  { key: "ads", label: "전면 광고·결제 (분당)", min: 0, max: 8, step: 0.2, format: (v) => v.toFixed(1) },
];

export const HOP_RANGES: readonly Range[] = [
  { key: "viaBanner", label: "알림 눌러 열기", min: 0, max: 1, step: 0.05 },
  { key: "viaSwipe", label: "홈 바 밀기", min: 0, max: 1, step: 0.05 },
  { key: "viaSwitcher", label: "앱 전환기", min: 0, max: 1, step: 0.05 },
  { key: "viaHome", label: "홈 화면 거쳐서", min: 0, max: 1, step: 0.05 },
];

export const FISH_RANGES: readonly Range[] = [
  { key: "thumb", label: "금붕어 엄지", min: 0, max: 1, step: 1, format: (v) => (v ? "켬" : "끔") },
  { key: "thumbSize", label: "금붕어 크기", min: 0.5, max: 3, step: 0.05, format: (v) => `${v.toFixed(2)}×` },
  { key: "overdose", label: "과자극 (10초 안 알림 수)", min: 4, max: 60, step: 1, format: (v) => String(v) },
  { key: "stillness", label: "정주 (새 키워드 없이 초)", min: 4, max: 60, step: 1, format: (v) => `${v}초` },
  { key: "rest", label: "꺼져 있는 시간", min: 0.5, max: 15, step: 0.5, format: (v) => `${v}초` },
];

export const FIELD_RANGES: readonly Range[] = [
  { key: "phones", label: "폰 수", min: 1, max: PHONES_MAX, step: 1, format: (v) => String(v) },
  { key: "wave", label: "이웃으로 번짐", min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)}%` },
  { key: "sync", label: "동시 알림", min: 0, max: 1, step: 1, format: (v) => (v ? "켬" : "끔") },
  { key: "dpr", label: "해상도 (DPR 상한, 새로고침)", min: 1, max: 3, step: 0.25, format: (v) => v.toFixed(2) },
  { key: "sharp", label: "선명도 (타일 배율)", min: 1, max: 2, step: 0.25, format: (v) => `${v.toFixed(2)}×` },
];

export const LAYOUT_RANGES: readonly Range[] = [
  { key: "cover", label: "화면 채우기 (넘치는 곳은 잘림)", min: 0, max: 1, step: 1, format: (v) => (v ? "채움" : "맞춤") },
  { key: "columns", label: "열 수 (0: 자동)", min: 0, max: 32, step: 1, format: (v) => (v ? String(v) : "자동") },
  { key: "gapX", label: "가로 간격 (모바일 폭의 %)", min: 0, max: 40, step: 0.5, format: (v) => `${v.toFixed(1)}%` },
  { key: "gapY", label: "세로 간격 (모바일 폭의 %)", min: 0, max: 40, step: 0.5, format: (v) => `${v.toFixed(1)}%` },
  { key: "marginX", label: "좌우 여백 (화면 폭의 %)", min: 0, max: 30, step: 0.5, format: (v) => `${v.toFixed(1)}%` },
  { key: "marginY", label: "상하 여백 (화면 높이의 %)", min: 0, max: 30, step: 0.5, format: (v) => `${v.toFixed(1)}%` },
  { key: "radius", label: "모서리 둥글기", min: 0, max: 55, step: 1, format: (v) => `${v}pt` },
  { key: "cropTop", label: "위 잘라내기 (상태 표시줄 54)", min: 0, max: 120, step: 1, format: (v) => `${v}pt` },
  { key: "cropBottom", label: "아래 잘라내기 (홈 바 34)", min: 0, max: 120, step: 1, format: (v) => `${v}pt` },
  { key: "header", label: "상태 표시줄·노치", min: 0, max: 1, step: 1, format: (v) => (v ? "켬" : "끔") },
];

export type Choice = { key: Exclude<keyof Tuning, "death">; label: string; options: readonly string[] };

/** 콘텐츠 동기, at the top of 필드. */
export const TOGETHER_CHOICES: readonly Choice[] = [{ key: "together", label: "콘텐츠 동기", options: ["제각각", "동시", "전파"] }];
export const TOGETHER_RANGES: readonly Range[] = [
  { key: "spread", label: "전파에 걸리는 시간 (필드 끝까지)", min: 0.2, max: 12, step: 0.1, format: (v) => `${v.toFixed(1)}초` },
];

export const SUB_CHOICES: readonly Choice[] = [
  { key: "sub", label: "화면", options: ["원본", "치환", "콘텐츠만", "UI만", "이미지만"] },
  { key: "words", label: "칸이 읽는 것", options: ["키워드", "요소", "명령어"] },
  { key: "fit", label: "칸 크기", options: ["화면 채움", "요소 크기"] },
  { key: "face", label: "서체", options: ["Helvetica", "Impact", "SF Black", "Futura", "Menlo", "Didot", "Thin"] },
  { key: "ink", label: "칸 색", options: ["먹", "키워드 색"] },
  { key: "ground", label: "바탕", options: ["흰", "검정", "주인 따라"] },
];

export const SUB_RANGES: readonly Range[] = [
  { key: "frame", label: "테두리", min: 0, max: 12, step: 0.5, format: (v) => (v ? `${v.toFixed(1)}pt` : "없음") },
  { key: "cells", label: "칸 불투명도 (낮추면 원본 위에 겹침)", min: 0.1, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)}%` },
];

export const WATER_RANGES: readonly Range[] = [
  { key: "ripple", label: "물결 (0: 끔)", min: 0, max: 1, step: 0.05, format: (v) => (v ? `${Math.round(v * 100)}%` : "끔") },
];
export const WATER_CHOICES: readonly Choice[] = [
  { key: "water", label: "물결 방식", options: ["고리", "열린 물", "어항", "자연"] },
  { key: "thumb", label: "금붕어", options: ["숨김", "보임"] },
];

export const LENS_RANGES: readonly Range[] = [
  { key: "lens", label: "어안 (0: 끔)", min: 0, max: 1, step: 0.05, format: (v) => (v ? `${Math.round(v * 100)}%` : "끔") },
];
export const LENS_CHOICES: readonly Choice[] = [{ key: "lensAt", label: "렌즈 중심", options: ["유리 가운데", "금붕어"] }];

/** Every filter option, for the panel's reset. */
export const FILTER_KEYS: readonly (keyof Tuning)[] = ["sub", "words", "fit", "face", "ink", "ground", "frame", "cells", "ripple", "water", "lens", "lensAt"];

/** The options that differ from the defaults, as a query: what the address keeps. */
export function tuningToQuery(tuning: Tuning, params: URLSearchParams) {
  for (const key of Object.keys(TUNING_DEFAULTS) as (keyof Tuning)[]) {
    if (tuning[key] === TUNING_DEFAULTS[key]) params.delete(key);
    else params.set(key, String(tuning[key]));
  }
  return params;
}

export function tuningFromQuery(search: string, base: Tuning = TUNING_DEFAULTS): Tuning {
  const params = new URLSearchParams(search);
  const next = { ...base };
  for (const key of Object.keys(base) as (keyof Tuning)[]) {
    const value = params.get(key);
    if (value === null) continue;
    if (key === "death") next.death = (DEATHS as readonly string[]).includes(value) ? (value as Death) : next.death;
    else if (Number.isFinite(Number(value))) next[key] = Number(value);
  }
  next.phones = Math.min(PHONES_MAX, Math.max(1, Math.round(next.phones)));
  return next;
}
