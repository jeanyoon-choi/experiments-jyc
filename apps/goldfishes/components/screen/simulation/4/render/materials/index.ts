// The materials (surface.ts): their GLSL in order, the dispatch on `material`,
// and everything the panels read from them. 2D 이미지 (media.ts, media-tiles.ts) is last so its GLSL follows
// print.ts's sampler.

import { ACID_MATERIAL } from "./acid";
import { GLASS_MATERIAL } from "./glass";
import { HMR_MATERIAL } from "./hmr";
import { MEDIA_MATERIAL } from "./media";
import { MIX_MATERIAL } from "./mix";
import { PLASTER_MATERIAL } from "./plaster";
import { PRINT_MATERIAL } from "./print";
import { SERUM_MATERIAL } from "./serum";
import { STONE_MATERIAL } from "./stone";
import { SURFACE } from "./surface";

export const MATERIALS = [SERUM_MATERIAL, PLASTER_MATERIAL, STONE_MATERIAL, GLASS_MATERIAL, MIX_MATERIAL, HMR_MATERIAL, PRINT_MATERIAL, ACID_MATERIAL, MEDIA_MATERIAL] as const;

/** Every material's uniforms at their defaults (a look's starting values). */
export const MATERIAL_DEFAULTS = {
  ...PLASTER_MATERIAL.defaults,
  ...STONE_MATERIAL.defaults,
  ...GLASS_MATERIAL.defaults,
  ...SERUM_MATERIAL.defaults,
  ...MIX_MATERIAL.defaults,
  ...HMR_MATERIAL.defaults,
  ...PRINT_MATERIAL.defaults,
  ...ACID_MATERIAL.defaults,
  ...MEDIA_MATERIAL.defaults,
};
export type MaterialValues = typeof MATERIAL_DEFAULTS;

/** shadeMaterial choosing by `material` (specialise.ts puts one material's call in its place). */
export const DISPATCH = /* glsl */ `
vec3 shadeMaterial(Surface s) {
  int id = int(material + 0.5);
${MATERIALS.map((entry) => `  if (id == ${entry.id}) return ${entry.call}(s);`).join("\n")}
  return s.albedo;
}
`;

/** SURFACE, each material's GLSL, then shadeMaterial(s) choosing by `material`. Included after SHADING's functions. */
export const MATERIAL_GLSL = [
  SURFACE,
  // 석고 first: other materials (and placeholders) may build on its plasterOf.
  ...[PLASTER_MATERIAL, ...MATERIALS.filter((entry) => entry !== PLASTER_MATERIAL)].map((entry) => entry.glsl),
  DISPATCH,
].join("\n");

/** The material with this id, or null for the coat (0). */
export function materialOf(id: number) {
  return MATERIALS.find((entry) => entry.id === Math.round(id)) ?? null;
}
