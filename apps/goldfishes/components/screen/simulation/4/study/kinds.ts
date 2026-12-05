// Every kind's outline measured, for choosing the 선별 set (objects/kinds/selection.ts): how many separate pieces it
// is, how many holes it has, and how much of its convex hull it fills. Faces are left out (they bake from portraits
// in the browser; each is one head).
//
//   node components/screen/simulation/4/study/kinds.ts <out folder> [group …]     from apps/goldfishes
//
// Writes kinds.tsv (one row a kind) and a contact sheet a group (<group>.png, eight a row, in the row order of the
// tsv), each kind lit from the upper left on white as catalogue/preview.ts draws them.

import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { bakeKind } from "../objects/fields/bake.ts";
import { FIELD_SIZE } from "../objects/fields/fields.ts";
import { GROUPS, KIND, KINDS_OF } from "../objects/kinds/groups.ts";

const SIZE = FIELD_SIZE;
const CELL = Number(process.env.CELL ?? 160);
const COLUMNS = 8;
/** A piece or a hole smaller than this share of the outline's area is not counted. */
const SPECK = 0.004;

/** Regions of `value` (4-connected for holes, 8 for pieces) larger than `least` texels; `border`: count those touching the frame too. */
function regions(cover: Uint8Array, value: number, eight: boolean, least: number, border: boolean) {
  const seen = new Uint8Array(cover.length);
  const stack: number[] = [];
  let count = 0;
  for (let start = 0; start < cover.length; start += 1) {
    if (seen[start] || cover[start] !== value) continue;
    let size = 0;
    let touches = false;
    stack.push(start);
    seen[start] = 1;
    while (stack.length > 0) {
      const at = stack.pop()!;
      size += 1;
      const x = at % SIZE;
      const y = (at - x) / SIZE;
      if (x === 0 || y === 0 || x === SIZE - 1 || y === SIZE - 1) touches = true;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if ((dx === 0 && dy === 0) || (!eight && dx !== 0 && dy !== 0)) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= SIZE || ny >= SIZE) continue;
          const next = ny * SIZE + nx;
          if (seen[next] || cover[next] !== value) continue;
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    if (size > least && (border || !touches)) count += 1;
  }
  return count;
}

/** The area of the convex hull of the covered texels (monotone chain over each row's ends). */
function hullArea(cover: Uint8Array) {
  const points: [number, number][] = [];
  for (let y = 0; y < SIZE; y += 1) {
    let first = -1;
    let last = -1;
    for (let x = 0; x < SIZE; x += 1) {
      if (!cover[y * SIZE + x]) continue;
      if (first < 0) first = x;
      last = x;
    }
    if (first >= 0) points.push([first, y], [last + 1, y], [first, y + 1], [last + 1, y + 1]);
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]) => {
    const hull: [number, number][] = [];
    for (const point of list) {
      while (hull.length >= 2 && cross(hull[hull.length - 2]!, hull[hull.length - 1]!, point) <= 0) hull.pop();
      hull.push(point);
    }
    hull.pop();
    return hull;
  };
  const hull = [...half(points), ...half([...points].reverse())];
  let twice = 0;
  for (let at = 0; at < hull.length; at += 1) {
    const a = hull[at]!;
    const b = hull[(at + 1) % hull.length]!;
    twice += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(twice) / 2;
}

function crc32(buffer: Buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function png(width: number, height: number, rgb: Uint8Array) {
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) Buffer.from(rgb.buffer, rgb.byteOffset + y * width * 3, width * 3).copy(raw, y * (width * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const [, , out, ...only] = process.argv;
if (!out) throw new Error("usage: kinds.ts <out folder>");
mkdirSync(out, { recursive: true });
const rows = ["group\tkind\tlabel\tsub\tpieces\tholes\tsolidity\tdefault"];
const light = [-0.45, -0.55, 0.7];
const norm = Math.hypot(...light);
for (const group of GROUPS) {
  if (only.length > 0 && !only.includes(group)) continue;
  const kinds = KINDS_OF[group].filter((kind) => KIND[kind].source !== "face");
  if (kinds.length === 0) continue;
  const sheetRows = Math.ceil(kinds.length / COLUMNS);
  const sheet = new Uint8Array(COLUMNS * CELL * sheetRows * CELL * 3).fill(255);
  for (const [index, kind] of kinds.entries()) {
    const { field } = await bakeKind(kind);
    const cover = new Uint8Array(SIZE * SIZE);
    let area = 0;
    for (let at = 0; at < cover.length; at += 1) {
      if (field.data[at * 4 + 1]! >= 0) continue;
      cover[at] = 1;
      area += 1;
    }
    const least = area * SPECK;
    const pieces = regions(cover, 1, true, least, true);
    const holes = regions(cover, 0, false, least, false);
    const solidity = area / hullArea(cover);
    rows.push([group, kind, KIND[kind].label, KIND[kind].sub ?? "", pieces, holes, solidity.toFixed(3), KIND[kind].off ? "off" : "on"].join("\t"));
    const ox = (index % COLUMNS) * CELL;
    const oy = Math.floor(index / COLUMNS) * CELL;
    for (let y = 0; y < CELL; y += 1) {
      for (let x = 0; x < CELL; x += 1) {
        const at = (Math.floor(((y + 0.5) / CELL) * SIZE) * SIZE + Math.floor(((x + 0.5) / CELL) * SIZE)) * 4;
        if (field.data[at + 1]! > 0) continue;
        const nx = field.data[at + 2]!;
        const ny = field.data[at + 3]!;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const shade = 0.3 + 0.8 * Math.max(0, (nx * light[0]! + ny * light[1]! + nz * light[2]!) / norm);
        const o = ((oy + y) * COLUMNS * CELL + ox + x) * 3;
        for (let c = 0; c < 3; c += 1) sheet[o + c] = Math.min(255, 215 * shade);
      }
    }
  }
  writeFileSync(`${out}/${group}.png`, png(COLUMNS * CELL, sheetRows * CELL, sheet));
  console.log(`${group}: ${kinds.length}`);
}
writeFileSync(`${out}/kinds.tsv`, rows.join("\n") + "\n");
