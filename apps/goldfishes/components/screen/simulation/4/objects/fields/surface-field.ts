// A surface seen from above made a field: height, signed distance to the outline, normal, membrane and reach.

import { distanceTo } from "./distance.ts";
import { FIELD_EXTENT, FIELD_SIZE, SUPERSAMPLE, type Field } from "./frame.ts";
import { membraneOf } from "./membrane.ts";

/** The field of a surface seen from above: per fine texel its height (−∞ where nothing covers it) and normal x, y. */
export function fieldOfSurface(height: Float32Array, normal: Float32Array): Field {
  const fine = FIELD_SIZE * SUPERSAMPLE;
  const covered = (at: number) => height[at]! > -Infinity;
  const toInside = distanceTo(covered, fine);
  const toOutside = distanceTo((at) => !covered(at), fine);
  const unit = (FIELD_EXTENT * 2) / fine;
  const data = new Float32Array(FIELD_SIZE * FIELD_SIZE * 4);
  let thickness = 0;
  let peak = 0;
  const cells = SUPERSAMPLE * SUPERSAMPLE;
  for (let y = 0; y < FIELD_SIZE; y += 1) {
    for (let x = 0; x < FIELD_SIZE; x += 1) {
      let h = 0;
      let s = 0;
      let nx = 0;
      let ny = 0;
      let inside = 0;
      for (let sy = 0; sy < SUPERSAMPLE; sy += 1) {
        for (let sx = 0; sx < SUPERSAMPLE; sx += 1) {
          const at = (y * SUPERSAMPLE + sy) * fine + x * SUPERSAMPLE + sx;
          // Half a fine texel either side of the outline, so the zero falls on the edge between texels.
          if (covered(at)) {
            s -= (Math.sqrt(toOutside[at]!) - 0.5) * unit;
            h += Math.max(0, height[at]!);
            nx += normal[at * 2]!;
            ny += normal[at * 2 + 1]!;
            inside += 1;
          } else {
            s += (Math.sqrt(toInside[at]!) - 0.5) * unit;
          }
        }
      }
      const at = (y * FIELD_SIZE + x) * 4;
      s /= cells;
      data[at] = inside > 0 ? h / inside : 0;
      data[at + 1] = s;
      data[at + 2] = inside > 0 ? nx / inside : 0;
      data[at + 3] = inside > 0 ? ny / inside : 0;
      thickness = Math.max(thickness, -s);
      peak = Math.max(peak, data[at]!);
    }
  }
  return { data, thickness, peak, membrane: membraneOf(data), ...reachOf(data) };
}

/** The furthest texel inside the outline from the centre, along x or y (reach) and in any direction (outline); object units, a texel's margin. */
function reachOf(data: Float32Array) {
  const unit = (FIELD_EXTENT * 2) / FIELD_SIZE;
  let reach = 0;
  let outline = 0;
  for (let y = 0; y < FIELD_SIZE; y += 1) {
    for (let x = 0; x < FIELD_SIZE; x += 1) {
      if (data[(y * FIELD_SIZE + x) * 4 + 1]! >= 0) continue;
      const px = Math.abs((x + 0.5) * unit - FIELD_EXTENT);
      const py = Math.abs((y + 0.5) * unit - FIELD_EXTENT);
      reach = Math.max(reach, px, py);
      outline = Math.max(outline, px * px + py * py);
    }
  }
  return { reach: Math.min(FIELD_EXTENT, reach + 2 * unit), outline: Math.sqrt(outline) + 2 * unit };
}
