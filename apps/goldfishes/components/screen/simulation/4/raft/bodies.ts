// The pages' bodies in the layout: what one is, where a new raft's start, where each group's raft gathers, and a
// body placed or rescaled. What moves them each step is layout.ts.

import type { RankedWeb } from "../web/model.ts";
import { radiusFor } from "./display.ts";

export type Body = { x: number; y: number; vx: number; vy: number };
export type Frame = { width: number; height: number };
export type Pair = { readonly from: number; readonly to: number };

/** Where each group's raft gathers, as shares of the field, by group count. */
const GROUP_LAYOUTS: readonly (readonly (readonly [number, number])[])[] = [
  [[0.5, 0.5]],
  [[0.28, 0.5], [0.72, 0.5]],
  [[0.25, 0.34], [0.75, 0.34], [0.5, 0.72]],
  [[0.27, 0.3], [0.73, 0.3], [0.27, 0.72], [0.73, 0.72]],
];

export function idealLength(frame: Frame, count: number) {
  // A small share of the area, so repulsion is short-ranged and the bubbles pack into foam instead of spreading
  // apart.
  return Math.sqrt((frame.width * frame.height * 0.12) / Math.max(1, count));
}

export function bodyAt(frame: Frame, random: () => number): Body {
  const angle = random() * Math.PI * 2;
  const distance = Math.sqrt(random()) * Math.min(frame.width, frame.height) * 0.3;
  return { x: frame.width / 2 + Math.cos(angle) * distance, y: frame.height / 2 + Math.sin(angle) * distance, vx: 0, vy: 0 };
}

/**
 * Where each group's raft gathers, as shares of the field: one centre, two
 * side by side, three in a triangle, four in a square (transposed on a
 * portrait field). Writes x, y pairs into `out`.
 */
export function groupAnchors(groups: number, frame: Frame, out: Float64Array) {
  const points = GROUP_LAYOUTS[Math.max(1, Math.min(GROUP_LAYOUTS.length, groups)) - 1]!;
  const portrait = frame.height > frame.width;
  for (let group = 0; group < points.length; group += 1) {
    const [a, b] = points[group]!;
    out[group * 2] = (portrait ? b : a) * frame.width;
    out[group * 2 + 1] = (portrait ? a : b) * frame.height;
  }
}

export function rescaleBodies(bodies: Body[], previous: Frame, next: Frame) {
  if (previous.width <= 0 || previous.height <= 0) return;
  const scale = Math.min(next.width / previous.width, next.height / previous.height);
  for (const body of bodies) {
    body.x = next.width / 2 + (body.x - previous.width / 2) * scale;
    body.y = next.height / 2 + (body.y - previous.height / 2) * scale;
  }
}

/** Each page's anchor (x, y): its group's place. */
export function pageAnchors(web: RankedWeb, field: Frame, groupPoints: Float64Array, anchors: Float64Array) {
  groupAnchors(web.groups, field, groupPoints);
  for (let page = 0; page < web.size; page += 1) {
    const group = web.group[page]!;
    anchors[page * 2] = groupPoints[group * 2]!;
    anchors[page * 2 + 1] = groupPoints[group * 2 + 1]!;
  }
}

/** The group whose raft gathers nearest (x, y). */
export function nearestGroup(groups: number, field: Frame, anchors: Float64Array, x: number, y: number) {
  groupAnchors(groups, field, anchors);
  let best = 0;
  for (let group = 1; group < groups; group += 1) {
    if (Math.hypot(anchors[group * 2]! - x, anchors[group * 2 + 1]! - y) < Math.hypot(anchors[best * 2]! - x, anchors[best * 2 + 1]! - y)) best = group;
  }
  return best;
}

/** A body for every page of a new web, with its drawn centre and radius; the bodies. */
export function seedBodies(web: RankedWeb, field: Frame, random: () => number, groupPoints: Float64Array, points: Float64Array, radii: Float64Array) {
  const bodies: Body[] = [];
  groupAnchors(web.groups, field, groupPoints);
  for (let page = 0; page < web.size; page += 1) {
    const body = bodyAt(field, random);
    if (web.groups > 1) {
      // Each group starts gathered round its own place, a third the size of one raft.
      const group = web.group[page]!;
      body.x = groupPoints[group * 2]! + (body.x - field.width / 2) * 0.45;
      body.y = groupPoints[group * 2 + 1]! + (body.y - field.height / 2) * 0.45;
    }
    bodies[page] = body;
    points[page * 2] = body.x;
    points[page * 2 + 1] = body.y;
    radii[page] = radiusFor(web.rank[page]!, field);
  }
  return bodies;
}

/** Gives page `page` a body and a position at (x, y); it grows in from nothing. */
export function placeBody(bodies: Body[], points: Float64Array, radii: Float64Array, page: number, x: number, y: number) {
  bodies[page] = { x, y, vx: 0, vy: 0 };
  points[page * 2] = x;
  points[page * 2 + 1] = y;
  radii[page] = 0;
}
