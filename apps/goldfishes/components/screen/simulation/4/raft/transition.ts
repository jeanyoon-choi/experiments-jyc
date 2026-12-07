// A view change: the drawn centres ease from where they were to the new view's targets, and otherwise follow the
// layout slowly.

const TRANSITION_SECONDS = 0.9;
/** Displayed pools follow the layout slowly, so packing jitter never reaches the surface. */
const FOLLOW_RATE = 4;

export type Transition = { from: Float64Array; linksFrom: number; startedAt: number };

export function easeInOut(value: number) {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
}

/** How far through `transition` the raft is at `time` (1 with none); under reduced motion it is over at once. */
export function transitionProgress(transition: Transition | null, time: number, still: boolean) {
  return transition ? Math.min(1, (time - transition.startedAt) / (still ? 0.01 : TRANSITION_SECONDS)) : 1;
}

/** Moves the first `count` values of `points` toward `targets`: along the transition while it runs, else following. */
export function followTargets(points: Float64Array, targets: Float64Array, count: number, transition: Transition | null, progress: number, eased: number, delta: number) {
  const follow = 1 - Math.exp(-FOLLOW_RATE * delta);
  for (let index = 0; index < count; index += 1) {
    points[index] = transition && progress < 1
      ? transition.from[index]! + (targets[index]! - transition.from[index]!) * eased
      : points[index]! + (targets[index]! - points[index]!) * follow;
  }
}

/** A page placed at (x, y) during a view change starts its way from there. */
export function startFrom(transition: Transition | null, page: number, x: number, y: number) {
  if (transition && transition.from.length < (page + 1) * 2) {
    const from = new Float64Array((page + 1) * 2);
    from.set(transition.from);
    from[page * 2] = x;
    from[page * 2 + 1] = y;
    transition.from = from;
  }
}
