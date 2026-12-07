import assert from "node:assert/strict";
import test from "node:test";
import { FIELD_EXTENT, FIELD_SIZE, fieldOf, MEMBRANE_SIZE } from "../fields/fields.ts";
import { KIND } from "../kinds/groups.ts";
import { LIQUID_DEFAULTS } from "./liquid.ts";
const DEFAULTS = LIQUID_DEFAULTS;
import { envelope, FIELD_KINDS, motion, nextInSequence, passage, retarget, spring } from "./morph.ts";
import { MORPH_STYLES } from "./liquid.ts";

test("the bubble's field is a sphere over its disc: distance to the circle, height √(1 − r²), its membrane the same", () => {
  const field = fieldOf("bubble");
  const texel = (2 * FIELD_EXTENT) / FIELD_SIZE;
  for (const [x, y] of [[0.0, 0.0], [0.5, 0.1], [-0.3, -0.7], [1.2, 0.4]] as const) {
    const column = Math.round((x / FIELD_EXTENT / 2 + 0.5) * FIELD_SIZE - 0.5);
    const row = Math.round((y / FIELD_EXTENT / 2 + 0.5) * FIELD_SIZE - 0.5);
    const at = (row * FIELD_SIZE + column) * 4;
    const px = ((column + 0.5) / FIELD_SIZE - 0.5) * 2 * FIELD_EXTENT;
    const py = ((row + 0.5) / FIELD_SIZE - 0.5) * 2 * FIELD_EXTENT;
    const r = Math.hypot(px, py);
    assert.ok(Math.abs(field.data[at + 1]! - (r - 1)) < 2 * texel, `distance at ${x},${y}: ${field.data[at + 1]}`);
    if (r < 0.95) assert.ok(Math.abs(field.data[at]! - Math.sqrt(1 - r * r)) < 0.02, `height at ${x},${y}`);
  }
  const middle = (MEMBRANE_SIZE / 2) * MEMBRANE_SIZE + MEMBRANE_SIZE / 2;
  assert.ok(Math.abs(field.membrane[middle]! - 1) < 0.05, `membrane ${field.membrane[middle]}`);
});

test("every kind bakes a finite field with an outline inside its reach", () => {
  // Faces bake from their decoded portraits in the worker (faces.test.ts checks their heads).
  // The catalogue's kinds bake through bake.ts (catalogue.test.ts).
  for (const kind of FIELD_KINDS.filter((kind) => kind === "bubble" || (KIND[kind].source !== "face" && !KIND[kind].make))) {
    const field = fieldOf(kind);
    assert.ok(field.thickness > 0.05 && field.peak > 0, kind);
    for (const value of field.data) assert.ok(Number.isFinite(value), kind);
    // The border of the field is outside every object.
    assert.ok(field.data[1]! > 0 && field.data[(FIELD_SIZE * FIELD_SIZE - 1) * 4 + 1]! > 0, kind);
  }
});

test("a morph melts, flows with a spring's overshoot, and sets as the new object", () => {
  assert.deepEqual(envelope(0, LIQUID_DEFAULTS), { shape: 0, melt: 0 });
  assert.deepEqual(envelope(1, LIQUID_DEFAULTS), { shape: 1, melt: 0 });
  const middle = envelope(0.45, LIQUID_DEFAULTS);
  assert.ok(middle.melt > 0.95, `melted in the middle: ${middle.melt}`);
  let highest = 0;
  for (let tau = 0; tau < 2; tau += 0.01) highest = Math.max(highest, spring(tau, 0.2));
  assert.ok(highest > 1.15 && highest < 1.25, `overshoot ${highest}`);
  assert.ok(Math.abs(spring(1.45, 0.2) - 1) < 0.02, "settled before it sets");
  // Nothing melts at 0: the outlines alone flow.
  assert.equal(envelope(0.45, { ...LIQUID_DEFAULTS, melt: 0 }).melt, 0);
});

test("a morph retargeted midway starts from what it shows most of; the lab's heart hub alternates", () => {
  const morph = { from: 1, to: 2, start: 0 };
  retarget(morph, 3, LIQUID_DEFAULTS.duration * 0.2, LIQUID_DEFAULTS);
  assert.deepEqual([morph.from, morph.to], [1, 3]);
  retarget(morph, 4, morph.start + LIQUID_DEFAULTS.duration * 0.9, LIQUID_DEFAULTS);
  assert.deepEqual([morph.from, morph.to], [3, 4]);
  const visited = { last: -1 };
  const kinds = ["heart", "dollar", "claude"] as const;
  assert.equal(nextInSequence("heart", "heart", kinds, visited), "dollar");
  assert.equal(nextInSequence("heart", "dollar", kinds, visited), "heart");
  assert.equal(nextInSequence("heart", "heart", kinds, visited), "claude");
});

test("a portion flows from its source page's shape through its own into the target's, liquid all the way", () => {
  const [source, own, target] = [3, 0, 7];
  const start = passage(0, source, own, target, DEFAULTS);
  assert.deepEqual([start.from, start.to, start.shape, start.melt], [source, own, 0, 0]);
  const leaving = passage(0.3, source, own, target, DEFAULTS);
  assert.ok(leaving.melt > 0.95 && leaving.to === own, `leaving flows into its own: ${JSON.stringify(leaving)}`);
  const arriving = passage(0.7, source, own, target, DEFAULTS);
  assert.ok(arriving.melt > 0.95 && arriving.from === own && arriving.to === target, `arriving flows into the target: ${JSON.stringify(arriving)}`);
  const end = passage(1, source, own, target, DEFAULTS);
  assert.deepEqual([end.to, end.shape, end.melt], [target, 1, 0]);
});

test("a retarget carries the melt on: no frame drops to solid", () => {
  const morph = { from: 1, to: 2, start: 0 };
  const at = DEFAULTS.duration * 0.875;
  const before = envelope(0.875, DEFAULTS).melt;
  retarget(morph, 3, at, DEFAULTS);
  const after = envelope((at - morph.start) / DEFAULTS.duration, DEFAULTS).melt;
  assert.ok(Math.abs(after - before) < 0.01, `melt carried on: ${before} → ${after}`);
});

test("morph styles: 금붕어's surface motion is exactly the melt; 시계's rings down after the shape stops", () => {
  for (const u of [0.1, 0.5, 0.8, 0.95]) {
    const melt = envelope(u, DEFAULTS).melt;
    assert.deepEqual(motion(u, melt, DEFAULTS), { sway: melt, sheen: melt });
  }
  const clock = { ...DEFAULTS, style: 1, duration: MORPH_STYLES[1].duration };
  const melt = envelope(0.8, clock).melt;
  assert.ok(motion(0.8, melt, clock).sway >= melt, "the sway never falls below the melt");
  assert.ok(motion(0.8, melt, clock).sheen !== melt, "the mirror leaves on its own curve");
  assert.equal(MORPH_STYLES[0].residue, 0);
});
