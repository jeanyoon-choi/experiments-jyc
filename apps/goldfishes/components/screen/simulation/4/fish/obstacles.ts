// What a fish cannot swim through: this frame's drawn discs (pages and
// travelling portions; x y radius seed each), in a grid of cells, and the
// geometry asked of them — is a point free, where is a page's free face, is a
// page buried or a point shut in, and the nearest point clear of every disc.
// Rebuilt each step from the renderer's bubbles; positions are CSS px.
//
// The discs and their cells are disc-grid.ts; the queries on a page's free face, exposure.ts. This file is the
// class the school holds, and how a fish is moved clear of the discs (resolve).

import { DiscGrid } from "./disc-grid.ts";
import { buried, createBurial, enclosed, exposedAngle } from "./exposure.ts";
import { unit } from "./math.ts";
import { EDGE_GAP, MOUTH, SIDE, TAIL, type Fish } from "./model.ts";

export class Obstacles extends DiscGrid {
  /** What buried() has worked out this step (exposure.ts). */
  private readonly burial = createBurial();
  /** The deepest a page's bubble came over the fish in the last resolve (px). */
  pagePush = 0;
  /** cos and sin of the facing of the fish resolve() is moving (its facing does not change there), for exclusion(). */
  private facingCos = 1;
  private facingSin = 0;

  /** A new step's discs: the grid is rebuilt, and what was worked out for the last step's (buried()) is forgotten. */
  build(bubbles: Float32Array, count: number, pageStart: number, pageCount: number, scale: number) {
    super.build(bubbles, count, pageStart, pageCount, scale);
    this.burial.stepIndex += 1;
    if (this.burial.seen.length < count) this.burial.seen = new Int32Array(count * 2);
  }

  /** True when buried() has already found `page` buried in this step (nothing is worked out here). */
  knownBuried(page: number) {
    return this.burial.step[page] === this.burial.stepIndex && this.burial.value[page] === 1;
  }

  /** The free angle around `page` nearest to `preferred`; null when the page is buried (exposure.ts). */
  exposedAngle(page: number, preferred: number, hold: number, clearance: number) {
    return exposedAngle(this, this.burial, page, preferred, hold, clearance);
  }

  /** True when the neighbouring page discs cover the page's whole hold circle (exposure.ts). */
  buried(page: number, hold: number, clearance: number) {
    return buried(this, this.burial, page, hold, clearance);
  }

  /** True when every ray from (x, y) meets a page bubble: a cavity inside the raft (exposure.ts). */
  enclosed(x: number, y: number, clearance: number) {
    return enclosed(this, x, y, clearance);
  }

  /** Mouth-first distance a fish needs from a disc, by its orientation (from Goldfishes). */
  private exclusion(fish: Fish, cx: number, cy: number, r: number, distance: number, scale: number) {
    if (distance < 0.001) return r + (TAIL + SIDE) * scale + EDGE_GAP;
    const inwardX = (cx - fish.x) / distance;
    const inwardY = (cy - fish.y) / distance;
    const alignment = Math.max(-1, Math.min(1, this.facingCos * inwardX + this.facingSin * inwardY));
    const longitudinal = alignment >= 0 ? MOUTH : TAIL;
    return r + (longitudinal * Math.abs(alignment) + SIDE * Math.sqrt(Math.max(0, 1 - alignment * alignment))) * scale + EDGE_GAP;
  }

  /** The bubble whose exclusion disc `(x, y)` lies deepest inside, other than `except`; -1 if none. */
  private deepest(fish: Fish, x: number, y: number, scale: number, except: number) {
    let found = -1;
    let depth = 0.001;
    const widest = (TAIL + SIDE) * scale;
    for (let entry = this.cellHead[this.cellOf(x, y)]!; entry !== -1; entry = this.entryNext[entry]!) {
      const bubble = this.entryBubble[entry]!;
      if (bubble === except) continue;
      const cx = this.discs[bubble * 4]!;
      const cy = this.discs[bubble * 4 + 1]!;
      const r = this.discs[bubble * 4 + 2]!;
      // exclusion() never exceeds r + widest + EDGE_GAP (its value at distance 0), so a disc that far or further
      // cannot overlap by `depth` (> 0.001 px, far above the squares' rounding): skipped before hypot and exclusion.
      const dx = x - cx;
      const dy = y - cy;
      const bound = r + widest + EDGE_GAP;
      if (dx * dx + dy * dy > bound * bound) continue;
      const distance = Math.hypot(dx, dy);
      const overlap = this.exclusion(fish, cx, cy, r, distance, scale) - distance;
      if (overlap > depth) {
        depth = overlap;
        found = bubble;
      }
    }
    return found;
  }

