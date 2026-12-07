// 액체 모핑: every object, and the bubble itself, as one
// field over the plane, so any shape can flow into any other. The raft is seen
// from above: an object is only what faces the camera, a height over the disc
// (shapes.ts). Baked once per kind from its mesh, the field holds per texel
//   r: the height of its top surface (0 outside),
//   g: the signed distance to its outline (negative inside, object units),
//   b, a: the top surface's normal, x and y (z is the rest of a unit vector).
// The object pass (pass/shader.ts) samples two kinds' fields and blends them as a liquid: the
// outlines' distances interpolate (the outline flows from one shape to the
// other), and while melted the height is that of a drop held by surface
// tension over the flowing outline instead of either object's.
//
// The drop's height is the outline's membrane (∇²u = −1
// inside, u = 0 on the edge, height 2√u, exactly a sphere over a disc), kept
// coarser in a field of its own: a height made from the distance to the edge
// alone creases along the shape's middle (its medial axis), the membrane never does.

import { headSurface, type FaceBox, type Portrait } from "../shapes/faces.ts";
import { GLYPHS, GLYPH_BOLD } from "../shapes/currency.ts";
import { KIND, type CurrencyKind, type LogoKind, type ObjectKind } from "../kinds/groups.ts";
import { coverageOf, MARK_FILL, MARKS } from "../shapes/marks.ts";
import { shapeOf, type MeshKind, type ShapeMesh } from "../shapes/shapes.ts";
import { bubbleField } from "./bubble-field.ts";
import { distanceTo } from "./distance.ts";
import { fieldOfFill } from "./fill-field.ts";
import { FIELD_EXTENT, FIELD_SIZE, MEMBRANE_SIZE, SUPERSAMPLE, type Field } from "./frame.ts";
import { rasterise } from "./rasterise.ts";
import { fieldOfSurface } from "./surface-field.ts";

export { FIELD_EXTENT, FIELD_SIZE, MEMBRANE_SIZE, SUPERSAMPLE, type Field };
// The steps the fields are made by, each in its own file.
export { distanceTo } from "./distance.ts";
export { MARK_HEIGHT, MARK_MEMBRANE } from "./fill-field.ts";
export { solveMembrane } from "./membrane.ts";
export { rasterise } from "./rasterise.ts";
export { fieldOfSurface } from "./surface-field.ts";

/** What the fields are kept for: the bubble (layer 0), then every kind. */
export type FieldKind = "bubble" | ObjectKind;

/** A mesh's field (see the header). */
function fieldOfMesh(mesh: ShapeMesh): Field {
  const fine = FIELD_SIZE * SUPERSAMPLE;
  const { height, normal } = rasterise(mesh, fine);
  return fieldOfSurface(height, normal);
}

/**
 * A mark's field (marks.ts): its fill blown up as one balloon, ∇²u = −1 inside, height 2√u (a sphere over a
 * disc), the normal from the height's slope. Solved on a coarser grid and read bilinearly at the fine one.
 */
export function fieldOfMark(kind: LogoKind): Field {
  return fieldOfFill(coverageOf(MARKS[kind].path, FIELD_SIZE * SUPERSAMPLE, FIELD_EXTENT));
}

/**
 * A currency sign's field (currency.ts): its glyph filled a little smaller than a mark, then grown by GLYPH_BOLD
 * all round (every texel within that distance of the fill), so a regular weight's thin strokes become plump,
 * round-ended tubes before they are blown up as a mark's are.
 */
export function fieldOfGlyph(kind: CurrencyKind): Field {
  const fine = FIELD_SIZE * SUPERSAMPLE;
  const thin = coverageOf(GLYPHS[kind], fine, FIELD_EXTENT, MARK_FILL - GLYPH_BOLD);
  const distance = distanceTo((at) => thin[at] === 1, fine);
  const radius = (GLYPH_BOLD / (FIELD_EXTENT * 2)) * fine;
  const coverage = new Uint8Array(fine * fine);
  for (let at = 0; at < coverage.length; at += 1) coverage[at] = distance[at]! <= radius * radius ? 1 : 0;
  return fieldOfFill(coverage);
}

/**
 * A face's field (faces.ts): its head, the portrait's relief on it, read at the fine grid and made a field
 * as every other kind's. The portrait comes decoded (faces.ts loadPortrait), so this stays synchronous.
 */
export function fieldOfHead(portrait: Portrait, box: FaceBox): Field {
  const { height, normal } = headSurface(portrait, box, FIELD_SIZE * SUPERSAMPLE, FIELD_EXTENT);
  return fieldOfSurface(height, normal);
}

/** The field of a kind, or of the bubble; a face's needs its portrait first (fieldOfHead, field-worker.ts). */
export function fieldOf(kind: FieldKind): Field {
  if (kind === "bubble") return bubbleField();
  if (KIND[kind].source === "mark") return fieldOfMark(kind as LogoKind);
  if (KIND[kind].source === "glyph") return fieldOfGlyph(kind as CurrencyKind);
  if (KIND[kind].source === "face") throw new Error(`${kind}: a face's field is baked from its portrait (fieldOfHead)`);
  if (KIND[kind].make) throw new Error(`${kind}: a catalogue kind is baked by bake.ts (catalogue/relief.ts)`);
  return fieldOfMesh(shapeOf(kind as MeshKind));
}
