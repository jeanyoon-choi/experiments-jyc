// A filled outline made a field: blown up as one balloon (the marks, the currency signs, catalogue/relief.ts).

import { FIELD_EXTENT, FIELD_SIZE, SUPERSAMPLE, type Field } from "./frame.ts";
import { solveMembrane } from "./membrane.ts";
import { fieldOfSurface } from "./surface-field.ts";

/** The membrane's grid for a mark: fine enough for its thinnest strokes (a few texels across). */
export const MARK_MEMBRANE = 256;
/** A mark's balloon height over its inscribed radius (shapes.ts's heart: 0.9). */
export const MARK_HEIGHT = 0.9;

/** A filled outline (1 inside, 0 outside, on the fine grid) blown up as one balloon (fieldOfMark). */
export function fieldOfFill(coverage: Uint8Array): Field {
  const fine = FIELD_SIZE * SUPERSAMPLE;
  const size = MARK_MEMBRANE;
  const ratio = fine / size;
  // A coarse cell is inside where most of its fine texels are.
  const inside = new Uint8Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let count = 0;
      for (let sy = 0; sy < ratio; sy += 1) for (let sx = 0; sx < ratio; sx += 1) count += coverage[(y * ratio + sy) * fine + x * ratio + sx]!;
      inside[y * size + x] = count * 2 > ratio * ratio ? 1 : 0;
    }
  }
  const u = solveMembrane(inside, size);
  const step = (FIELD_EXTENT * 2) / size;
  const heightAt = (gx: number, gy: number) => {
    const fx = Math.min(size - 1.001, Math.max(0, gx));
    const fy = Math.min(size - 1.001, Math.max(0, gy));
    const x = Math.floor(fx);
    const y = Math.floor(fy);
    const tx = fx - x;
    const ty = fy - y;
    const at = y * size + x;
    const value = (u[at]! * (1 - tx) + u[at + 1]! * tx) * (1 - ty) + (u[at + size]! * (1 - tx) + u[at + size + 1]! * tx) * ty;
    return MARK_HEIGHT * 2 * Math.sqrt(Math.max(0, value));
  };
  const height = new Float32Array(fine * fine).fill(-Infinity);
  const normal = new Float32Array(fine * fine * 2);
  for (let y = 0; y < fine; y += 1) {
    for (let x = 0; x < fine; x += 1) {
      const at = y * fine + x;
      if (!coverage[at]) continue;
      // This fine texel's centre on the coarse grid.
      const gx = (x + 0.5) / ratio - 0.5;
      const gy = (y + 0.5) / ratio - 0.5;
      const h = heightAt(gx, gy);
      const hx = (heightAt(gx + 0.5, gy) - heightAt(gx - 0.5, gy)) / step;
      const hy = (heightAt(gx, gy + 0.5) - heightAt(gx, gy - 0.5)) / step;
      const length = Math.hypot(hx, hy, 1);
      height[at] = h;
      normal[at * 2] = -hx / length;
      normal[at * 2 + 1] = -hy / length;
    }
  }
  return fieldOfSurface(height, normal);
}
