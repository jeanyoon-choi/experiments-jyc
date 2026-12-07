// The sweep along x that finds the bubbles near one another: the bodies in order of their left edges.

/**
 * Bodies kept sorted along x between steps (nearly sorted, so an insertion sort is cheap). Module state, shared by
 * every raft: it starts over only when the body count changes, so a raft rebuilt at the same count begins from the
 * last one's order (the sort is stable: ties keep it). Not re-entrant, like the scratch below.
 */
let order: Int32Array = new Int32Array(0);

/** Sorts `order` by each disc's left edge (insertion sort: the order barely changes between calls) and returns it. */
export function sortByLeft(count: number, radii: ArrayLike<number>, xs: Float64Array, lefts: Float64Array) {
  if (order.length !== count) order = Int32Array.from({ length: count }, (_, index) => index);
  const sorted = order;
  for (let index = 0; index < count; index += 1) lefts[index] = xs[index]! - radii[index]!;
  for (let at = 1; at < count; at += 1) {
    const index = sorted[at]!;
    const key = lefts[index]!;
    let to = at - 1;
    while (to >= 0 && lefts[sorted[to]!]! > key) {
      sorted[to + 1] = sorted[to]!;
      to -= 1;
    }
    sorted[to + 1] = index;
  }
  return sorted;
}
