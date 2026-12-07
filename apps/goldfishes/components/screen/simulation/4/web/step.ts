// One step of the living web: quality, fatigue, attention toward appeal, candidates discovered and faded, rank.

import { apart } from "./groups.ts";
import { gaussian, randomFor } from "./random.ts";
import { computeRank } from "./rank.ts";
import { scratch } from "./scratch.ts";
import { MAX_CANDIDATES, type RankedWeb, type WebParameters } from "./types.ts";

/** How fast fatigue builds above `burstAt`, per second per unit of ln(excess). */
const FATIGUE_GAIN = 3;

/** A fading candidate is dropped below this weight. */
const DROP_WEIGHT = 0.004;
const QUALITY_REVERSION = 0.08;

/** A page's appeal: its group's floor multiplier applies (1 with one group), and its fatigue divides it. */
function appeal(web: RankedWeb, page: number, floor: number) {
  return (web.rank[page]! + (floor * web.profiles[web.group[page]!]!.floor) / web.size) * Math.exp(web.quality[page]! - web.fatigue[page]!);
}

/** Picks a page with probability ∝ its appeal (from `appealOf`), excluding `exclude`. */
function pickByAppeal(web: RankedWeb, random: () => number, appealOf: ArrayLike<number>, exclude: (page: number) => boolean) {
  let total = 0;
  for (let page = 0; page < web.size; page += 1) if (!exclude(page)) total += appealOf[page]!;
  if (total <= 0) return null;
  let cursor = random() * total;
  let last: number | null = null;
  for (let page = 0; page < web.size; page += 1) {
    if (exclude(page)) continue;
    last = page;
    cursor -= appealOf[page]!;
    if (cursor <= 0) return page;
  }
  return last;
}

/**
 * Advances the web by `seconds`: quality reverts to its group's mean, pages
 * above `burstAt` tire and the rest recover, attention relaxes toward appeal,
 * and candidates are discovered and faded.
 */
export function stepRankedWeb(web: RankedWeb, seconds: number, parameters: WebParameters) {
  if (seconds <= 0) return;
  const random = randomFor(web);
  const appeals = scratch.appeals;

  // Quality: exponential reversion in log space, exact over the step.
  const keep = Math.exp(-QUALITY_REVERSION * seconds);
  // Fatigue: above burstAt × its share a page tires without letting up, until it bursts; below, it rests.
  const rest = Math.exp(-seconds / Math.max(0.1, parameters.recovery));
  for (let page = 0; page < web.size; page += 1) {
    const mean = web.profiles[web.group[page]!]!.quality;
    web.quality[page] = mean + (web.quality[page]! - mean) * keep;
    // One value is drawn here for every page and not used: simulation/3 draws it (for a wandering its system keeps
    // at zero), and the web's random sequence is kept the same as its own, draw for draw.
    gaussian(random);
    const excess = web.rank[page]! * web.size - parameters.burstAt;
    if (excess > 0) web.fatigue[page] = web.fatigue[page]! + FATIGUE_GAIN * Math.log1p(excess) * seconds;
    else web.fatigue[page] = web.fatigue[page]! * rest;
  }

  // Attention: each weight relaxes toward its target's share of appeal. Rank,
  // quality and size hold still through the step, so appeal is computed once.
  for (let page = 0; page < web.size; page += 1) appeals[page] = appeal(web, page, parameters.floor);
  const relaxes = web.profiles.map((profile) => 1 - Math.exp(-parameters.adaptation * profile.adaptation * seconds));
  const discovers = web.profiles.map((profile) => 1 - Math.exp(-parameters.discovery * profile.discovery * seconds));
  for (let page = 0; page < web.size; page += 1) {
    const relax = relaxes[web.group[page]!]!;
    const discover = discovers[web.group[page]!]!;
    const list = web.out[page]!;
    let total = 0;
    for (const entry of list) if (!entry.fading) total += appeals[entry.target]!;
    for (const entry of list) {
      const share = entry.fading || total <= 0 ? 0 : appeals[entry.target]! / total;
      entry.weight += (share - entry.weight) * relax;
    }
    for (let index = list.length - 1; index >= 0; index -= 1) {
      if (list[index]!.fading && list[index]!.weight < DROP_WEIGHT) list.splice(index, 1);
    }
    if (random() < discover) {
      const target = pickByAppeal(web, random, appeals, (other) => other === page || apart(web, page, other) || list.some((entry) => entry.target === other));
      if (target !== null) {
        const active = list.filter((entry) => !entry.fading);
        if (active.length >= MAX_CANDIDATES) {
          // A full page lets its weakest link fade to make room.
          let weakest = active[0]!;
          for (const entry of active) if (entry.weight < weakest.weight) weakest = entry;
          weakest.fading = true;
        }
        list.push({ target, weight: 0, fading: false });
      }
    }
  }

  computeRank(web);
}
