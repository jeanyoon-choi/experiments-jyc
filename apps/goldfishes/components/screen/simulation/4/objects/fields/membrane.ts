// The membrane: the height of a drop held by surface tension over an outline (see fields.ts's header).

import { FIELD_EXTENT, FIELD_SIZE, MEMBRANE_SIZE } from "./frame.ts";

/** The membrane over the outline (negative distance) in `data`, by over-relaxed Gauss–Seidel on a coarse grid. */
export function membraneOf(data: Float32Array) {
  const size = MEMBRANE_SIZE;
  const ratio = FIELD_SIZE / size;
  const inside = new Uint8Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      // The field's distance at this cell's centre.
      const fx = Math.min(FIELD_SIZE - 1, Math.round((x + 0.5) * ratio - 0.5));
      const fy = Math.min(FIELD_SIZE - 1, Math.round((y + 0.5) * ratio - 0.5));
      inside[y * size + x] = data[(fy * FIELD_SIZE + fx) * 4 + 1]! < 0 ? 1 : 0;
    }
  }
  const u = solveMembrane(inside, size);
  const membrane = new Float32Array(size * size);
  for (let at = 0; at < membrane.length; at += 1) membrane[at] = 2 * Math.sqrt(Math.max(0, u[at]!));
  return membrane;
}

/**
 * ∇²u = −1 where `inside`, 0 elsewhere, over [−EXTENT, EXTENT]² on a `size`² grid, by over-relaxed Gauss–Seidel:
 * size × 3 sweeps, each cell in turn u ← u + relax × ((left + right + up + down + step²) / 4 − u), row by row.
 *
 * Most of a bake's time is here, and a sweep in that order is one long chain (each cell waits for the one to its
 * left). So four rows are swept abreast, each one column behind the row above it, over the rows and columns that
 * hold any cell: a cell still reads its left and upper neighbours as this sweep left them and its right and lower
 * ones as the sweep before did, so every value is, bit for bit, the row-by-row sweep's (fields.test.ts holds the
 * two against each other), in about half the time.
 */
export function solveMembrane(inside: Uint8Array, size: number) {
  const step = (FIELD_EXTENT * 2) / size;
  const u = new Float64Array(size * size);
  const relax = 2 / (1 + Math.sin(Math.PI / size));
  const source = step * step;
  let top = size;
  let bottom = 0;
  let left = size;
  let right = 0;
  for (let y = 1; y < size - 1; y += 1) {
    for (let x = 1; x < size - 1; x += 1) {
      if (!inside[y * size + x]) continue;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
  }
  for (let sweep = 0; sweep < size * 3; sweep += 1) {
    for (let y = top; y <= bottom; y += 4) {
      const rows = Math.min(4, bottom - y + 1);
      const row = y * size;
      for (let column = left; column < right + rows; column += 1) {
        for (let lag = 0; lag < rows; lag += 1) {
          const x = column - lag;
          if (x < left || x > right) continue;
          const at = row + lag * size + x;
          if (!inside[at]) continue;
          const was = u[at]!;
          u[at] = was + relax * ((u[at - 1]! + u[at + 1]! + u[at - size]! + u[at + size]! + source) / 4 - was);
        }
      }
    }
  }
  return u;
}
