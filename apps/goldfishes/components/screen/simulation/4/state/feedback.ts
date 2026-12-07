// The goldfish's feedback into the web. Apart from schema.ts so that the presets (presets/families.ts) load without
// the renderer (node --test).

import { ATTENDED_QUALITY } from "../web/model.ts";

/**
 * How much the goldfish's watching feeds back into the web. 품질에 주는 영향 scales it; 영향 상한 is the most log
 * quality watching can give a page above its group mean. How the school's size counts is the system's
 * (rules/versions.ts `perFish`).
 */
export type Feedback = { influence: number; ceiling: number };

export const FEEDBACK_DEFAULTS: Feedback = { influence: 0.52, ceiling: ATTENDED_QUALITY };
