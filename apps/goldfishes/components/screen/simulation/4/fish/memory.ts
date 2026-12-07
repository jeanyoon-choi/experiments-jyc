// A fish's memory: its own disposition, and what it is tired of — the dispositions it has watched, summed and
// fading — and what those make of a page (attention.ts asks; choice.ts chooses by it).

import { drawn, match, SIZE } from "../rules/disposition.ts";
import type { FishParameters } from "./model.ts";

/** What a fish is tired of fades over this many seconds, and never grows past this length. */
const TIRED_DECAY = 12;
const TIRED_CAP = 4;

export class Memory {
  /** Per fish: the dispositions it has watched, summed and fading (what it is tired of), and as of when. */
  private readonly tired = new Map<number, { vector: Float32Array; time: number }>();
  /** Scratch: the disposition of the fish choosing, and what it is tired of now. */
  readonly taste = new Float32Array(SIZE);
  private readonly weary = new Float32Array(SIZE);
  private lastCleanup = 0;

  /** Every fish forgets what it is tired of. */
  clear() {
    this.tired.clear();
  }

  /** Old memories go (looked at every two seconds: a fish not seen for a minute). */
  cleanup(time: number) {
    if (time - this.lastCleanup > 2) {
      this.lastCleanup = time;
      for (const [key, entry] of this.tired) if (time - entry.time > 60) this.tired.delete(key);
    }
  }

  /** Fills `taste` and `weary` for the fish `id` (its own disposition; what it is tired of, as of `time`). */
  disposed(id: number, time: number) {
    drawn(id + 0.5, this.taste, 0);
    const entry = this.tired.get(id);
    const fade = entry ? Math.exp(-(time - entry.time) / TIRED_DECAY) : 0;
    for (let index = 0; index < SIZE; index += 1) this.weary[index] = entry ? entry.vector[index]! * fade : 0;
  }

  /** How tired the fish is of `page`'s disposition, as a divisor of its pull (1: not at all). `disposed` first. */
  boredom(page: number, dispositions: Float32Array, parameters: FishParameters) {
    return 1 + Math.max(0, match(this.weary, 0, dispositions, page * SIZE)) * parameters.habituation * 3;
  }

  /**
   * What the fish's disposition makes of `page`, as a factor on a link's pull: liking (e^(taste × match)) over how
   * tired it is of that disposition. `disposed` first.
   */
  leaning(page: number, dispositions: Float32Array, parameters: FishParameters) {
    return Math.exp(parameters.taste * match(this.taste, 0, dispositions, page * SIZE)) / this.boredom(page, dispositions, parameters);
  }

  /**
   * The fish `id` watched `page` for `seconds`: what it is tired of fades, then takes on the page's disposition, up
   * to the cap. Returns what it is tired of now.
   */
  tire(id: number, page: number, seconds: number, time: number, dispositions: Float32Array, parameters: FishParameters) {
    let entry = this.tired.get(id);
    if (!entry) {
      entry = { vector: new Float32Array(SIZE), time };
      this.tired.set(id, entry);
    }
    const vector = entry.vector;
    const fade = Math.exp(-(time - entry.time) / TIRED_DECAY);
    let length = 0;
    for (let index = 0; index < SIZE; index += 1) {
      vector[index] = vector[index]! * fade + dispositions[page * SIZE + index]! * seconds * 0.5 * parameters.habituation;
      length += vector[index]! * vector[index]!;
    }
    length = Math.sqrt(length);
    if (length > TIRED_CAP) for (let index = 0; index < SIZE; index += 1) vector[index] = (vector[index]! * TIRED_CAP) / length;
    entry.time = time;
    return vector;
  }
}
