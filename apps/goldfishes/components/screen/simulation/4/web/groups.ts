// The web's groups (echo chambers): each one's character, which pages may not link, and where a new page goes.

import { xorshift } from "./random.ts";
import type { GroupProfile, RankedWeb } from "./types.ts";

const NEUTRAL_PROFILE: GroupProfile = { share: 1, quality: 0, floor: 1, adaptation: 1, discovery: 1 };

/**
 * Group profiles spread around the given parameters. Each trait takes evenly
 * spaced values in [−1, 1] dealt to the groups in a seeded order, so groups
 * always differ and differ in different ways; `diversity` 0 makes them alike.
 * Its own random stream: the web's is untouched.
 */
export function groupProfiles(groups: number, diversity: number, seed: number): GroupProfile[] {
  if (groups <= 1) return [{ ...NEUTRAL_PROFILE }];
  let state = (seed ^ (groups * 0x9e3779b9)) >>> 0 || 1;
  const random = () => {
    const unsigned = xorshift(state);
    state = unsigned || 0x9e3779b9;
    return unsigned / 4_294_967_296;
  };
  const dealt = () => {
    const values = Array.from({ length: groups }, (_, index) => (index / (groups - 1)) * 2 - 1);
    for (let index = values.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [values[index], values[other]] = [values[other]!, values[index]!];
    }
    return values;
  };
  const amount = Math.max(0, Math.min(1, diversity));
  const share = dealt();
  const quality = dealt();
  const floor = dealt();
  // Dealt and not used, for the same reason as the draw in stepRankedWeb: the deals after it stay simulation/3's.
  dealt();
  const adaptation = dealt();
  const discovery = dealt();
  return Array.from({ length: groups }, (_, group) => ({
    // At full diversity: shares up to about 6:1, floors ×0.22–4.5 (a hub raft beside an even one).
    share: Math.exp(amount * 0.9 * share[group]!),
    quality: amount * 0.5 * quality[group]! + 0, // never −0
    floor: Math.exp(amount * 1.5 * floor[group]!),
    adaptation: Math.exp(amount * 0.6 * adaptation[group]!),
    discovery: Math.exp(amount * 0.7 * discovery[group]!),
  }));
}

/** True when automatic links may not join `a` and `b`. */
export function apart(web: RankedWeb, a: number, b: number) {
  return web.groups > 1 && web.group[a] !== web.group[b];
}

/** The group furthest below its share of the pages: new pages keep the groups in proportion. */
export function neediestGroup(web: RankedWeb) {
  if (web.groups <= 1) return 0;
  let total = 0;
  for (const profile of web.profiles) total += profile.share;
  let best = 0;
  let deficit = -Infinity;
  for (let group = 0; group < web.groups; group += 1) {
    const want = ((web.size + 1) * web.profiles[group]!.share) / total - web.groupSize[group]!;
    if (want > deficit) {
      deficit = want;
      best = group;
    }
  }
  return best;
}
