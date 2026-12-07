// Each program's samplers and the units they read (units.ts), set once per program (gl.ts samplers).

import { UNIT } from "../units";

export const SPLAT_SAMPLERS = { first: UNIT.first };
export const SPHERE_SAMPLERS = { first: UNIT.first, second: UNIT.second, bubbleData: UNIT.bubbleData, neighbours: UNIT.neighbours, liquidField: UNIT.shadowField, liquidTint: UNIT.shadowTint };
/** Of every program that includes SHADING (the spheres' and, through shade(), the objects'). */
export const SHADING_SAMPLERS = { plates: UNIT.plates, printMap: UNIT.printMap, lightMap: UNIT.lightMap, lastScene: UNIT.lastScene };
export const SCENE_SAMPLERS = { sceneColour: UNIT.sceneColour, sceneDepth: UNIT.sceneDepth };
