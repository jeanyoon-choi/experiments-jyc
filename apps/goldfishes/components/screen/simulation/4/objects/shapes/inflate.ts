// The inflating mesher: parts (inflated-parts.ts) blown up into one mesh that fills the unit disc.

import type { Part } from "./inflated-parts.ts";
import type { ShapeMesh } from "./shape-types.ts";

/** The height of a part `profile` at a share `s` of the way from its centre to its edge. */
function rise(s: number, profile: number) {
  return Math.max(0, 1 - Math.min(1, s) ** profile) ** (1 / profile);
}

/** Along each direction from the part's centre, how far its outline reaches (bisection on `inside`). */
function outlineOf(part: Part) {
  const reaches = new Float64Array(part.sectors);
  for (let sector = 0; sector < part.sectors; sector += 1) {
    const angle = (sector / part.sectors) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // The furthest point inside, stepping in from beyond the reach, then refined.
    let outside = part.reach;
    let inside = 0;
    for (let step = 160; step >= 0; step -= 1) {
      const t = (step / 160) * part.reach;
      if (part.inside(cos * t, sin * t)) {
        inside = t;
        outside = Math.min(part.reach, t + part.reach / 160);
        break;
      }
    }
    for (let round = 0; round < 24; round += 1) {
      const middle = (inside + outside) / 2;
      if (part.inside(cos * middle, sin * middle)) inside = middle;
      else outside = middle;
    }
    reaches[sector] = inside;
  }
  return reaches;
}

/** The parts together as one mesh, its furthest point at `fill` (past the unit disc by that much). */
export function inflated(parts: Part[], fill: number): ShapeMesh {
  const positions: number[] = [];
  const indices: number[] = [];
  let furthest = 0;
  for (const part of parts) {
    const reaches = outlineOf(part);
    const first = positions.length / 3;
    const heightAt = (s: number) => part.base + part.height * rise(s, part.profile);
    positions.push(part.x, part.y, heightAt(0));
    // Rings closer together towards the edge, where the height falls fastest.
    for (let ring = 1; ring <= part.rings; ring += 1) {
      const s = Math.sin((ring / part.rings) * (Math.PI / 2));
      for (let sector = 0; sector < part.sectors; sector += 1) {
        const angle = (sector / part.sectors) * Math.PI * 2;
        const localX = Math.cos(angle) * reaches[sector]! * s;
        const localY = Math.sin(angle) * reaches[sector]! * s;
        const x = part.x + localX;
        const y = part.y + localY;
        furthest = Math.max(furthest, Math.hypot(x, y));
        positions.push(x, y, heightAt(s));
      }
    }
    const at = (ring: number, sector: number) => first + 1 + (ring - 1) * part.sectors + (sector % part.sectors);
    // Wound counter-clockwise as seen from the camera (y down on screen).
    for (let sector = 0; sector < part.sectors; sector += 1) indices.push(first, at(1, sector + 1), at(1, sector));
    for (let ring = 1; ring < part.rings; ring += 1) {
      for (let sector = 0; sector < part.sectors; sector += 1) {
        const a = at(ring, sector);
        const b = at(ring, sector + 1);
        const c = at(ring + 1, sector);
        const d = at(ring + 1, sector + 1);
        indices.push(a, b, c, b, d, c);
      }
    }
  }
  // Fill the unit disc, and past it by `fill`.
  const scale = fill / furthest;
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] = positions[index]! * scale;
    positions[index + 1] = positions[index + 1]! * scale;
  }
  const normals = normalsOf(positions, indices);
  return { positions: new Float32Array(positions), normals, indices: new Uint32Array(indices) };
}

/** Smooth normals: each vertex's faces' normals, by area, turned towards the camera. */
function normalsOf(positions: number[], indices: number[]) {
  const normals = new Float32Array(positions.length);
  for (let index = 0; index < indices.length; index += 3) {
    const a = indices[index]! * 3;
    const b = indices[index + 1]! * 3;
    const c = indices[index + 2]! * 3;
    const ux = positions[b]! - positions[a]!;
    const uy = positions[b + 1]! - positions[a + 1]!;
    const uz = positions[b + 2]! - positions[a + 2]!;
    const vx = positions[c]! - positions[a]!;
    const vy = positions[c + 1]! - positions[a + 1]!;
    const vz = positions[c + 2]! - positions[a + 2]!;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    // Facing the camera (+z) whatever the winding.
    if (nz < 0) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    for (const vertex of [a, b, c]) {
      normals[vertex] = normals[vertex]! + nx;
      normals[vertex + 1] = normals[vertex + 1]! + ny;
      normals[vertex + 2] = normals[vertex + 2]! + nz;
    }
  }
  for (let index = 0; index < normals.length; index += 3) {
    const length = Math.hypot(normals[index]!, normals[index + 1]!, normals[index + 2]!) || 1;
    normals[index] = normals[index]! / length;
    normals[index + 1] = normals[index + 1]! / length;
    normals[index + 2] = normals[index + 2]! / length;
  }
  return normals;
}
