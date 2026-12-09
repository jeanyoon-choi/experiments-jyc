// 콘텐츠 동기 (user, 2026-12-09): one mobile is run, and every glass of the
// field shows it — all at the same moment (동시), or each as late as it is far
// from the middle of the field (전파). What the one mobile has on its glass
// (its quads, its groups' motions, where its goldfish is, where it touched)
// is kept moment by moment, and each glass is given the moment it has reached.

import { FLOATS_PER_INSTANCE, GROUP_TEXELS, GROUPS_PER_PHONE } from "../gl/shaders";
import type { Compositor } from "../gl/renderer";

type Point = { x: number; y: number };
type State = { t: number; data: Float32Array; count: number; groups: Float32Array };
type Mark = { t: number; fish: Point | null; touches: Point[] };

const ROW = GROUP_TEXELS * 4;
const NONE: Point[] = [];

export class Mirror {
  /** Seconds each glass runs behind the one mobile. */
  readonly delays: Float32Array;
  /** The field's quads, for the compositor. */
  data = new Float32Array(0);
  count = 0;
  private states: State[] = [];
  private marks: Mark[] = [];
  private readonly at: Int32Array;
  private readonly markAt: Int32Array;
  private readonly fish: (Point | null)[];
  private readonly touched: Point[][];
  private seen = -1;

  /** `mobiles` glasses, showing the mobile whose groups are `leader`'s (gl/shaders.ts: one past the glasses). */
  constructor(
    private readonly compositor: Compositor,
    private readonly mobiles: number,
    private readonly leader: number,
  ) {
    this.delays = new Float32Array(mobiles);
    this.at = new Int32Array(mobiles).fill(-1);
    this.markAt = new Int32Array(mobiles).fill(-1);
    this.fish = Array.from({ length: mobiles }, () => null);
    this.touched = Array.from({ length: mobiles }, () => NONE);
  }

  /** Once a frame, after the one mobile has stepped and its quads are packed. */
  step(now: number, packed: { data: Float32Array; count: number }, changed: boolean, fish: Point | null, touches: Point[]) {
    const compositor = this.compositor;
    if (changed || !this.states.length || compositor.groupWrites !== this.seen) {
      const from = this.leader * GROUPS_PER_PHONE * ROW;
      this.states.push({ t: now, data: packed.data.slice(0, packed.count * FLOATS_PER_INSTANCE), count: packed.count, groups: compositor.groups.slice(from, from + GROUPS_PER_PHONE * ROW) });
    }
    this.marks.push({ t: now, fish, touches });
    let moved = false;
    let oldest = Infinity;
    let oldestMark = Infinity;
    for (let mobile = 0; mobile < this.mobiles; mobile += 1) {
      const delay = this.delays[mobile]!;
      const then = now - delay;
      let at = Math.max(0, this.at[mobile]!);
      while (at + 1 < this.states.length && this.states[at + 1]!.t <= then) at += 1;
      if (at !== this.at[mobile]) {
        this.at[mobile] = at;
        compositor.mirrorGroups(mobile, this.states[at]!.groups, this.leader, delay);
        moved = true;
      }
      if (at < oldest) oldest = at;
      let mark = this.markAt[mobile]!;
      let taken: Point[] = NONE;
      while (mark + 1 < this.marks.length && this.marks[mark + 1]!.t <= then) {
        mark += 1;
        const fell = this.marks[mark]!.touches;
        if (fell.length) taken = taken === NONE ? fell : [...taken, ...fell];
      }
      this.markAt[mobile] = mark;
      this.touched[mobile] = taken;
      this.fish[mobile] = mark >= 0 ? this.marks[mark]!.fish : null;
      if (mark < oldestMark) oldestMark = mark;
    }
    this.seen = compositor.groupWrites;
    if (moved) this.pack();
    // Moments every glass is past are let go.
    if (oldest > 64) {
      this.states.splice(0, oldest);
      for (let mobile = 0; mobile < this.mobiles; mobile += 1) this.at[mobile] = this.at[mobile]! - oldest;
    }
    if (oldestMark > 256) {
      this.marks.splice(0, oldestMark);
      for (let mobile = 0; mobile < this.mobiles; mobile += 1) this.markAt[mobile] = this.markAt[mobile]! - oldestMark;
    }
  }

  /** Where the goldfish is on this glass now (pt), as the one mobile's was. */
  fishOf(mobile: number) {
    return this.fish[mobile] ?? null;
  }

  /** Where this glass was touched since the last frame (pt). */
  touchesOf(mobile: number) {
    return this.touched[mobile] ?? NONE;
  }

  private pack() {
    let count = 0;
    for (let mobile = 0; mobile < this.mobiles; mobile += 1) count += this.states[this.at[mobile]!]!.count;
    const needed = count * FLOATS_PER_INSTANCE;
    if (this.data.length < needed) this.data = new Float32Array(Math.max(needed, this.data.length * 2));
    const out = this.data;
    let at = 0;
    for (let mobile = 0; mobile < this.mobiles; mobile += 1) {
      const state = this.states[this.at[mobile]!]!;
      out.set(state.data, at);
      const shift = (mobile - this.leader) * GROUPS_PER_PHONE;
      for (let quad = 0; quad < state.count; quad += 1, at += FLOATS_PER_INSTANCE) {
        // phone/scene.ts `pack`: 10 its group, 20 its clip's group, 21 its mobile.
        out[at + 10] = out[at + 10]! + shift;
        if (out[at + 20]! >= 0) out[at + 20] = out[at + 20]! + shift;
        out[at + 21] = mobile;
      }
    }
    this.count = count;
  }
}
