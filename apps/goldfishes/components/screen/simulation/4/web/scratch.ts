
import { MAX_PAGES } from "./types.ts";

// Scratch for computeRank and stepRankedWeb, reused between calls (web.size ≤ MAX_PAGES). Shared by every web and
// not re-entrant: each call fills what it reads before reading it, so webs stepped in turn do not see one another,
// but a call must finish before the next begins (one thread, nothing kept across calls).
export const scratch = {
  rankCurrent: new Float64Array(MAX_PAGES),
  rankNext: new Float64Array(MAX_PAGES),
  rankTotals: new Float64Array(MAX_PAGES),
  appeals: new Float64Array(MAX_PAGES),
};
