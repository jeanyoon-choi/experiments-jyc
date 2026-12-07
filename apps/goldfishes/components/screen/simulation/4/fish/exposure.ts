// The exposure and enclosure queries over the disc grid: where a page's free face is, whether a page is buried
// under its neighbours, whether a point is shut in a cavity of the raft.

import { CELL, type DiscGrid } from "./disc-grid.ts";
import { MAX_PAGES } from "./model.ts";

const ANGLE_STEPS = 12;
const TAU = Math.PI * 2;
/** Radians by which neighbours' arcs must overlap for buried() to call a hold circle closed. */
const ARC_MARGIN = 1e-6;
/** Distances beyond a hold point (px) that must be open water too. */
const OPEN_WATER = [36, 80, 130] as const;
/** Rays and their reach (px) for enclosed(): blocked every way means enclosed. */
const ENCLOSURE_RAYS = 12;
const ENCLOSURE_REACH = 220;

/** What buried() keeps between calls: per page, the step its burial was last worked out in and the answer; scratch for its arcs. */
export type Burial = {
  step: Int32Array;
  value: Uint8Array;
  /** The step now (the school's obstacles count it up at each build). */
  stepIndex: number;
  arcs: Float64Array;
  order: Int32Array;
  seen: Int32Array;
  seenStamp: number;
};

export const createBurial = (): Burial => ({
  step: new Int32Array(MAX_PAGES).fill(-1),
  value: new Uint8Array(MAX_PAGES),
  stepIndex: 0,
  arcs: new Float64Array(512),
  order: new Int32Array(256),
  seen: new Int32Array(2_048),
  seenStamp: 0,
});

/**
 * The free angle around `page` nearest to `preferred`, searched both ways in
 * ANGLE_STEPS around the whole circle; null when the page is buried. A
 * hold point counts only if water stays open along OPEN_WATER beyond it,
 * so a cavity between bubbles inside the raft is not a place to go.
 */
export function exposedAngle(grid: DiscGrid, burial: Burial, page: number, preferred: number, hold: number, clearance: number) {
  // A page whose whole hold circle lies under its neighbours has no free angle, whichever is preferred.
  if (buried(grid, burial, page, hold, clearance)) return null;
  const at = grid.discOf(page);
  const discX = grid.discs[at]!;
  const discY = grid.discs[at + 1]!;
  const radius = grid.discs[at + 2]! + hold;
  for (let step = 0; step <= ANGLE_STEPS / 2; step += 1) {
    // Step 0 once, then each step either way.
    for (let sign = 1; sign >= (step === 0 ? 1 : -1); sign -= 2) {
      const angle = preferred + (sign * step * Math.PI * 2) / ANGLE_STEPS;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      if (!grid.free(discX + cos * radius, discY + sin * radius, clearance, page)) continue;
      let open = true;
      for (const distance of OPEN_WATER) {
        const bx = discX + cos * (radius + distance);
        const by = discY + sin * (radius + distance);
        // The field's edge counts as open water.
        if (bx < 0 || by < 0 || bx > grid.width || by > grid.height) break;
        if (!grid.free(bx, by, clearance, page)) {
          open = false;
          break;
        }
      }
      if (open) return angle;
    }
  }
  return null;
}

/**
 * True when the neighbouring page discs (grown by `clearance`) cover the
 * page's whole hold circle (radius + `hold`), so no point exposedAngle()
 * could try is free. Worked out once per page per step, from the arcs each
 * neighbour covers; arcs must overlap by ARC_MARGIN, so a circle only just
 * closed counts as open and is searched by exposedAngle().
 */
