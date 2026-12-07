// Changes to the web from outside its step: a new web, a page added or let go of, a candidate link, the damping,
// attention from the goldfish. Each leaves the ranks computed.

import { groupProfiles, neediestGroup } from "./groups.ts";
import { gaussian, randomFor, randomIndex } from "./random.ts";
import { computeRank } from "./rank.ts";
import { ATTENDED_QUALITY, DAMPING_RANGE, DEFAULT_DAMPING, DEFAULT_DIVERSITY, DEFAULT_PAGES, MAX_GROUPS, MAX_PAGES, type RankedWeb } from "./types.ts";

/** Candidates each page of a new web starts with. */
const OPENING_LINKS = 2;

function candidate(web: RankedWeb, from: number, to: number) {
  return web.out[from]?.find((entry) => entry.target === to) ?? null;
}

/**
 * A random sparse web: every page starts with two settled candidates. With
 * `groups` > 1 the pages are dealt to groups by their profiles' shares and
 * link only within their group, so the web is that many disconnected parts,
 * each with its own character (`groupProfiles`); one group is the original web.
 */
export function createRankedWeb(size = DEFAULT_PAGES, seed = 0x2545f491, groups = 1, diversity = DEFAULT_DIVERSITY): RankedWeb {
  const groupCount = Math.max(1, Math.min(MAX_GROUPS, Math.round(groups)));
  const web: RankedWeb = {
    size,
    out: Array.from({ length: size }, () => []),
    rank: new Float64Array(MAX_PAGES),
    quality: new Float64Array(MAX_PAGES),
    fatigue: new Float64Array(MAX_PAGES),
    damping: DEFAULT_DAMPING,
    randomState: seed >>> 0 || 1,
    groups: groupCount,
    group: new Uint8Array(MAX_PAGES),
    profiles: groupProfiles(groupCount, diversity, seed),
    groupSize: new Uint16Array(MAX_GROUPS),
  };
  const members: number[][] = Array.from({ length: web.groups }, () => []);
  for (let page = 0; page < size; page += 1) {
    web.size = page;
    const group = neediestGroup(web);
    web.group[page] = group;
    web.groupSize[group] = web.groupSize[group]! + 1;
    members[group]!.push(page);
  }
  web.size = size;
  const random = randomFor(web);
  for (let page = 0; page < size; page += 1) {
    web.quality[page] = gaussian(random) * 0.5 + web.profiles[web.group[page]!]!.quality;
    const own = members[web.group[page]!]!;
    // A group too small to give every page two others links what it can.
    while (web.out[page]!.length < Math.min(OPENING_LINKS, own.length - 1)) {
      const target = own[randomIndex(random(), own.length)]!;
      if (target !== page && !candidate(web, page, target)) {
        web.out[page]!.push({ target, weight: 1 / OPENING_LINKS, fading: false });
      }
    }
  }
  computeRank(web);
  return web;
}

export function setDamping(web: RankedWeb, damping: number) {
  web.damping = Math.min(DAMPING_RANGE[1], Math.max(DAMPING_RANGE[0], damping));
  computeRank(web);
}

/** Adds `to` as a candidate of `from`, entering at `weight` (0 means it grows in). */
export function addCandidate(web: RankedWeb, from: number, to: number, weight = 0) {
  if (from === to || from < 0 || to < 0 || from >= web.size || to >= web.size) return false;
  const existing = candidate(web, from, to);
  if (existing) {
    existing.fading = false;
    existing.weight = Math.max(existing.weight, weight);
    return true;
  }
  web.out[from]!.push({ target: to, weight, fading: false });
  return true;
}

/**
 * Appends a page with no candidates, at its group's mean quality; null at
 * MAX_PAGES. Unless given, its group is the one furthest below its share.
 */
export function addPage(web: RankedWeb, group?: number) {
  if (web.size >= MAX_PAGES) return null;
  const chosen = Math.max(0, Math.min(web.groups - 1, group ?? neediestGroup(web)));
  const page = web.size;
  web.size += 1;
  web.out.push([]);
  web.group[page] = chosen;
  web.groupSize[chosen] = web.groupSize[chosen]! + 1;
  web.rank[page] = 1 / web.size;
  web.quality[page] = web.profiles[chosen]!.quality;
  web.fatigue[page] = 0;
  computeRank(web);
  return page;
}

/**
 * `page` is let go of and starts again as a newly added page would (a full web's way in): every candidate from it
 * and to it is dropped, and its group, quality and tiredness are a newcomer's.
 */
export function renewPage(web: RankedWeb, page: number, group?: number) {
  if (page < 0 || page >= web.size) return false;
  const chosen = Math.max(0, Math.min(web.groups - 1, group ?? web.group[page]!));
  for (let from = 0; from < web.size; from += 1) {
    const links = web.out[from]!;
    if (from === page) links.length = 0;
    else for (let at = links.length - 1; at >= 0; at -= 1) if (links[at]!.target === page) links.splice(at, 1);
  }
  const old = web.group[page]!;
  web.groupSize[old] = web.groupSize[old]! - 1;
  web.group[page] = chosen;
  web.groupSize[chosen] = web.groupSize[chosen]! + 1;
  web.rank[page] = 1 / web.size;
  web.quality[page] = web.profiles[chosen]!.quality;
  web.fatigue[page] = 0;
  computeRank(web);
  return true;
}

/**
 * Attention from outside the web (the goldfish) raises a page's log
 * quality by `amount`, up to `most` above its group mean; it then reverts.
 */
export function attend(web: RankedWeb, page: number, amount: number, most = ATTENDED_QUALITY) {
  if (page < 0 || page >= web.size || !(amount > 0)) return;
  // Measured from the page's group mean (0 with one group).
  const ceiling = web.profiles[web.group[page]!]!.quality + most;
  const quality = web.quality[page]!;
  if (quality < ceiling) web.quality[page] = Math.min(ceiling, quality + amount);
}
