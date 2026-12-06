// One kind's bake, whatever makes it: the first kinds as fields.ts makes them, a face from its decoded portrait
// (faces.ts), and the catalogue's kinds (catalogue/relief.ts, catalogue/model.ts). Kept apart from fields.ts so the
// catalogue's modules, which build on fields.ts, never import it back. The workers (field-worker.ts) and the tests
// bake through here.

import { fieldOfModel } from "../catalogue/model.ts";
import { fieldOfRelief } from "../catalogue/relief.ts";
import type { ModelMake, ReliefMake } from "../catalogue/types.ts";
import { FACES, loadPortrait, type Portrait } from "../shapes/faces.ts";
import { fieldOf, fieldOfHead, type Field, type FieldKind } from "./fields.ts";
import { KIND, type FaceKind } from "../kinds/groups.ts";

// The tiers' slices (tier-data.ts), as the workers and the tests take them from here.
export { tiersOf, type TierData } from "./tier-data.ts";

/** A baked kind: its field. */
export type Baked = {
  field: Field;
  /** A face whose portrait could not be had, baked from a blank one: a later bake may fare better (field-worker.ts keeps none of these). */
  blank?: true;
};

const BLANK: Portrait = { width: 2, height: 2, luminance: new Float32Array(4).fill(0.5) };

/** A catalogue kind's making baked. */
export function bakeMake(make: ReliefMake | ModelMake): Baked {
  return { field: make.source === "model" ? fieldOfModel(make) : fieldOfRelief(make).field };
}

/** Any kind (a face fetches its portrait first; if that fails, a head without a likeness, so nothing waits for ever). */
export async function bakeKind(kind: FieldKind): Promise<Baked> {
  if (kind === "bubble") return { field: fieldOf(kind) };
  const entry = KIND[kind];
  if (entry?.make) return bakeMake(entry.make);
  if (entry?.source !== "face") return { field: fieldOf(kind) };
  const face = FACES[kind as FaceKind];
  const loaded = await loadPortrait(face).catch(() => null);
  return { field: fieldOfHead(loaded ?? BLANK, face.box), ...(loaded ? {} : { blank: true as const }) };
}
