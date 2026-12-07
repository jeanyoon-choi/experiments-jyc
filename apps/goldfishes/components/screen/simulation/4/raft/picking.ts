// What is drawn under a point: hit-testing on the drawn centres and radii, pure.

const HIT_SLOP = 6;

/** The page drawn under (x, y), with a little slop; the nearest if several. `points` are x, y pairs. */
export function pageAt(points: ArrayLike<number>, radii: ArrayLike<number>, count: number, x: number, y: number) {
  let best: number | null = null;
  let bestDistance = Infinity;
  for (let page = 0; page < count; page += 1) {
    const distance = Math.hypot(points[page * 2]! - x, points[page * 2 + 1]! - y);
    if (distance <= radii[page]! + HIT_SLOP && distance < bestDistance) {
      best = page;
      bestDistance = distance;
    }
  }
  return best;
}
