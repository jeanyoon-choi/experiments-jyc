// The inflated kinds' parts: each kind's outlines, heights and profiles, and how far each kind fills its disc.
// Data only; inflate.ts builds the mesh from it.

import type { MeshKind } from "./shape-types.ts";

export type Part = {
  /** Inside the outline (outline coordinates, the part's centre at the origin); the outline must be star-shaped about it. */
  inside: (x: number, y: number) => boolean;
  /** How far out the outline may reach from the centre, for the search. */
  reach: number;
  x: number;
  y: number;
  /** Height at the top, and where it starts (another part's height under it). */
  height: number;
  base: number;
  /** 2: a sphere's fall to the edge; higher: flatter on top, a rounder edge. */
  profile: number;
  sectors: number;
  rings: number;
};

const superellipse = (a: number, b: number, power: number) => (x: number, y: number) => Math.abs(x / a) ** power + Math.abs(y / b) ** power <= 1;
const circle = (radius: number) => (x: number, y: number) => x * x + y * y <= radius * radius;
const capsule = (ax: number, ay: number, bx: number, by: number, radius: number) => (x: number, y: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t) <= radius;
};
const union =
  (...shapes: ((x: number, y: number) => boolean)[]) =>
  (x: number, y: number) =>
    shapes.some((shape) => shape(x, y));

function part(inside: Part["inside"], reach: number, options: Partial<Omit<Part, "inside" | "reach">> = {}): Part {
  return { inside, reach, x: 0, y: 0, height: 0.5, base: 0, profile: 2, sectors: 64, rings: 10, ...options };
}

/**
 * The objects as they stand, each to fill the unit disc. Proportions follow
 * the emoji-like icon everyone reads: ✨'s four-pointed star, ☁'s puffed
 * cloud, a graphics card from above with its two fans, 🤖's head.
 */
export function partsOf(kind: MeshKind): Part[] {
  switch (kind) {
    case "sparkle":
      // One four-pointed star with concave sides, its points the longest reach.
      return [part(superellipse(1, 1, 0.62), 1.05, { height: 0.62, sectors: 128, rings: 12 })];
    case "cloud": {
      // One cloud: three puffs over a flat, rounded bottom, inflated as one.
      const cloud = union(
        (x, y) => (x - 0.02) ** 2 + (y + 0.2) ** 2 <= 0.47 ** 2,
        (x, y) => (x + 0.52) ** 2 + (y - 0.08) ** 2 <= 0.33 ** 2,
        (x, y) => (x - 0.5) ** 2 + (y - 0.04) ** 2 <= 0.37 ** 2,
        capsule(-0.55, 0.2, 0.55, 0.2, 0.21),
      );
      return [part(cloud, 1.1, { height: 0.8, profile: 2.2, sectors: 96, rings: 12 })];
    }
    case "gpu":
      // Hard-surface, not inflated: gpu-card.ts.
      return [];
    case "chat": {
      // A chatbot's speech bubble, its tail to the lower left, three dots on it (typing).
      const bubble = union(superellipse(0.95, 0.66, 4), (x, y) => {
        // The tail: a triangle from the bubble's lower left corner.
        const u = (x + 0.75) / 0.45;
        return y > 0.3 && y < 0.9 && u > 0 && u < 1 - (y - 0.3) / 0.6;
      });
      return [
        part(bubble, 1.2, { height: 0.6, profile: 2.6, sectors: 128, rings: 12 }),
        ...[-0.38, 0, 0.38].map((x) => part(circle(0.13), 0.15, { x, y: -0.02, base: 0.58, height: 0.13, sectors: 24, rings: 5 })),
      ];
    }
    case "humanoid":
    case "robotDog":
    case "roadster":
    case "headset":
    case "ape":
    case "rocket":
    case "spinner":
      // Hard-surface: models.ts.
      return [];
    case "robot": {
      // 🤖's head: a rounded box with ears, an antenna and its ball, two eyes and a mouth on its face.
      const head = 0.68;
      return [
        part(superellipse(0.66, 0.54, 4), 0.9, { y: 0.16, height: head, profile: 3, sectors: 96, rings: 10 }),
        part(superellipse(0.1, 0.2, 2.5), 0.25, { x: -0.71, y: 0.16, height: 0.26, sectors: 24, rings: 5 }),
        part(superellipse(0.1, 0.2, 2.5), 0.25, { x: 0.71, y: 0.16, height: 0.26, sectors: 24, rings: 5 }),
        part(capsule(0, 0, 0, -0.26, 0.05), 0.3, { y: -0.36, height: 0.12, sectors: 32, rings: 4 }),
        part(circle(0.13), 0.15, { y: -0.72, height: 0.15, sectors: 24, rings: 5 }),
        part(circle(0.13), 0.15, { x: -0.25, y: 0.08, base: head * 0.97, height: 0.1, sectors: 24, rings: 5 }),
        part(circle(0.13), 0.15, { x: 0.25, y: 0.08, base: head * 0.97, height: 0.1, sectors: 24, rings: 5 }),
        part(capsule(-0.2, 0, 0.2, 0, 0.055), 0.28, { y: 0.4, base: head * 0.9, height: 0.05, sectors: 32, rings: 4 }),
      ];
    }
  }
}

/**
 * How far past the disc each object reaches, so it covers about as much of
 * the screen as the bubble would (a star or a card covers far less of its
 * disc: measured 33% sparkle, 57% cloud, 42% GPU, 66% robot), without the
 * star's points reaching far into its neighbours.
 */
export const FILL: Record<MeshKind, number> = {
  sparkle: 1.4,
  cloud: 1.3,
  gpu: 1.4,
  robot: 1.2,
  humanoid: 1.3,
  robotDog: 1.25,
  roadster: 1.2,
  headset: 1.15,
  ape: 1.1,
  rocket: 1.3,
  chat: 1.15,
  spinner: 1.05,
};
