// How often a frame is drawn and how many device pixels the canvas has: at most 60 Hz, and fewer pixels on a
// machine that cannot keep up.

import { MEASURE } from "./measure";
import { REPLAY } from "./replay";

/** Frames are paced to at most 60 Hz on whole vsyncs, so 120 Hz screens draw every other one. */
export const FRAME_INTERVAL = 1_000 / 60 - 3;
/** Device pixels a CSS px at most: 1.5 unless the address asks (`?ratio=2` finer, `?ratio=1` coarser). */
const ASKED_RATIO = typeof window === "undefined" ? NaN : Number(new URLSearchParams(window.location.search).get("ratio") ?? NaN);
const MAX_PIXEL_RATIO = ASKED_RATIO > 0 ? Math.min(2, ASKED_RATIO) : 1.5;
/** The canvas is never coarser than this many device pixels a CSS px (or the display's own, if that is less). */
const MIN_PIXEL_RATIO = 0.6;
/** A frame slower than this (ms, smoothed) for this long (s) is a machine that cannot keep up. */
const SLOW_FRAME = 28;
const SLOW_SECONDS = 4;
/** Nothing is judged for this long (ms) after the page opens, or after a step down: the objects are being baked then, and that is slow on any machine. */
const PACE_OPENING = 30_000;
const PACE_AFTER_STEP = 12_000;

export class Pacing {
  /** The canvas's share of the display's pixel ratio, and what `pace` keeps to decide it. */
  private sharpness = 1;
  private frameTime = 1_000 / 60;
  private slowFor = 0;
  private paceWait = PACE_OPENING;

  /**
   * A machine that cannot keep up draws fewer pixels (simulation/docs/1.md, Performance): the frame's cost is the
   * renderer's, by the pixel. Frames slower than SLOW_FRAME for SLOW_SECONDS take the canvas down a step, never
   * below MIN_PIXEL_RATIO device pixels a CSS px; it does not come back up until the page is opened again.
   * True when it has just stepped down: the canvas is to be sized again.
   */
  pace(interval: number, objectPass: { idle(): boolean }) {
    // A hidden tab, a hitch, the opening (the bake workers) and the seconds after a change say nothing.
    if (MEASURE || REPLAY || interval > 250 || document.hidden) return false;
    this.paceWait -= interval;
    if (this.paceWait > 0) return false;
    // Nor does a frame drawn while objects are being baked: the bake workers take the frame's cores (measured: its
    // own work 1.6–2.4 times as long), and a step down then bakes them all again, which is slow again.
    if (!objectPass.idle()) return false;
    this.frameTime += (interval - this.frameTime) * 0.05;
    this.slowFor = this.frameTime > SLOW_FRAME ? this.slowFor + interval : 0;
    if (this.slowFor < SLOW_SECONDS * 1_000 || this.sharpness <= 0.3) return false;
    this.sharpness *= 0.7;
    this.slowFor = 0;
    this.frameTime = 1_000 / 60;
    this.paceWait = PACE_AFTER_STEP;
    return true;
  }

  /** The canvas's device pixels a CSS px, now. */
  pixelRatio() {
    return Math.max(Math.min(MIN_PIXEL_RATIO, window.devicePixelRatio || 1), Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO) * this.sharpness);
  }
}
