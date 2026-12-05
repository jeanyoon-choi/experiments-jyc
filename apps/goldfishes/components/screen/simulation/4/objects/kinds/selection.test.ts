import assert from "node:assert/strict";
import { test } from "node:test";
import { KIND, OBJECT_KINDS } from "./groups.ts";
import { OBJECT_DEFAULTS, objectSetOf, withObjectSet } from "./parameters.ts";
import { SELECTED_KINDS } from "./selection.ts";

test("선별 names only kinds there are, none of them off in 원, and keeps about half", () => {
  for (const kind of SELECTED_KINDS) assert.ok(KIND[kind] && !KIND[kind].off, kind);
  const on = (parameters: typeof OBJECT_DEFAULTS) => OBJECT_KINDS.filter((kind) => parameters[`${kind}On`] >= 0.5);
  const all = on(OBJECT_DEFAULTS);
  const selected = on(withObjectSet(OBJECT_DEFAULTS, "selected"));
  assert.ok(selected.every((kind) => all.includes(kind)));
  const share = selected.length / all.length;
  assert.ok(share > 0.4 && share < 0.6, `${selected.length} of ${all.length}`);
  // Every head stays.
  for (const kind of all) if (KIND[kind].source === "face") assert.ok(selected.includes(kind), kind);
});

test("the opening is 원; a set chosen is the set found; a kind switched by hand is neither", () => {
  assert.equal(objectSetOf(OBJECT_DEFAULTS), "all");
  const selected = withObjectSet(OBJECT_DEFAULTS, "selected");
  assert.equal(objectSetOf(selected), "selected");
  assert.equal(objectSetOf(withObjectSet(selected, "all")), "all");
  assert.equal(objectSetOf({ ...selected, heartOn: 0 }), null);
  // Nothing but the kinds' switches is written.
  assert.equal(selected.pages, OBJECT_DEFAULTS.pages);
  assert.equal(selected.portions, OBJECT_DEFAULTS.portions);
});
