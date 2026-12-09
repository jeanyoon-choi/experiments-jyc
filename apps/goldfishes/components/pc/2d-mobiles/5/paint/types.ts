// The painting contract. A tile is one bitmap on a glass: a post, a bar, a
// banner, a card, a sticker. The main thread asks for it by spec; a worker
// (paint/worker.ts) measures and paints it with Canvas2D at the field's
// resolution and hands back the bitmap; the compositor moves it on the GPU.
// A painter never touches the DOM, so it runs in a worker.

export type Mode = "light" | "dark";
export type Lang = "en" | "ko" | "ja" | "es";
export type Os = "ios" | "android";

/** What the main thread asks for. `data` must be structured-cloneable. */
export type TileSpec = {
  /** `<app>.<part>`, e.g. `instagram.post`, `system.banner`. */
  painter: string;
  /** Width in pt. */
  w: number;
  /** Fixed height in pt; absent: the painter measures it. */
  h?: number;
  mode: Mode;
  lang: Lang;
  os?: Os;
  data: unknown;
  /** The main screen's keyword this tile is about, if any (치환 reads it; no part of the tile's identity). */
  keyword?: string;
};

/** Where the painter may point a thumb on its tile, in pt from its top-left. */
export type Hotspot = { x: number; y: number; kind: "like" | "open" | "follow" | "button" };

export type PaintEnv = {
  w: number;
  mode: Mode;
  lang: Lang;
  os: Os;
  /** A decoded image, or null while it is still loading (painters declare theirs in `needs`). */
  image(url: string): ImageBitmap | null;
};

export type Ctx = OffscreenCanvasRenderingContext2D;

/**
 * One part of a painted tile, as the painter drew it (paint/kit.ts records them): a run of text doing one job, an
 * icon, a photograph, a face, a filled box, a hairline, an app's own icon. In pt from the tile's top-left, in the
 * order painted. 치환 (filters/) makes a cell of each.
 * `role`: a text's job (filters/tokens.ts TextRole) or what its control does; an icon's action; an app's id.
 */
export type PartKind = "text" | "icon" | "media" | "face" | "app" | "box" | "line";
export type Part = { kind: PartKind; role: string; x: number; y: number; w: number; h: number; r: number };

/** What a tile's cells read (filters/sign.ts): chosen on the main thread, painted in the worker. */
/** `fill`: the cells are grown until they meet, so they cover the glass (filters/cell-map.ts `grow`). */
export type CellReading = { words: number; face: number; fill: boolean; app: string | null; label: string | null; ad: boolean };

export type Painter<D = never> = {
  /** Image URLs the tile draws; the worker decodes them before painting. */
  needs?(data: D, env: PaintEnv): readonly string[];
  /** Height in pt, for a spec without a fixed `h`. */
  measure?(ctx: Ctx, data: D, env: PaintEnv): number;
  paint(ctx: Ctx, data: D, env: PaintEnv, h: number): void;
  /** Places on the painted tile a thumb may tap. */
  hotspots?(data: D, env: PaintEnv, h: number): Hotspot[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PainterTable = Record<string, Painter<any>>;

/** The cells of a tile as pixels (filters/cell-map.ts): as large as the tile, not premultiplied. */
export type CellMap = { pixels: Uint8Array; width: number; height: number };

/**
 * A tile to paint, with its cells when it is a part of the interface (`cells`); or, for a tile already painted,
 * its cells again in another reading (`remap`).
 */
export type PaintRequest =
  | { id: number; spec: TileSpec; scale: number; cells: CellReading | null; /** 이미지만: only its photographs and faces are painted. */ bare?: boolean }
  | { id: number; remap: { parts: Part[]; w: number; h: number; cells: CellReading }; scale: number };
export type PaintResult =
  | { id: number; pixels: Uint8Array; width: number; height: number; h: number; hotspots: Hotspot[]; ms: number; decode: number; parts: Part[]; map: CellMap | null }
  | { id: number; remapped: CellMap }
  | { id: number; error: string };
