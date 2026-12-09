// A tile's cells, painted (worker side): one bitmap as large as the tile,
// which the compositor reads beside the tile itself (gl/shaders.ts). It says,
// at every pixel, which part lies there and how its cell is drawn, so 화면,
// 바탕, 테두리, 칸 색 and each mobile's fade are the shader's own and change
// with no repaint; only what the cells read (칸이 읽는 것, 서체) paints it again.
//   R  the ink: a cell's word stretched to fill it
//   G  how far inside its cell the pixel is, 0–12 pt (the cell's shape, its edge and its frame)
//   B  which kind of cell (filters/sign.ts CLASS × 50); 0 where there is none
//   A  under a cell that lies on a picture (a caption, a count over a clip): the ink of the picture's own word there,
//      so that with pictures substituted the picture is one cell and its word is whole
// Parts are laid in the order painted, so a label lies over its button and a
// caption over its photograph. Not premultiplied: the channels are data.

import type { CellMap, CellReading, Part } from "../paint/types";
import { CLASS, classOf, wordOf } from "./sign";
import { FACES, inkBox } from "./word-paint";

/** The distance channels span this many pt. */
export const CELL_REACH = 12;

/** How far a cell's letters keep from its edge, pt; its frame may be as thick. */
function insetOf(part: Part) {
  return Math.max(0.75, Math.min(6, Math.min(part.w, part.h) * 0.1));
}

/** A cell reads its word once, pulled to fill it however wide or tall (user, 2026-12-08: never the word said again). */
function fill(ctx: OffscreenCanvasRenderingContext2D, face: number, word: string) {
  const one = inkBox(ctx, face, word);
  return one ? { ...one, text: word } : null;
}

/** A word set once, its ink filling a bitmap this many px high, kept for the cells that are no higher. */
const STAMP = 40;
const stamps = new Map<string, OffscreenCanvas>();

function stampOf(ctx: OffscreenCanvasRenderingContext2D, face: number, box: { text: string; left: number; ascent: number; width: number; height: number }) {
  const key = `${face}|${box.text}`;
  let stamp = stamps.get(key);
  if (!stamp) {
    const width = Math.max(8, Math.min(1024, Math.round((box.width / box.height) * STAMP)));
    stamp = new OffscreenCanvas(width, STAMP);
    // A CPU canvas, as the map's own is: stamped from a GPU canvas, each stamp was read back (135 ms a tile, 2026-12-08).
    const own = stamp.getContext("2d", { willReadFrequently: true })!;
    own.font = ctx.font;
    own.textBaseline = "alphabetic";
    own.fillStyle = "#fff";
    own.setTransform(width / box.width, 0, 0, STAMP / box.height, 0, 0);
    own.fillText(box.text, box.left, box.ascent);
    if (stamps.size > 700) stamps.clear();
    stamps.set(key, stamp);
  }
  return stamp;
}

type Box = { x0: number; y0: number; x1: number; y1: number };

/**
 * 칸 크기, 화면 채움: the cells grown until they meet, so they cover the tile and no ground is left between them
 * (user, 2026-12-08: at each part's own size the cells were small and the glass mostly empty). A part grows sideways
 * to halfway towards its neighbour on the same line, or to the tile's edge; then up and down the same way. A
 * photograph and a face keep their place (UI만 shows them as they are) and so does what lies on one; the others stop
 * at them. Boxes and hairlines, which read nothing, are left out.
 */
