// The polygon toolkit the app icons are composed with: a mark's subpaths as closed polygons, picked, moved,
// re-wound, clipped and cut out of one another.

import { subpathsOf } from "../shapes/marks.ts";

export type Point = readonly [number, number];
/** A glyph as closed polygons (the relief flattens curves the same way), filled with the non-zero rule. */
export type Shape = readonly (readonly Point[])[];

export const shape = (d: string): Shape => subpathsOf(d).map(({ points }) => points.map(([x, y]) => [x, y] as const));

export const num = (value: number) => String(Math.round(value * 1000) / 1000);

export const pathOf = (s: Shape) =>
  s
    .filter((polygon) => polygon.length > 2)
    .map((polygon) => `M${polygon.map(([x, y]) => `${num(x)} ${num(y)}`).join("L")}Z`)
    .join("");

/** Some of a mark's subpaths, by index. */
export const pick = (s: Shape, ...indices: number[]): Shape => indices.map((index) => s[index]!);
export const drop = (s: Shape, ...indices: number[]): Shape => s.filter((_, index) => !indices.includes(index));

export const moved = (s: Shape, dx: number, dy: number, k = 1): Shape => s.map((p) => p.map(([x, y]) => [x * k + dx, y * k + dy] as const));

export const area = (p: readonly Point[]) => {
  let sum = 0;
  p.forEach(([x, y], index) => {
    const [u, v] = p[(index + 1) % p.length]!;
    sum += x * v - u * y;
  });
  return sum / 2;
};

export const reversed = (s: Shape): Shape => s.map((p) => [...p].reverse());

export function contains(p: readonly Point[], [x, y]: Point) {
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) {
    const [xi, yi] = p[i]!;
    const [xj, yj] = p[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A path drawn for the even-odd rule, re-wound so the non-zero rule fills the same: each subpath's turn by its depth. */
export function evenOdd(s: Shape): Shape {
  return s.map((p, index) => {
    const depth = s.filter((q, other) => other !== index && contains(q, p[0]!)).length;
    return (area(p) > 0) === (depth % 2 === 0) ? p : [...p].reverse();
  });
}

/** Each subpath clipped to a convex region (Sutherland–Hodgman), which keeps every winding number inside it. */
export function clip(s: Shape, region: readonly Point[]): Shape {
  const turn = Math.sign(area(region));
  const side = ([ax, ay]: Point, [bx, by]: Point, [px, py]: Point) => turn * ((bx - ax) * (py - ay) - (by - ay) * (px - ax));
  return s
    .map((polygon) => {
      let out: Point[] = [...polygon];
      region.forEach((a, index) => {
        const b = region[(index + 1) % region.length]!;
        const input = out;
        out = [];
        input.forEach((p, k) => {
          const q = input[(k + 1) % input.length]!;
          const sp = side(a, b, p);
          const sq = side(a, b, q);
          if (sp >= 0) out.push(p);
          if (sp >= 0 !== sq >= 0) {
            const t = sp / (sp - sq);
            out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
          }
        });
      });
      return out;
    })
    .filter((polygon) => polygon.length > 2);
}

export const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** The convex hull of a polygon (monotone chain). */
export function hull(p: readonly Point[]): Point[] {
  const points = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Point[] = [];
  for (const point of points) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, point) <= 0) lower.pop();
    lower.push(point);
  }
  const upper: Point[] = [];
  for (const point of [...points].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, point) <= 0) upper.pop();
    upper.push(point);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/**
 * What a container mark cuts out of itself (a glyph drawn as a hole in its badge, as simple-icons draws Alipay's 支 or
 * Facebook's f): a sheet larger than the badge minus the badge, clipped to the badge's hull drawn in by `inset`.
 */
export function cutOut(s: Shape, container = 0, inset = 0.04): Shape {
  const outline = hull(s[container]!);
  const cx = outline.reduce((sum, [x]) => sum + x, 0) / outline.length;
  const cy = outline.reduce((sum, [, y]) => sum + y, 0) / outline.length;
  const region = outline.map(([x, y]) => {
    const length = Math.hypot(x - cx, y - cy);
    return [x - ((x - cx) / length) * inset, y - ((y - cy) / length) * inset] as const;
  });
  const sheet = rect(-4, -4, 28, 28);
  const sheetTurn = Math.sign(area(sheet));
  // The sheet turns one way; the badge, wherever it is filled, the other.
  const badge = Math.sign(area(s[container]!)) === sheetTurn ? reversed(s) : s;
  return clip([sheet, ...badge], region);
}
