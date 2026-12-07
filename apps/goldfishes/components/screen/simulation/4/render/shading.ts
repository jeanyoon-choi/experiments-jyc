// The material and its surroundings, shared by the raft's spheres (foam.ts)
// and by anything drawn in the same material (objects/): the coat (coloured
// metal or lacquer under a clear coat) or a material (materials/), the
// photographed room and key light, the ground. Every Look parameter (look.ts)
// is a uniform of the same name, set by FoamRenderer.shade.
//
// The GLSL is in glsl/, one chunk per concern; this file joins them in the order GLSL needs (a function after
// what it calls).

import { BODY } from "./glsl/body";
import { COAT } from "./glsl/coat";
import { ENVIRONMENT } from "./glsl/environment";
import { HASH } from "./glsl/hash";
import { LIGHTING } from "./glsl/lighting";
import { SHADING_UNIFORMS } from "./glsl/uniforms";
import { SET_UP_WORLD, TO_WORLD, WORLD_FRAME } from "./glsl/world";
import { MATERIAL_GLSL } from "./materials";

export type { Look } from "./look";

export { COAT };

// The material and its surroundings, shared by the spheres and by anything
// else drawn in the same material (objects/): every Look parameter is a
// uniform here, set by FoamRenderer.shade. Call setUpWorld() first.
export const SHADING = [SHADING_UNIFORMS, WORLD_FRAME, HASH, "\n", COAT, "\n", BODY, ENVIRONMENT, TO_WORLD, LIGHTING, SET_UP_WORLD, MATERIAL_GLSL, "\n"].join("");
