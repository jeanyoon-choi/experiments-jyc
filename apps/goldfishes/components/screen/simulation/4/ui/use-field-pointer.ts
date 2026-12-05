// The main canvas's pointer and keys. One gesture at a time, chosen by the mode as the finger comes down:
//   랩      — a tap moves on to the next shape;
//   a trail — a finger drawn across the field leaves something every STROKE_SPACING px of its way, one trail per
//             finger: 전파's newcomers (finger skating), or, while new bubbles come only from the audience
//             (simulation/2), the bubbles of one stroke;
//   editing — bubble/9's own: a tap on a page focuses it, a drag from a page links it to another or makes a page it
//             links to, a tap on a link lets it fade, a tap on empty space makes a page.
// index.tsx spreads what this returns onto the canvas and knows nothing more of it.

import { useMemo, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import type { FrameLoop } from "../loop/frame-loop";
import type { Raft } from "../raft/raft";
import type { Mode } from "../state/schema";
import { fadeCandidate } from "../web/model";

/** A press becomes a drag once it has moved this far (CSS px). */
const DRAG_THRESHOLD = 6;
/** A trail leaves something every this many CSS px of its way. */
const STROKE_SPACING = 30;

type Point = { x: number; y: number };
/** A finger's trail: where it last left something, and how it leaves the next. */
type Trail = Point & { lay(x: number, y: number): void };
/** An editing press: where it came down, the page under it, and whether it has become a drag. */
type Press = Point & { source: number | null; dragging: boolean };

type Options = {
  raft: Raft;
  loopRef: RefObject<FrameLoop | null>;
  mode: Mode;
  /** New bubbles come only from the audience (시스템 → 새 버블: 획에서만): a finger drawn across the field is a stroke. */
  strokes: boolean;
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

export function useFieldPointer({ raft, loopRef, mode, strokes, onLabTap }: Options) {
  const trails = useRef(new Map<number, Trail>());
  const press = useRef<Press | null>(null);
  // What the handlers read when they run; they themselves are made once.
  const now = useRef({ mode, strokes, onLabTap });
  now.current = { mode, strokes, onLabTap };

  return useMemo(() => {
    /** The trail a finger starts at `at`, or null when the loop is not there to take it. */
    const startTrail = (at: Point): Trail | null => {
      if (now.current.mode === "spread") {
        // 전파: each newcomer is linked from the one before it.
        let last = loopRef.current?.arrive(at.x, at.y) ?? null;
        return { ...at, lay: (x, y) => (last = loopRef.current?.arrive(x, y, last) ?? last) };
      }
      const loop = loopRef.current;
      if (!loop) return null;
      // A stroke: one new disposition and object for every bubble it lays.
      const stroke = loop.stroke(at.x, at.y, null);
      return { ...at, lay: (x, y) => loopRef.current?.stroke(x, y, stroke) };
    };

    /** An editing press let go at `at`. */
    const release = (pressed: Press, at: Point) => {
      const { source } = pressed;
      if (source !== null && pressed.dragging) {
        // Dragged from a page: onto empty space makes a page it links to; onto another page, a link.
        const target = raft.pageAt(at.x, at.y);
        if (target === null) raft.createPage(at.x, at.y, source);
        else if (target !== source) raft.toggleLink(source, target);
      } else if (source !== null) raft.toggleFocus(source);
      else if (!pressed.dragging) {
        // A tap on a link lets it fade; anywhere else empty, a new page.
        const link = raft.linkAt(at.x, at.y);
        if (link) fadeCandidate(raft.web, link.from, link.to);
        else raft.createPage(at.x, at.y, null);
      }
    };

    return {
      onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
        if (now.current.mode === "lab") return now.current.onLabTap();
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = pointIn(event, event.currentTarget);
        if (now.current.mode === "spread" || now.current.strokes) {
          const trail = startTrail(at);
          if (trail) trails.current.set(event.pointerId, trail);
        } else press.current = { ...at, source: raft.pageAt(at.x, at.y), dragging: false };
      },
      onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
        const trail = trails.current.get(event.pointerId);
        if (trail) {
          // Every sample the browser coalesced, so a fast stroke leaves an even trail.
          for (const sample of event.nativeEvent.getCoalescedEvents?.() ?? [event.nativeEvent]) extend(trail, pointIn(sample, event.currentTarget));
          return;
        }
        const pressed = press.current;
        if (!pressed || (event.buttons & 1) === 0 || pressed.dragging) return;
        const at = pointIn(event, event.currentTarget);
        if (Math.hypot(at.x - pressed.x, at.y - pressed.y) >= DRAG_THRESHOLD) pressed.dragging = true;
      },
      onPointerUp(event: PointerEvent<HTMLCanvasElement>) {
        if (trails.current.delete(event.pointerId)) return;
        const pressed = press.current;
        press.current = null;
        if (pressed) release(pressed, pointIn(event, event.currentTarget));
      },
      onPointerCancel(event: PointerEvent<HTMLCanvasElement>) {
        trails.current.delete(event.pointerId);
        press.current = null;
      },
      onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
        if (event.key === "Escape") raft.clearFocus();
        if (event.key === "n" || event.key === "N") raft.createPageFromLeader();
      },
    };
  }, [raft, loopRef]);
}
