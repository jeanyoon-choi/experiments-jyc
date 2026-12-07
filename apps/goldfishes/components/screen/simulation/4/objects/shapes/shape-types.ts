// What a mesh kind is and what its mesh holds (see shapes.ts).

import type { BuiltInKind, CurrencyKind, FaceKind, LogoKind, SnsKind } from "../kinds/groups.ts";

/** The kinds built as meshes (the logos are marks: marks.ts; the faces are heads: faces.ts; the currency signs glyphs: currency.ts; SNS reliefs: sns.ts). */
export type MeshKind = Exclude<BuiltInKind, LogoKind | FaceKind | CurrencyKind | SnsKind>;

export type ShapeMesh = {
  /** x y z per vertex. */
  positions: Float32Array;
  /** Unit normals, x y z per vertex. */
  normals: Float32Array;
  indices: Uint32Array;
};
