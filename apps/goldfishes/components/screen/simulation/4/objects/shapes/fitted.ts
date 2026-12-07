// A loaded model's geometry fitted to the raft's frame and the unit disc.

import type { ShapeMesh } from "./shape-types.ts";

/**
 * A model from three.js's frame (y up) into the raft's (y down), centred on
 * its outline, its furthest point at `fill`, standing on z 0.
 */
export function fitted({ positions, normals }: { positions: Float32Array; normals: Float32Array }, fill: number): ShapeMesh {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  for (let index = 0; index < positions.length; index += 3) {
    minX = Math.min(minX, positions[index]!);
    maxX = Math.max(maxX, positions[index]!);
    minY = Math.min(minY, positions[index + 1]!);
    maxY = Math.max(maxY, positions[index + 1]!);
    minZ = Math.min(minZ, positions[index + 2]!);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  let furthest = 0;
  for (let index = 0; index < positions.length; index += 3) furthest = Math.max(furthest, Math.hypot(positions[index]! - cx, positions[index + 1]! - cy));
  const scale = fill / furthest;
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] = (positions[index]! - cx) * scale;
    positions[index + 1] = -(positions[index + 1]! - cy) * scale;
    positions[index + 2] = (positions[index + 2]! - minZ) * scale;
    normals[index + 1] = -normals[index + 1]!;
  }
  return { positions, normals, indices: Uint32Array.from({ length: positions.length / 3 }, (_, index) => index) };
}
