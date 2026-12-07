// 재질: every material other than the coat is one entry (types.ts MaterialEntry) — 젤 · 세럼, 석고, 석고 v2, 유리,
// 맥시멀 믹스 … — each in its own file with its GLSL, its uniforms' defaults, its sliders and its 연출. The raft's
// spheres (render/foam.ts) and the objects (objects/object-pass.ts) describe the point they shade as one Surface
// and call shadeMaterial(s) (index.ts), so a material is written once and draws both. The coat (material 0) stays
// in the passes.
//
// SURFACE is what every material's GLSL is written over; its chunks are in glsl/.

import { JOIN_NEIGHBOURS, LAST_FRAME, MIRROR, NEIGHBOUR_TRACE } from "./glsl/last-frame";
import { NOISE } from "./glsl/noise";
import { SURFACE_STRUCT } from "./glsl/surface-struct";

export type { MaterialControl, MaterialEntry } from "./types";

export const SURFACE = [SURFACE_STRUCT, LAST_FRAME, NEIGHBOUR_TRACE, JOIN_NEIGHBOURS, MIRROR, NOISE].join("");
