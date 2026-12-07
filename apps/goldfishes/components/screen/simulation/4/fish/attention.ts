// A fish's attention: which page it attends, and what watching does to it and
// to the page. Every fish is a surfer of the web (PageRank's random surfer)
// with a disposition of its own: when its attention lapses it either follows
// one of its page's links, with probability `follow` and in proportion to the
// link's weight and what its disposition makes of where the link leads, or
// looks about and picks by salience — displayed rank, novelty of new pages,
// its liking, how tired it is of the page's disposition and the crowd already
// there. Pages buried inside the raft are not reachable and are not chosen.
//
// The unit is kept apart from the swimming (school.ts) so the rule can change.
//   Reads: the web's links (SchoolWeb or FlatLinks) and displayed ranks
//          (`shown`); each page's disposition; the raft's faces (Faces: which pages are buried, where a
//          page's free face is); the fish's position, seed and current page;
//          the fish settings; the school's clock and its one random stream.
//   Writes: on the fish — target, angle, turn, stuck, reconsiderAt; of its own
//          — the crowd at each page, what each fish is tired of,
//          when each page arrived, and `contact`, the fish-seconds each page
//          was watched, which the route drains into that page's quality.
// Draws from the random stream are in a pinned order (school-hash.test.ts).//
// What a fish remembers is memory.ts; how it chooses a page, choice.ts.

import { match, SIZE } from "../rules/disposition.ts";
import { createChoosing, follow, lookAbout } from "./choice.ts";
import { drain, unit, type RandomStream } from "./math.ts";
import { Memory } from "./memory.ts";
import { MAX_PAGES, type Fish, type FishParameters, type FlatLinks, type SchoolWeb } from "./model.ts";

/** What attention asks of the raft (obstacles.ts): the pages' discs, and which of them can be reached. */
export type Faces = {
  readonly pageCount: number;
  /** x y radius seed per disc; a page's is at discOf(page). */
  readonly discs: Float32Array;
  discOf(page: number): number;
  buried(page: number, hold: number, clearance: number): boolean;
  /** Whether `page` has already been found buried in this step (nothing is worked out). */
  knownBuried(page: number): boolean;
  /** The free angle around `page` nearest to `preferred`, or null. */
  exposedAngle(page: number, preferred: number, hold: number, clearance: number): number | null;
};

/** One step's inputs to attention; the school keeps one and refills it. */
export type AttentionInput = {
  /** The school's clock, s. */
  time: number;
  web: SchoolWeb | FlatLinks;
  /** Displayed rank per page. */
  shown: ArrayLike<number>;
  parameters: FishParameters;
  faces: Faces;
  /** How far from a page's edge a fish holds, and the clearance its side needs, px. */
  hold: number;
  clearance: number;
  random: RandomStream;
  /** Each page's disposition (rules/disposition.ts, SIZE numbers apiece). */
  dispositions: Float32Array;
};

export class Attention {
  /** Per page: when it appeared and how many fish attend it; and the choice's scratch (choice.ts). */
  private readonly choosing = createChoosing();
  private readonly contact = new Float64Array(MAX_PAGES);
  /** What each fish is tired of (memory.ts). */
  private readonly memory = new Memory();

  constructor() {
    this.choosing.born.fill(-1_000);
  }

  /** Marks pages from `from` up to `to` as just arrived. */
  notePages(from: number, to: number, time: number) {
    for (let page = Math.max(0, from); page < Math.min(to, this.choosing.born.length); page += 1) this.choosing.born[page] = time;
  }

  /** The web started over: every page is new to the fish. */
  forgetPages() {
    this.choosing.born.fill(-1_000);
    this.memory.clear();
  }

  /** Fish-seconds of contact per page since the last drain; the array is reused. */
  drainContact(pageCount: number, out: Float64Array) {
    drain(this.contact, pageCount, out);
  }

  /** A step begins: old memories go, pages that are gone and the dying are attended by nobody, the crowds are counted. */
  begin(time: number, school: readonly Fish[], pageCount: number) {
    this.memory.cleanup(time);
    this.choosing.crowd.fill(0, 0, pageCount);
    for (const fish of school) {
      if (fish.target >= pageCount || fish.life.dying) fish.target = -1;
      if (fish.target >= 0) this.choosing.crowd[fish.target] = this.choosing.crowd[fish.target]! + 1;
    }
  }

  /** True when the fish should reconsider: it attends nothing, its span is up, or it has stalled. */
  lapsed(fish: Fish, time: number) {
    return fish.target < 0 || time >= fish.reconsiderAt || fish.stuck > 2.5;
  }
  /** Attention lapses: follow a link of the current page, or choose by salience. */
  reconsider(fish: Fish, input: AttentionInput) {
    const { random, parameters } = input;
    const pageCount = input.faces.pageCount;
    const id = Math.floor(fish.seed);
    const previous = fish.target;
    if (previous >= 0 && previous < pageCount) this.choosing.crowd[previous] = Math.max(0, this.choosing.crowd[previous]! - 1);
    let chosen = -1;
    this.choosing.found = 0;
    this.memory.disposed(id, input.time);

    if (previous >= 0 && previous < pageCount && random.next() < parameters.follow) chosen = follow(fish, previous, input, this.memory, this.choosing);
    if (chosen < 0) chosen = lookAbout(fish, id, previous, input, this.memory, this.choosing);

    fish.target = chosen;
    fish.angle = this.choosing.found;
    fish.stuck = 0;
    if (chosen >= 0) this.choosing.crowd[chosen] = this.choosing.crowd[chosen]! + 1;
    if (chosen !== previous && random.next() < 0.5) fish.turn = -fish.turn;
    fish.reconsiderAt = input.time + parameters.span * (0.65 + 0.7 * unit(id, 9 + random.next()));
  }

  /**
   * The fish's mouth is at its page's edge for `seconds`: the page gains that contact, the fish tires of the page's
   * disposition (wherever it meets it, not of the one page) and, bored before its span is up, looks elsewhere.
   */
  watch(fish: Fish, id: number, page: number, seconds: number, input: AttentionInput) {
    const { time, parameters, dispositions } = input;
    this.contact[page] = this.contact[page]! + seconds;
    const vector = this.memory.tire(id, page, seconds, time, dispositions, parameters);
    // Bored before its span is up: look elsewhere.
    if (parameters.habituation > 0 && match(vector, 0, dispositions, page * SIZE) > 2.4) fish.reconsiderAt = Math.min(fish.reconsiderAt, time);
  }

  /** A fish that dies lets go of its page. */
  release(fish: Fish) {
    if (fish.target >= 0 && fish.target < this.choosing.crowd.length) this.choosing.crowd[fish.target] = Math.max(0, this.choosing.crowd[fish.target]! - 1);
    fish.target = -1;
  }
}
