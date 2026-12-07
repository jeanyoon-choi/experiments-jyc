// A fish's choice of page when its attention lapses: the surfer's step along one of its page's links (follow), or
// looking about and picking by salience (lookAbout). The draws from the random stream are in a pinned order.

import { match, SIZE } from "../rules/disposition.ts";
import type { AttentionInput } from "./attention.ts";
import { unit } from "./math.ts";
import type { Memory } from "./memory.ts";
import { MAX_PAGES, type Fish } from "./model.ts";

/** What the choice reads of the pages and keeps as scratch; attention.ts holds one. */
export type Choosing = {
  /** Per page: when it appeared (s) and how many fish attend it. */
  born: Float64Array;
  crowd: Uint16Array;
  /** Scratch: each page's appeal to the fish reconsidering. */
  scores: Float64Array;
  /** Scratch for lookAbout(): the pages that score, by index. */
  order: Int32Array;
  /** Scratch for follow(): one page's links copied flat from a web that keeps them as objects. */
  linkTarget: Int32Array;
  linkWeight: Float64Array;
  /** The hold angle found with the page follow() or lookAbout() chose. */
  found: number;
};

export const createChoosing = (): Choosing => ({
  born: new Float64Array(MAX_PAGES),
  crowd: new Uint16Array(MAX_PAGES),
  scores: new Float64Array(MAX_PAGES),
  order: new Int32Array(MAX_PAGES),
  linkTarget: new Int32Array(16),
  linkWeight: new Float64Array(16),
  found: 0,
});

/** The surfer's step: one of `previous`'s links, by weight, if the page it leads to can be reached; else -1. */
export function follow(fish: Fish, previous: number, input: AttentionInput, memory: Memory, choosing: Choosing) {
  const { web, faces, random, hold, clearance } = input;
  const pageCount = faces.pageCount;
  let targets: Int32Array;
  let weights: Float64Array;
  let start = 0;
  let end = 0;
  if ("out" in web) {
    // Links kept as objects: this page's, copied in their order (values as they are).
    const links = web.out[previous];
    end = links ? links.length : 0;
    if (choosing.linkTarget.length < end) {
      choosing.linkTarget = new Int32Array(end * 2);
      choosing.linkWeight = new Float64Array(end * 2);
    }
    targets = choosing.linkTarget;
    weights = choosing.linkWeight;
    for (let index = 0; index < end; index += 1) {
      targets[index] = links![index]!.target;
      weights[index] = links![index]!.weight;
    }
  } else {
    targets = web.linkTarget;
    weights = web.linkWeight;
    start = web.linkStart[previous]!;
    end = web.linkStart[previous + 1]!;
  }
  let chosen = -1;
  let total = 0;
  // A link's pull on this fish is its weight by what the fish's disposition makes of where it leads.
  const dispositions = input.dispositions;
  const parameters = input.parameters;
  for (let index = start; index < end; index += 1) if (targets[index]! < pageCount) total += weights[index]! * memory.leaning(targets[index]!, dispositions, parameters);
  // Up to three draws, so one buried target does not end the surf.
  for (let draw = 0; draw < 3 && total > 1e-9 && chosen < 0; draw += 1) {
    let cursor = random.next() * total;
    for (let index = start; index < end; index += 1) {
      const target = targets[index]!;
      if (target >= pageCount) continue;
      cursor -= weights[index]! * memory.leaning(target, dispositions, parameters);
      if (cursor > 0) continue;
      const at = faces.discOf(target);
      const found = faces.exposedAngle(target, Math.atan2(fish.y - faces.discs[at + 1]!, fish.x - faces.discs[at]!), hold, clearance);
      if (found !== null) {
        chosen = target;
        choosing.found = found;
      }
      break;
    }
  }
  return chosen;
}

/** Looking about: the most appealing page that can be reached; -1 when none can. */
export function lookAbout(fish: Fish, id: number, previous: number, input: AttentionInput, memory: Memory, choosing: Choosing) {
  const { shown, parameters, faces, time, hold, clearance, dispositions } = input;
  const pageCount = faces.pageCount;
  const discs = faces.discs;
  const mean = 1 / Math.max(1, pageCount);
  const { scores, order } = choosing;
  // Pages that score, in index order: a buried page (no hold point anywhere round it) cannot be chosen. Whether a
  // page is buried is worked out only when it is the best left (exposedAngle below asks, once per page a step);
  // one already found buried in this step is left out here. The page chosen is the same either way.
  let candidates = 0;
  for (let page = 0; page < pageCount; page += 1) {
    if (faces.knownBuried(page)) {
      scores[page] = 0;
      continue;
    }
    const at = faces.discOf(page);
    const discX = discs[at]!;
    const discY = discs[at + 1]!;
    const gap = Math.max(0, Math.hypot(discX - fish.x, discY - fish.y) - discs[at + 2]!);
    const salience = Math.sqrt(Math.max(shown[page]!, 0) / mean);
    const novelty = 1 + parameters.novelty * 4 * Math.exp(-(time - choosing.born[page]!) / 4);
    const loyalty = page === previous ? 1.2 : 1;
    // The fish's own disposition against the bubble's; without taste, a fixed value per fish and page.
    const affinity = parameters.taste > 0 ? Math.exp(parameters.taste * match(memory.taste, 0, dispositions, page * SIZE)) : 0.8 + 0.4 * unit(id, page + 5);
    scores[page] = (salience * novelty * loyalty * affinity) / ((80 + gap) * memory.boredom(page, dispositions, parameters) * (1 + choosing.crowd[page]! * 0.3));
    if (scores[page]! > 0) order[candidates++] = page;
  }
  // The best-scoring page that is reachable (lowest index among equals): the
  // most salient first, so the search for an open hold point runs only
  // until one is found, not for every page that beats the best so far.
  for (;;) {
    let page = -1;
    let best = 0;
    for (let index = 0; index < candidates; index += 1) {
      const other = order[index]!;
      if (scores[other]! > best) {
        best = scores[other]!;
        page = other;
      }
    }
    if (page < 0) return -1;
    const at = faces.discOf(page);
    const found = faces.exposedAngle(page, Math.atan2(fish.y - discs[at + 1]!, fish.x - discs[at]!), hold, clearance);
    if (found !== null) {
      choosing.found = found;
      return page;
    }
    scores[page] = 0;
  }
}