function grow(parts: readonly Part[], reading: CellReading, w: number, h: number): Part[] {
  const kept = parts.filter((part) => part.kind !== "box" && part.kind !== "line");
  const boxes: Box[] = kept.map((part) => ({ x0: part.x, y0: part.y, x1: part.x + part.w, y1: part.y + part.h }));
  const picture = kept.map((part) => part.kind === "media" || part.kind === "face");
  const within = (a: Box, b: Box) => a.x0 >= b.x0 - 1 && a.y0 >= b.y0 - 1 && a.x1 <= b.x1 + 1 && a.y1 <= b.y1 + 1;
  // What stays as it is: pictures, and whatever lies on one.
  const fixed = kept.map((_, index) => picture[index]! || boxes.some((other, at) => picture[at]! && within(boxes[index]!, other)));
  // Two parts stand in each other's way unless one lies on the other.
  const apart = (a: number, b: number) => a !== b && !within(boxes[a]!, boxes[b]!) && !within(boxes[b]!, boxes[a]!);
  const meet = (own: number, other: number, edge: number) => (fixed[other] ? edge : (own + edge) / 2);
  const wide = boxes.map((box, index) => {
    if (fixed[index]) return box;
    let x0 = 0;
    let x1 = w;
    boxes.forEach((other, at) => {
      if (!apart(index, at) || Math.min(box.y1, other.y1) - Math.max(box.y0, other.y0) < 1) return;
      if (other.x1 <= box.x0 + 1) x0 = Math.max(x0, meet(box.x0, at, other.x1));
      else if (other.x0 >= box.x1 - 1) x1 = Math.min(x1, meet(box.x1, at, other.x0));
    });
    return { ...box, x0: Math.min(x0, box.x0), x1: Math.max(x1, box.x1) };
  });
  const grown = wide.map((box, index) => {
    if (fixed[index]) return box;
    let y0 = 0;
    let y1 = h;
    wide.forEach((other, at) => {
      if (!apart(index, at) || Math.min(box.x1, other.x1) - Math.max(box.x0, other.x0) < 1) return;
      const before = boxes[at]!;
      const own = boxes[index]!;
      if (before.y1 <= own.y0 + 1) y0 = Math.max(y0, meet(own.y0, at, before.y1));
      else if (before.y0 >= own.y1 - 1) y1 = Math.min(y1, meet(own.y1, at, before.y0));
    });
    return { ...box, y0: Math.min(y0, box.y0), y1: Math.max(y1, box.y1) };
  });
  const cells = kept.map((part, index) => {
    const box = grown[index]!;
    return fixed[index] ? part : { ...part, x: box.x0, y: box.y0, w: box.x1 - box.x0, h: box.y1 - box.y0, r: 0 };
  });
  // Neighbours that read the same word are one cell, the word once over all of it (user, 2026-12-08: not "VR VR VR").
  // Two join when the box around both holds nothing else and is mostly theirs; one of them copy makes the whole copy.
  const crosses = (part: Part, x: number, y: number, x1: number, y1: number) => Math.min(part.x + part.w, x1) - Math.max(part.x, x) > 1 && Math.min(part.y + part.h, y1) - Math.max(part.y, y) > 1;
  const words = cells.map((part) => wordOf(part, reading));
  for (let merged = true; merged; ) {
    merged = false;
    for (let a = 0; a < cells.length && !merged; a += 1) {
      if (fixed[a] || !words[a]) continue;
      for (let b = a + 1; b < cells.length && !merged; b += 1) {
        if (fixed[b] || words[a] !== words[b]) continue;
        const one = cells[a]!;
        const two = cells[b]!;
        const x = Math.min(one.x, two.x);
        const y = Math.min(one.y, two.y);
        const x1 = Math.max(one.x + one.w, two.x + two.w);
        const y1 = Math.max(one.y + one.h, two.y + two.h);
        if ((x1 - x) * (y1 - y) > (one.w * one.h + two.w * two.h) * 1.6) continue;
        if (cells.some((other, at) => at !== a && at !== b && crosses(other, x, y, x1, y1))) continue;
        const copy = classOf(one) === CLASS.copy ? one : classOf(two) === CLASS.copy ? two : one;
        cells[a] = { ...copy, x, y, w: x1 - x, h: y1 - y };
        cells.splice(b, 1);
        fixed.splice(b, 1);
        words.splice(b, 1);
        merged = true;
      }
    }
  }
  return cells;
}

