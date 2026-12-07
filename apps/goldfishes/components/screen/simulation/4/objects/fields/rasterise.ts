// A mesh seen from above, on a grid: the first step of a mesh kind's field (fields.ts).

import type { ShapeMesh } from "../shapes/shapes.ts";
import { FIELD_EXTENT } from "./frame.ts";

/**
 * The mesh seen from above: per fine texel, the highest surface over it and
 * its normal (interpolated from the vertices'), and whether anything covers it.
 */
export function rasterise(mesh: ShapeMesh, size: number) {
  const height = new Float32Array(size * size).fill(-Infinity);
  const normal = new Float32Array(size * size * 2);
  const { positions, normals, indices } = mesh;
  const toTexel = (value: number) => ((value / FIELD_EXTENT) * 0.5 + 0.5) * size - 0.5;
  for (let index = 0; index < indices.length; index += 3) {
    const a = indices[index]! * 3;
    const b = indices[index + 1]! * 3;
    const c = indices[index + 2]! * 3;
    const ax = toTexel(positions[a]!);
    const ay = toTexel(positions[a + 1]!);
    const bx = toTexel(positions[b]!);
    const by = toTexel(positions[b + 1]!);
    const cx = toTexel(positions[c]!);
    const cy = toTexel(positions[c + 1]!);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-12) continue;
    const minX = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
    const maxX = Math.min(size - 1, Math.floor(Math.max(ax, bx, cx)));
    const minY = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
    const maxY = Math.min(size - 1, Math.floor(Math.max(ay, by, cy)));
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const wa = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
        const wb = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
        const wc = 1 - wa - wb;
        if (wa < -1e-7 || wb < -1e-7 || wc < -1e-7) continue;
        const z = wa * positions[a + 2]! + wb * positions[b + 2]! + wc * positions[c + 2]!;
        const at = y * size + x;
        if (z <= height[at]!) continue;
        height[at] = z;
        let nx = wa * normals[a]! + wb * normals[b]! + wc * normals[c]!;
        let ny = wa * normals[a + 1]! + wb * normals[b + 1]! + wc * normals[c + 1]!;
        let nz = wa * normals[a + 2]! + wb * normals[b + 2]! + wc * normals[c + 2]!;
        // The surface seen from above faces the camera.
        if (nz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        const length = Math.hypot(nx, ny, nz) || 1;
        normal[at * 2] = nx / length;
        normal[at * 2 + 1] = ny / length;
      }
    }
  }
  return { height, normal };
}
