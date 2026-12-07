// What a hand does to the raft: a page added, a page taken over when the web is full, a stroke's bubble laid.

import type { Raft } from "./raft.ts";

/** Weight the link to a page added by hand starts with; it then follows appeal like any other. */
const HAND_LINK_WEIGHT = 0.5;

/** Adds a page at (x, y), linked from `linkedFrom` when given; null at the page cap. */
export function createPage(raft: Raft, x: number, y: number, linkedFrom: number | null) {
  const world = raft.world;
  // A page made by hand joins the group it is linked from, or the group it is placed nearest.
  const group = linkedFrom !== null ? world.state.group[linkedFrom]! : raft.nearestGroup(x, y);
  const page = world.add(group);
  if (page === null) return null;
  if (linkedFrom !== null) world.relate(linkedFrom, page, HAND_LINK_WEIGHT);
  raft.placePage(page, x, y);
  return page;
}

/**
 * The web full: the smallest bubble on show (not `linkedFrom`) is let go of and becomes the new one at (x, y) —
 * the bubble that had lost the most attention, so the one least missed. Null when there is none.
 */
export function takeOver(raft: Raft, x: number, y: number, linkedFrom: number | null) {
  const world = raft.world;
  const shown = world.shown;
  let page = -1;
  for (let other = 0; other < world.state.size; other += 1) {
    if (other !== linkedFrom && (page < 0 || shown[other]! < shown[page]!)) page = other;
  }
  if (page < 0) return null;
  world.renew(page, linkedFrom !== null ? world.state.group[linkedFrom]! : raft.nearestGroup(x, y));
  if (linkedFrom !== null) world.relate(linkedFrom, page, HAND_LINK_WEIGHT);
  raft.placePage(page, x, y);
  return page;
}

/**
 * A stroke's bubble at (x, y), linked from `linkedFrom` (the stroke's last) when given. It comes in `shares` fair
 * shares large, taken evenly from the rest, with `quality` as its appeal. At the cap it takes the smallest bubble's
 * place, so a stroke always lands.
 */
export function lay(raft: Raft, x: number, y: number, linkedFrom: number | null, shares: number, quality: number) {
  const page = createPage(raft, x, y, linkedFrom) ?? takeOver(raft, x, y, linkedFrom);
  if (page === null) return null;
  // Its appeal as it comes in wears off like any other unless the goldfish keep it up.
  raft.world.setQuality(page, quality);
  const size = raft.world.state.size;
  raft.world.seed(page, Math.min(0.2, Math.max(0, shares) / Math.max(1, size)));
  return page;
}
