// The pictures' data as the shader reads it: a bubble's layer must come back whole, above 255 too (there are more
// than 256 pictures; a layer written as one byte showed another version's picture, 2026-12-09).

import assert from "node:assert/strict";
import { test } from "node:test";

import { DATA_SIDE, dataKeyOf } from "../render/materials/media/layout.ts";
import { PICTURE_SETS, setsOf, TILE_COUNT } from "../render/materials/media/pictures.ts";
import { MediaFlow } from "./media.ts";

const LAYER = DATA_SIDE * DATA_SIDE * 4;

/** media.ts's GLSL mediaState: the picture's layer and the one it is leaving's. */
function read(data: Uint8Array, seed: number) {
  const at = dataKeyOf(seed) * 4;
  const high = data[LAYER * 2 + at + 2]!;
  return { shown: data[at]! + 256 * (high & 3), leaving: data[at + 1]! + 256 * ((high >> 2) & 3) };
}

test("a layer and its two more bits hold every picture", () => {
  assert.ok(TILE_COUNT <= 1024);
});

for (const version of [1, 2, 3, 4]) {
  test(`v${version}: every bubble's layer is read back in its own version`, () => {
    const pages = 600;
    const bubbles = new Float32Array(pages * 4);
    for (let page = 0; page < pages; page += 1) bubbles.set([page * 3, page * 2, 20, (page + 0.5) / 5000], page * 4);
    const flow = new MediaFlow();
    const sets = setsOf(version, 0);
    const first = Math.min(...sets.map((set) => set.first));
    const last = Math.max(...sets.map((set) => set.first + set.count - 1));
    const data = flow.step(1, {}, { count: pages, pageStart: 0, pageOf: new Int32Array(pages) }, bubbles, (page) => page, () => -1, { mediaVersion: version, mediaSets: 0, mediaSpan: 1 });
    const seen = new Set<number>();
    for (let page = 0; page < pages; page += 1) {
      const { shown, leaving } = read(data, bubbles[page * 4 + 3]!);
      assert.ok(shown >= first && shown <= last, `layer ${shown} outside ${first}–${last}`);
      assert.equal(leaving, shown);
      seen.add(shown);
    }
    assert.ok(seen.size > 10);
  });
}

test("the sets' layers run on from one another", () => {
  let next = 0;
  for (const set of PICTURE_SETS) {
    assert.equal(set.first, next);
    next += set.count;
  }
  assert.equal(next, TILE_COUNT);
});
