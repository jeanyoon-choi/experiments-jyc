// PageRank of the weighted web: power iteration, warm-started.

import { scratch } from "./scratch.ts";
import type { RankedWeb } from "./types.ts";

const TOLERANCE = 1e-9;
const MAX_ITERATIONS = 200;

/** Total outgoing weight of a page. */
export function outWeight(web: RankedWeb, page: number) {
  let total = 0;
  for (const entry of web.out[page]!) total += entry.weight;
  return total;
}

/** Power iteration on the weighted web, warm-started from the current ranks. */
export function computeRank(web: RankedWeb) {
  const n = web.size;
  if (n === 0) return 0;
  const d = web.damping;
  let current = scratch.rankCurrent;
  let next = scratch.rankNext;
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    current[i] = web.rank[i]!;
    sum += current[i]!;
  }
  if (!(sum > 0)) current.fill(1 / n, 0, n);
  else for (let i = 0; i < n; i += 1) current[i] = current[i]! / sum;
  const totals = scratch.rankTotals;
  for (let i = 0; i < n; i += 1) totals[i] = outWeight(web, i);
  let iteration = 0;
  for (; iteration < MAX_ITERATIONS; iteration += 1) {
    let dangling = 0;
    for (let i = 0; i < n; i += 1) if (totals[i]! <= 1e-12) dangling += current[i]!;
    next.fill((1 - d) / n + (d * dangling) / n, 0, n);
    for (let i = 0; i < n; i += 1) {
      if (totals[i]! <= 1e-12) continue;
      const scale = (d * current[i]!) / totals[i]!;
      for (const entry of web.out[i]!) next[entry.target] = next[entry.target]! + scale * entry.weight;
    }
    let change = 0;
    for (let i = 0; i < n; i += 1) change += Math.abs(next[i]! - current[i]!);
    // The step just taken becomes the current distribution; the old one is overwritten next step.
    const taken = next;
    next = current;
    current = taken;
    if (change < TOLERANCE) break;
  }
  scratch.rankCurrent = current;
  scratch.rankNext = next;
  sum = 0;
  for (let i = 0; i < n; i += 1) sum += current[i]!;
  for (let i = 0; i < n; i += 1) web.rank[i] = current[i]! / sum;
  return iteration + 1;
}
