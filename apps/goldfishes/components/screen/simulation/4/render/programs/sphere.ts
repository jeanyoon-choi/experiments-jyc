// The spheres, at full resolution: each pixel gathers the bubbles the ownership passes found round it, decides
// exactly which owns it and how far its free face and nearest wall are, and shades it — the coat (material 0)
// here, any other material through one Surface (materials/). Its height goes to the frame's depth, its body's id
// to the frame's alpha (units.ts).
//
// The source is joined here from its parts (sphere/): what stands outside main(), then main() in four steps.

import { SHADING } from "../shading";
import { HALO } from "./halo";
import { COAT_PATH } from "./sphere/coat-path";
import { SPHERE_HELPERS, SPHERE_INPUTS } from "./sphere/declarations";
import { GROUND } from "./sphere/ground";
import { MATERIAL_SURFACE } from "./sphere/material-surface";
import { RESOLVE_OWNER } from "./sphere/resolve-owner";

/** main()'s two ways through (materials/specialise.ts leaves out the one a program never takes). */
export const SPHERE_BRANCHES = { coat: COAT_PATH + "}\n", coatless: "}\n", material: MATERIAL_SURFACE };

export const SPHERE_FRAGMENT = [
  SPHERE_INPUTS,
  HALO,
  "\n",
  SHADING,
  "\n",
  SPHERE_HELPERS,
  "\nvoid main() {\n  setUpWorld();\n",
  RESOLVE_OWNER,
  GROUND,
  MATERIAL_SURFACE,
  COAT_PATH,
  "}\n",
].join("");
