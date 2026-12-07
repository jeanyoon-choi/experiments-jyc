// Keeping fish off each other: the body's capsule, the 64 px buckets fish are sorted into, and the push that parts
// two overlapping bodies. Functions over the school's own arrays (school.ts), so their order of work is the school's.

import { closestBetween, unit } from "./math.ts";
import type { Fish } from "./model.ts";

/** The side of a neighbour bucket, px. */
export const FISH_BUCKET = 64;

// A fish's body seen from above, for keeping fish apart (glyph units, × scale
// for px; see goldfish-scene.ts): a capsule round the segment from BODY_FRONT
// ahead of its centre to BODY_BACK behind it, BODY_RADIUS wide — the body is
// 5.65 long each way and 2.72 wide, its side fins reach about 4.6 out, its
// tail fan 11.9 back.
const BODY_RADIUS = 3.6;
const BODY_FRONT = 2.4;
const BODY_BACK = 7.6;

/** Scratch for separate(), kept by the school. */
export type Bodies = {
  /** Each fish's body segment (x1 y1 x2 y2). */
  segments: Float64Array;
  /** A pair's closest points. */
  closest: Float64Array;
  /** Each fish's centre (x y), kept equal to fish.x and fish.y as separate() moves them. */
  centres: Float64Array;
  /** Which fish separate() moved. */
  moved: Uint8Array;
};

export const createBodies = (max: number): Bodies => ({
  segments: new Float64Array(max * 4),
  closest: new Float64Array(4),
  centres: new Float64Array(max * 2),
  moved: new Uint8Array(max),
});

/** The bucket of a point, clamped to the grid. */
export function bucketOf(x: number, y: number, columns: number, rows: number) {
  const column = Math.min(columns - 1, Math.max(0, Math.floor(x / FISH_BUCKET)));
  const row = Math.min(rows - 1, Math.max(0, Math.floor(y / FISH_BUCKET)));
  return row * columns + column;
}

/**
 * Pushes apart fish whose bodies overlap. Each body is a capsule matching
 * the drawn fish seen from above — a segment along its heading from just
 * behind the mouth to the base of the tail, as wide as the body with its
 * side fins — so fish touch only where they are drawn touching (a circle
 * round each would hold them apart at the sides and let them overlap nose to
 * tail). Overlaps are shared equally, and the part of their velocities that
 * closes them stops; two sweeps over the 64 px buckets (`heads` and `next`: the school's own, rebuilt here).
 */
export function separate(school: readonly Fish[], scale: number, heads: Int32Array, next: Int32Array, columns: number, bodies: Bodies, sweeps = 2) {
  const count = school.length;
  const { segments, closest, centres, moved: movedFish } = bodies;
  movedFish.fill(0, 0, count);
  if (count < 2) return false;
  let any = false;
  const radius = BODY_RADIUS * scale;
  const front = BODY_FRONT * scale;
  const back = BODY_BACK * scale;
  const reach = 2 * (Math.max(front, back) + radius);
  const reach2 = reach * reach;
  const rows = heads.length / columns;
  for (let sweep = 0; sweep < sweeps; sweep += 1) {
    // Bodies: each fish's segment ends, and its bucket.
    heads.fill(-1);
    for (let i = 0; i < count; i += 1) {
      const fish = school[i]!;
      const cos = Math.cos(fish.facing);
      const sin = Math.sin(fish.facing);
      const at = i * 4;
      segments[at] = fish.x + cos * front;
      segments[at + 1] = fish.y + sin * front;
      segments[at + 2] = fish.x - cos * back;
      segments[at + 3] = fish.y - sin * back;
      centres[i * 2] = fish.x;
      centres[i * 2 + 1] = fish.y;
      const bucket = bucketOf(fish.x, fish.y, columns, rows);
      next[i] = heads[bucket]!;
      heads[bucket] = i;
    }
    let moved = false;
    for (let i = 0; i < count; i += 1) {
      const fish = school[i]!;
      const bx = Math.min(columns - 1, Math.max(0, Math.floor(fish.x / FISH_BUCKET)));
      const by = Math.min(rows - 1, Math.max(0, Math.floor(fish.y / FISH_BUCKET)));
      for (let y = Math.max(0, by - 1); y <= Math.min(rows - 1, by + 1); y += 1) {
        for (let x = Math.max(0, bx - 1); x <= Math.min(columns - 1, bx + 1); x += 1) {
          for (let j = heads[y * columns + x]!; j !== -1; j = next[j]!) {
            // Each pair once. A bucket's chain runs from its highest index down (fish are pushed in index
            // order), so after the first j ≤ i none is left above i.
            if (j <= i) break;
            const cx = centres[j * 2]! - centres[i * 2]!;
            const cy = centres[j * 2 + 1]! - centres[i * 2 + 1]!;
            if (cx * cx + cy * cy > reach2) continue;
            if (!closestBetween(segments, i * 4, j * 4, closest)) continue;
            const dx = closest[2]! - closest[0]!;
            const dy = closest[3]! - closest[1]!;
            const distance = Math.hypot(dx, dy);
            const overlap = 2 * radius - distance;
            if (overlap <= 0) continue;
            // Coincident: part along the line between the centres, or a direction of their own.
            const other = school[j]!;
            let nx = dx / distance;
            let ny = dy / distance;
            if (!(distance > 1e-4)) {
              const centre = Math.hypot(cx, cy);
              const angle = unit(fish.seed, other.seed) * Math.PI * 2;
              nx = centre > 1e-4 ? cx / centre : Math.cos(angle);
              ny = centre > 1e-4 ? cy / centre : Math.sin(angle);
            }
            const half = overlap / 2;
            fish.x -= nx * half;
            fish.y -= ny * half;
            other.x += nx * half;
            other.y += ny * half;
            centres[i * 2] = fish.x;
            centres[i * 2 + 1] = fish.y;
            centres[j * 2] = other.x;
            centres[j * 2 + 1] = other.y;
            const closing = (other.vx - fish.vx) * nx + (other.vy - fish.vy) * ny;
            if (closing < 0) {
              fish.vx += 0.5 * closing * nx;
              fish.vy += 0.5 * closing * ny;
              other.vx -= 0.5 * closing * nx;
              other.vy -= 0.5 * closing * ny;
            }
            moved = true;
            movedFish[i] = 1;
            movedFish[j] = 1;
          }
        }
      }
    }
    if (!moved) break;
    any = true;
  }
  return any;
}