  private removeInward(fish: Fish, cx: number, cy: number) {
    const dx = fish.x - cx;
    const dy = fish.y - cy;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.001) return;
    const inward = Math.min(0, (fish.vx * dx + fish.vy * dy) / distance);
    fish.vx -= (inward * dx) / distance;
    fish.vy -= (inward * dy) / distance;
  }

  /**
   * Moves a fish to the nearest point clear of every bubble. Out of one disc
   * the nearest point is radial; where that lands inside a second disc (the
   * notch between two pressed bubbles) it is the nearer crossing of the two
   * exclusion circles, so the fish settles in the notch instead of bouncing.
   * Leaves in `pagePush` how deep a page's bubble had come over it.
   */
  resolve(fish: Fish, scale: number, inField = true) {
    this.pagePush = 0;
    this.facingCos = Math.cos(fish.facing);
    this.facingSin = Math.sin(fish.facing);
    for (let pass = 0; pass < 16; pass += 1) {
      const a = this.deepest(fish, fish.x, fish.y, scale, -1);
      if (a < 0) break;
      const ax = this.discs[a * 4]!;
      const ay = this.discs[a * 4 + 1]!;
      const dx = fish.x - ax;
      const dy = fish.y - ay;
      const distance = Math.hypot(dx, dy);
      const ra = this.exclusion(fish, ax, ay, this.discs[a * 4 + 2]!, distance, scale) + 0.01;
      // How deep a page's bubble (not a travelling portion) had come over the fish.
      if (a >= this.pageStart) this.pagePush = Math.max(this.pagePush, ra - distance);
      const fallback = unit(fish.seed, a) * Math.PI * 2;
      const ux = distance > 0.001 ? dx / distance : Math.cos(fallback);
      const uy = distance > 0.001 ? dy / distance : Math.sin(fallback);
      const px = ax + ux * ra;
      const py = ay + uy * ra;
      const b = this.deepest(fish, px, py, scale, a);
      this.removeInward(fish, ax, ay);
      if (b < 0) {
        fish.x = px;
        fish.y = py;
        continue;
      }
      const bx = this.discs[b * 4]!;
      const by = this.discs[b * 4 + 1]!;
      const rb = this.exclusion(fish, bx, by, this.discs[b * 4 + 2]!, Math.hypot(px - bx, py - by), scale) + 0.01;
      const cx = bx - ax;
      const cy = by - ay;
      const d = Math.hypot(cx, cy);
      if (d < 0.001 || d >= ra + rb || d <= Math.abs(ra - rb)) {
        fish.x = px;
        fish.y = py;
        continue;
      }
      const along = (ra * ra - rb * rb + d * d) / (2 * d);
      const half = Math.sqrt(Math.max(0, ra * ra - along * along));
      const mx = ax + (cx * along) / d;
      const my = ay + (cy * along) / d;
      const ox = (-cy / d) * half;
      const oy = (cx / d) * half;
      const first = Math.hypot(mx + ox - fish.x, my + oy - fish.y);
      const second = Math.hypot(mx - ox - fish.x, my - oy - fish.y);
      const sign = first <= second ? 1 : -1;
      fish.x = mx + ox * sign;
      fish.y = my + oy * sign;
      this.removeInward(fish, bx, by);
    }
    if (inField) {
      fish.x = Math.max(0, Math.min(this.width - 0.01, fish.x));
      fish.y = Math.max(0, Math.min(this.height - 0.01, fish.y));
    }
    // Held against the field's edge by a bubble, or wedged between three or
    // more (a travelling portion pressing it on the raft): take the nearest
    // clear point on widening rings around it.
    if (this.deepest(fish, fish.x, fish.y, scale, -1) >= 0) {
      search: for (let ring = 1; ring <= 24; ring += 1) {
        const reach = ring * 3;
        const steps = 8 + ring * 2;
        const offset = unit(fish.seed, ring) * Math.PI * 2;
        for (let step = 0; step < steps; step += 1) {
          const angle = offset + (step * Math.PI * 2) / steps;
          const x = fish.x + Math.cos(angle) * reach;
          const y = fish.y + Math.sin(angle) * reach;
          if (inField && (x < 0 || y < 0 || x >= this.width || y >= this.height)) continue;
          if (this.deepest(fish, x, y, scale, -1) >= 0) continue;
          fish.x = x;
          fish.y = y;
          break search;
        }
      }
    }
  }
}