export function buried(grid: DiscGrid, burial: Burial, page: number, hold: number, clearance: number) {
  if (burial.step[page] === burial.stepIndex) return burial.value[page] === 1;
  burial.step[page] = burial.stepIndex;
  burial.value[page] = 0;
  const { discs, entryNext, entryBubble, pageStart } = grid;
  const { arcs, seen } = burial;
  const own = pageStart + page;
  const cx = discs[own * 4]!;
  const cy = discs[own * 4 + 1]!;
  const radius = discs[own * 4 + 2]! + hold;
  // Every disc that covers a point of the circle inside the field is listed in that point's cell.
  const x0 = Math.max(0, Math.floor((cx - radius) / CELL));
  const x1 = Math.min(grid.gridColumns - 1, Math.floor((cx + radius) / CELL));
  const y0 = Math.max(0, Math.floor((cy - radius) / CELL));
  const y1 = Math.min(grid.gridRows - 1, Math.floor((cy + radius) / CELL));
  burial.seenStamp += 1;
  let count = 0;
  for (let row = y0; row <= y1; row += 1) {
    for (let column = x0; column <= x1; column += 1) {
      for (let entry = grid.cellHead[row * grid.gridColumns + column]!; entry !== -1; entry = entryNext[entry]!) {
        const bubble = entryBubble[entry]!;
        if (bubble < pageStart || bubble === own || seen[bubble] === burial.seenStamp) continue;
        seen[bubble] = burial.seenStamp;
        const dx = discs[bubble * 4]! - cx;
        const dy = discs[bubble * 4 + 1]! - cy;
        const reach = discs[bubble * 4 + 2]! + clearance;
        const distance = Math.hypot(dx, dy);
        if (distance + radius < reach - ARC_MARGIN) {
          // The whole circle lies inside this one disc.
          burial.value[page] = 1;
          return true;
        }
        if (distance < 1e-9) continue;
        const cos = (radius * radius + distance * distance - reach * reach) / (2 * radius * distance);
        if (cos >= 1) continue;
        const half = Math.acos(Math.max(-1, cos));
        let start = Math.atan2(dy, dx) - half;
        start -= Math.floor(start / TAU) * TAU;
        if (count * 2 + 2 > arcs.length) return false;
        arcs[count * 2] = start;
        arcs[count * 2 + 1] = start + 2 * half;
        count += 1;
      }
    }
  }
  if (count === 0) return false;
  // Sorted by start; swept from the first start round to it again, each arc and its copy a turn later.
  // (An insertion sort, stable as Array.prototype.sort is: the same order, without a call per comparison.)
  const order = burial.order;
  for (let index = 0; index < count; index += 1) {
    const key = arcs[index * 2]!;
    let to = index - 1;
    while (to >= 0 && arcs[order[to]! * 2]! > key) {
      order[to + 1] = order[to]!;
      to -= 1;
    }
    order[to + 1] = index;
  }
  const first = arcs[order[0]! * 2]!;
  let end = first;
  for (let turn = 0; turn < 2; turn += 1) {
    for (let index = 0; index < count; index += 1) {
      const arc = order[index]!;
      const start = arcs[arc * 2]! + turn * TAU;
      if (start > end - ARC_MARGIN && !(turn === 0 && index === 0)) return false;
      end = Math.max(end, arcs[arc * 2 + 1]! + turn * TAU);
      if (end >= first + TAU + ARC_MARGIN) {
        burial.value[page] = 1;
        return true;
      }
    }
  }
  return false;
}

/** True when every ray from (x, y) meets a page bubble within ENCLOSURE_REACH: a cavity inside the raft. */
export function enclosed(grid: DiscGrid, x: number, y: number, clearance: number) {
  for (let ray = 0; ray < ENCLOSURE_RAYS; ray += 1) {
    const angle = (ray / ENCLOSURE_RAYS) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    let blocked = false;
    for (let distance = 10; distance <= ENCLOSURE_REACH; distance += 10) {
      const px = x + cos * distance;
      const py = y + sin * distance;
      if (px < 0 || py < 0 || px > grid.width || py > grid.height) break;
      if (!grid.free(px, py, clearance, -1)) {
        blocked = true;
        break;
      }
    }
    if (!blocked) return false;
  }
  return true;
}
