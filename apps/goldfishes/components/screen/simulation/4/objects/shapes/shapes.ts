// The objects' meshes, each one inflated volume as a bubble is one sphere.
// Coordinates are the raft's screen frame: x right, y down, z towards the
// camera; an object fills the unit disc (a bubble of radius 1) and rises
// from z 0. Only the side facing the camera is built: the raft is seen from
// above.
//
// A part is a flat outline inflated like a balloon: from its centre, every
// direction runs out to the outline, and the height falls from the top to
// nothing at the edge, as a sphere's does over its disc (profile 2), or
// flatter on top and rounder at the edge (higher profiles). An object is a
// few parts in one material: a part laid on another (the robot's eyes, the
// GPU's fans) rises from its height there.

// Four files: the kinds' parts (inflated-parts.ts, data), the mesher that inflates them (inflate.ts), a loaded
// model's fit (fitted.ts) and the types (shape-types.ts).

import { fitted } from "./fitted.ts";
import { gpuGeometry } from "./gpu-card.ts";
import { inflated } from "./inflate.ts";
import { FILL, partsOf } from "./inflated-parts.ts";
import { isModel, modelGeometry } from "./models.ts";
import type { MeshKind, ShapeMesh } from "./shape-types.ts";

export { fitted } from "./fitted.ts";
export type { MeshKind, ShapeMesh } from "./shape-types.ts";

/** One object's mesh, its parts together, scaled to fill the unit disc; `detailed` false: lighter, for small ones. */
export function shapeOf(kind: MeshKind, detailed = true): ShapeMesh {
  if (kind === "gpu") {
    const { positions, normals } = gpuGeometry(detailed);
    for (let index = 0; index < positions.length; index += 3) {
      positions[index] = positions[index]! * FILL.gpu;
      positions[index + 1] = positions[index + 1]! * FILL.gpu;
    }
    return { positions, normals, indices: Uint32Array.from({ length: positions.length / 3 }, (_, index) => index) };
  }
  if (isModel(kind)) return fitted(modelGeometry(kind, detailed), FILL[kind]);
  const parts = partsOf(kind).map((part) => (detailed ? part : { ...part, sectors: Math.max(12, Math.round(part.sectors / 2)), rings: Math.max(3, Math.round(part.rings / 2)) }));
  return inflated(parts, FILL[kind]);
}
