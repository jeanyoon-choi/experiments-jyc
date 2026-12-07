// The main canvas's pointer. What a finger does is chosen by the mode as it comes down:
//   랩   — a tap moves on to the next shape;
//   군집 — a stroke: a finger drawn across the field lays a bubble every STROKE_SPACING px of its way, all of one new
//          disposition and object;
//   전파 — a trail of newcomers laid the same way, each linked from the one before it.
// One trail per finger. index.tsx spreads what this returns onto the canvas and knows nothing more of it.

import { useMemo, useRef, type PointerEvent, type RefObject } from "react";
import type { FrameLoop } from "../loop/frame-loop";
import type { Mode } from "../state/schema";

/** A trail leaves something every this many CSS px of its way. */
const STROKE_SPACING = 30;

type Point = { x: number; y: number };
/** A finger's trail: where it last left something, and how it leaves the next. */
type Trail = Point & { lay(x: number, y: number): void };

type Options = {
  loopRef: RefObject<FrameLoop | null>;
  mode: Mode;
  onLabTap(): void;
};

function pointIn(event: { clientX: number; clientY: number }, canvas: HTMLCanvasElement): Point {
  const bounds = canvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

/** Lays the trail on to `to`, evenly every STROKE_SPACING px however far the pointer jumped. */
function extend(trail: Trail, to: Point) {
  const gap = Math.hypot(to.x - trail.x, to.y - trail.y);
  if (gap < STROKE_SPACING) return;
  const { x: fromX, y: fromY } = trail;
  for (let step = 1; step <= Math.floor(gap / STROKE_SPACING); step += 1) {
    trail.x = fromX + ((to.x - fromX) * step * STROKE_SPACING) / gap;
    trail.y = fromY + ((to.y - fromY) * step * STROKE_SPACING) / gap;
    trail.lay(trail.x, trail.y);
  }
}

export function useFieldPointer({ loopRef, mode, onLabTap }: Options) {
  const trails = useRef(new Map<number, Trail>());
  // What the handlers read when they run; they themselves are made once.
  const now = useRef({ mode, onLabTap });
  now.current = { mode, onLabTap };

  return useMemo(() => {
    /** The trail a finger starts at `at`, or null when the loop is not there to take it. */
    const startTrail = (at: Point): Trail | null => {
      if (now.current.mode === "spread") {
        let last = loopRef.current?.arrive(at.x, at.y) ?? null;
        return { ...at, lay: (x, y) => (last = loopRef.current?.arrive(x, y, last) ?? last) };
      }
      const loop = loopRef.current;
      if (!loop) return null;
      const stroke = loop.stroke(at.x, at.y, null);
      return { ...at, lay: (x, y) => loopRef.current?.stroke(x, y, stroke) };
    };

    return {
      onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
        if (now.current.mode === "lab") return now.current.onLabTap();
        event.currentTarget.setPointerCapture(event.pointerId);
        const trail = startTrail(pointIn(event, event.currentTarget));
        if (trail) trails.current.set(event.pointerId, trail);
      },
      onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
        const trail = trails.current.get(event.pointerId);
        if (!trail) return;
        // Every sample the browser coalesced, so a fast stroke leaves an even trail.
        for (const sample of event.nativeEvent.getCoalescedEvents?.() ?? [event.nativeEvent]) extend(trail, pointIn(sample, event.currentTarget));
      },
      onPointerUp(event: PointerEvent<HTMLCanvasElement>) {
        trails.current.delete(event.pointerId);
      },
      onPointerCancel(event: PointerEvent<HTMLCanvasElement>) {
        trails.current.delete(event.pointerId);
      },
    };
  }, [loopRef]);
}
