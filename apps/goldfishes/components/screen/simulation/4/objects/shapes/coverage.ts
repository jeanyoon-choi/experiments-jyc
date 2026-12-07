// The coverage fill: a path filled with the non-zero rule on a grid, fitted to the disc.

import { polygonsOf } from "./svg-path.ts";

/** How far the mark's furthest point reaches past the disc (as shapes.ts FILL: about as much screen as the bubble). */
export const MARK_FILL = 1.18;

/**
 * A path (a mark's, or a glyph's: currency.ts) filled (non-zero winding) on a `size` × `size` grid over
 * [−extent, extent]², centred on its bounding box and scaled so its furthest point reaches `fill`: 1 inside,
 * 0 outside, per texel centre.
 */
export function coverageOf(path: string, size: number, extent: number, fill = MARK_FILL) {
  const polygons = polygonsOf(path);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const polygon of polygons) {
    for (const [px, py] of polygon) {
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  let far = 1e-6;
  for (const polygon of polygons) for (const [px, py] of polygon) far = Math.max(far, Math.hypot(px - cx, py - cy));
  const scale = fill / far;
  // Edges in grid units.
  const toGrid = (value: number, centre: number) => (((value - centre) * scale) / extent * 0.5 + 0.5) * size - 0.5;
  const edges: { x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const polygon of polygons) {
    for (let index = 0; index < polygon.length; index += 1) {
      const [ax, ay] = polygon[index]!;
      const [bx, by] = polygon[(index + 1) % polygon.length]!;
      if (ay === by) continue;
      edges.push({ x0: toGrid(ax, cx), y0: toGrid(ay, cy), x1: toGrid(bx, cx), y1: toGrid(by, cy) });
    }
  }
  const covered = new Uint8Array(size * size);
  const crossings: { x: number; winding: number }[] = [];
  for (let row = 0; row < size; row += 1) {
    crossings.length = 0;
    for (const edge of edges) {
      const up = edge.y1 > edge.y0;
      const low = up ? edge.y0 : edge.y1;
      const high = up ? edge.y1 : edge.y0;
      if (row < low || row >= high) continue;
      const t = (row - edge.y0) / (edge.y1 - edge.y0);
      crossings.push({ x: edge.x0 + t * (edge.x1 - edge.x0), winding: up ? 1 : -1 });
    }
    crossings.sort((a, b) => a.x - b.x);
    let winding = 0;
    for (let index = 0; index < crossings.length - 1; index += 1) {
      winding += crossings[index]!.winding;
      if (winding === 0) continue;
      const from = Math.max(0, Math.ceil(crossings[index]!.x));
      const to = Math.min(size - 1, Math.floor(crossings[index + 1]!.x));
      covered.fill(1, row * size + from, row * size + to + 1);
    }
  }
  return covered;
}