export function paintMap(given: readonly Part[], cells: CellReading, w: number, h: number, scale: number): CellMap {
  const parts = cells.fill ? grow(given, cells, w, h) : given;
  const width = Math.max(1, Math.ceil(w * scale));
  const height = Math.max(1, Math.ceil(h * scale));
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const face = FACES[cells.face] ? cells.face : 0;
  ctx.font = FACES[face]!;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  ctx.imageSmoothingQuality = "high";
  for (const part of parts) {
    const x = part.x * scale;
    const y = part.y * scale;
    const pw = part.w * scale;
    const ph = part.h * scale;
    // A hairline is no cell and is not drawn (user, 2026-12-08: no lines were asked for).
    if (part.kind === "line") continue;
    // What was painted before lies under this part.
    ctx.clearRect(x, y, pw, ph);
    const word = wordOf(part, cells);
    if (!word) continue;
    // Letters keep clear of the frame, and of a rounded cell's curve.
    const inset = (insetOf(part) + part.r * (1 - Math.SQRT1_2)) * scale;
    const iw = pw - inset * 2;
    const ih = ph - inset * 2;
    if (iw < 4 || ih < 3) continue;
    const box = fill(ctx, face, word);
    if (!box) continue;
    if (ih <= STAMP * 1.5) {
      // Most cells are a line of text high: their word is set once and stamped, which costs far less than setting
      // type anew at every cell's own stretch.
      const stamp = stampOf(ctx, face, box);
      ctx.drawImage(stamp, x + inset, y + inset, iw, ih);
      continue;
    }
    ctx.setTransform(iw / box.width, 0, 0, ih / box.height, x + inset, y + inset);
    ctx.fillText(box.text, box.left, box.ascent);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const pixels = new Uint8Array(ctx.getImageData(0, 0, width, height).data.buffer);
  // What lies on a picture, and the pictures' own words alone, for under it.
  const pictures = parts.filter((part) => part.kind === "media");
  const over = parts.map((part) => part.kind !== "media" && pictures.some((picture) => part.x >= picture.x - 1 && part.y >= picture.y - 1 && part.x + part.w <= picture.x + picture.w + 1 && part.y + part.h <= picture.y + picture.h + 1));
  let below: Uint8ClampedArray | null = null;
  if (over.some(Boolean)) {
    ctx.clearRect(0, 0, width, height);
    for (const part of pictures) {
      const word = wordOf(part, cells);
      const box = word ? fill(ctx, face, word) : null;
      const inset = (insetOf(part) + part.r * (1 - Math.SQRT1_2)) * scale;
      const iw = part.w * scale - inset * 2;
      const ih = part.h * scale - inset * 2;
      ctx.clearRect(part.x * scale, part.y * scale, part.w * scale, part.h * scale);
      if (!box || iw < 4 || ih < 3) continue;
      ctx.setTransform(iw / box.width, 0, 0, ih / box.height, part.x * scale + inset, part.y * scale + inset);
      ctx.fillText(box.text, box.left, box.ascent);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    below = ctx.getImageData(0, 0, width, height).data;
  }
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] = pixels[index + 3]!;
    pixels[index + 1] = 0;
    pixels[index + 2] = 0;
    pixels[index + 3] = 0;
  }
  const perPt = 255 / CELL_REACH;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    if (part.kind === "line") continue;
    const onPicture = over[index]! && below !== null;
    const kind = (onPicture ? CLASS.onPicture : classOf(part)) * 50;
    const x0 = Math.max(0, Math.floor(part.x * scale));
    const y0 = Math.max(0, Math.floor(part.y * scale));
    const x1 = Math.min(width, Math.ceil((part.x + part.w) * scale));
    const y1 = Math.min(height, Math.ceil((part.y + part.h) * scale));
    const cx = part.x + part.w / 2;
    const cy = part.y + part.h / 2;
    const hw = part.w / 2;
    const hh = part.h / 2;
    const r = part.r;
    for (let py = y0; py < y1; py += 1) {
      const dy = Math.abs((py + 0.5) / scale - cy) - hh;
      let at = (py * width + x0) * 4;
      for (let px = x0; px < x1; px += 1, at += 4) {
        const dx = Math.abs((px + 0.5) / scale - cx) - hw;
        // Distance inside the (rounded) box, pt.
        let inside: number;
        if (r > 0 && dx > -r && dy > -r) inside = r - Math.hypot(dx + r, dy + r);
        else inside = -Math.max(dx, dy);
        if (inside <= 0) continue;
        pixels[at + 1] = Math.max(1, Math.min(255, Math.round(inside * perPt)));
        pixels[at + 2] = kind;
        pixels[at + 3] = onPicture ? below![at + 3]! : 0;
      }
    }
  }
  return { pixels, width, height };
}
