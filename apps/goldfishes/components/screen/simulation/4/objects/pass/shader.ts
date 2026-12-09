// The object pass's two shaders, and nothing else: one square per object (instances.ts lays out what each carries),
// shaded by the spheres' own SHADING (render/shading.ts) with the object's normal in place of the sphere's. Per
// pixel it reads the two kinds' fields it flows between (fields/field-textures.ts: units 8–18) and blends them as
// liquid (morph/morph.ts). Drawn twice (object-pass.ts): `shading` 0 writes its height as depth and which instance
// it is, `shading` 1 its material where `sceneWinner` says it is the nearest surface.

//
// The GLSL is kept in named chunks (pass/glsl/), joined here in the order the shader reads:
//   vertex.ts           the vertex shader,
//   fragment-inputs.ts  the fragment shader's inputs and uniforms,
//   field-reads.ts      a kind's field and membrane at its address,
//   liquid-height.ts    main(): the outline, the solid's and the liquid's height, the depth,
//   material-branch.ts  main(): a material's shading,
//   coat-branch.ts      main(): the coat's shading.

import { SHADING } from "../../render/shading";
import { COAT_BRANCH, COAT_SURFACE } from "./glsl/coat-branch";
import { FIELD_READS } from "./glsl/field-reads";
import { FRAGMENT_INPUTS } from "./glsl/fragment-inputs";
import { DEPTH_AND_WORLD, LIQUID_HEIGHT, OUTLINE } from "./glsl/liquid-height";
import { MATERIAL_BRANCH } from "./glsl/material-branch";
import { VERTEX_SOURCE } from "./glsl/vertex";

export const VERTEX = VERTEX_SOURCE;

/** main()'s two ways through (render/materials/specialise.ts leaves out the one a program never takes). */
export const BRANCHES = { coat: COAT_BRANCH, coatless: "}\n", material: MATERIAL_BRANCH };

export const FRAGMENT = FRAGMENT_INPUTS + SHADING + "\n" + FIELD_READS + COAT_SURFACE + OUTLINE + LIQUID_HEIGHT + DEPTH_AND_WORLD + MATERIAL_BRANCH + COAT_BRANCH;
