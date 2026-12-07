// One run of the system without a screen: the loop as loop/frame-loop.ts orders it — the web, the display, the
// raft, the emitter, the school, its watching — measured second by second. What is run and printed: ladder.ts.
//
// Left out: the objects' reach past their discs, sound, drawing. A morph is taken to set after its duration. A face
// (rules/bubbles.ts) is counted as one of 240 kinds by its number.

import { FISH_DEFAULTS, type FishParameters } from "../fish/model.ts";
import { LIFE_DEFAULTS } from "../fish/lifecycle.ts";
import { SchoolThread } from "../fish/school-thread.ts";
import { Raft } from "../raft/raft.ts";
import { BUBBLE_FLOATS, MAX_BUBBLES } from "../render/units.ts";
import { Bubbles } from "../rules/bubbles.ts";
import { SYSTEM_OPENING, type System } from "../rules/versions.ts";
import { stepDisplay } from "../simulation/display.ts";
import { Emitter } from "../simulation/emitter.ts";
import { DEFAULT_PARAMETERS } from "../web/model.ts";

const FIELD = { width: 1440, height: 810 };
const DELTA = 1 / 30;
/** The school as the route opens (state/opening.ts). */
const FISH: FishParameters = { ...FISH_DEFAULTS, scale: 0.65, speed: 3, follow: 0.6, novelty: 1, habituation: 1.75, span: 0.5, schooling: 2, patrol: 1 };
/** `FLOOR=0.21`: the appeal floor (순위 쏠림); the opening preset's without it. */
const FLOOR = Number(process.env.FLOOR ?? 0.2106029267357361);
const VISUAL = { area: 1, portions: 0.5, flow: 1 };
const MORPH_SECONDS = 8;
const TURN_WATCH = 1;
/** Watching's feedback (simulation/attention.ts): 품질에 주는 영향 20, 영향 상한 9.1, a school of at least 30. */
const INFLUENCE = 20 * 0.25;
const CEILING = 9.1;
/** `GAIN=2`: the watching's feedback that many times over. */
const GAIN = Number(process.env.GAIN ?? 1);
/** `EXTENT=1.5`: every object taken to reach this far past its disc (the browser hands the school each object's own reach). */
const EXTENT = process.env.EXTENT ? new Float32Array(1_000).fill(Number(process.env.EXTENT)) : null;
/** `STROKE_LENGTH=18`: bubbles a stroke lays (9 without it). */
const STROKE_HALF = Math.floor(Number(process.env.STROKE_LENGTH ?? 9) / 2);
/** `PAGES=800`: how many bubbles the web opens with (300 without it). */
const PAGES = Number(process.env.PAGES ?? 300);
/**
 * The system run: the opening's, with every bubble opening on its own face (`TRENDS=6` for the opening's), so that
 * the kinds on the screen are counted from all apart. For trials:
 * `BURST=40 RECOVERY=20 PER_FISH=0.5 TASTE=2 STROKE_QUALITY=3 OVERRIDE='{"strokeSize":4}' node study/ladder.ts`.
 */
const SYSTEM: System = {
  ...SYSTEM_OPENING,
  burstAt: Number(process.env.BURST ?? SYSTEM_OPENING.burstAt),
  recovery: Number(process.env.RECOVERY ?? SYSTEM_OPENING.recovery),
  perFish: Number(process.env.PER_FISH ?? SYSTEM_OPENING.perFish),
  taste: Number(process.env.TASTE ?? SYSTEM_OPENING.taste),
  strokeQuality: Number(process.env.STROKE_QUALITY ?? SYSTEM_OPENING.strokeQuality),
  trends: Number(process.env.TRENDS ?? 0),
  ...(JSON.parse(process.env.OVERRIDE ?? "{}") as Partial<System>),
};

export type Second = Record<
  | "bubbles" | "widest" | "topTenth" | "specks" | "big" | "huge" | "cover" | "tenReplaced" | "swell" | "portions"
  | "kinds" | "kindsSeen" | "kindChanges" | "topKind" | "leaderChanged" | "held" | "dead" | "spent" | "crushed" | "shut" | "strokeFish" | "strokeArea",
  number
>;

function kindOfFace(face: number) {
  const hashed = Math.sin(face * 91.345 + 17.17) * 43_758.5453;
  return Math.floor((hashed - Math.floor(hashed)) * 240);
}

/** `strokes`: seconds at which a line of bubbles of one new disposition and object is laid. */
export function run(seconds: number, strokes: readonly number[] = [], seed = 1) {
  const raft = new Raft({ pages: PAGES, groups: 1, damping: 0.85 });
  raft.seed = seed === 1 ? raft.seed : seed * 2_654_435_761;
  raft.resize(FIELD);
  raft.rebuild(PAGES);
  const web = { ...DEFAULT_PARAMETERS, floor: FLOOR, burstAt: SYSTEM.burstAt, recovery: SYSTEM.recovery };
  const world = raft.world;
  const emitter = new Emitter();
  const discs = new Float32Array(MAX_BUBBLES * BUBBLE_FLOATS);
  const school = new SchoolThread(FIELD.width, FIELD.height, false);
  const lifeContext = { parameters: LIFE_DEFAULTS, colourOf: () => {} };
  const fish: FishParameters = { ...FISH, taste: SYSTEM.taste };
  // The run's own generator (below), so a run with the same seed lays the same strokes.
  const bubbles = new Bubbles(() => next());
  const contact = new Float64Array(1_000);
  const watched = new Float32Array(1_000);
  const turnedAt = new Float64Array(1_000).fill(-100);
  const before = new Float64Array(1_000);
  const records: Second[] = [];
  let kindBefore: Int32Array | null = null;
  let leader = -1;
  let top: number[] = [];
  let strokeAt = 0;
  let known = world.state.size;
  let strokeKind = -1;
  let random = seed * 48_271;
  const next = () => {
    random = (Math.imul(random ^ (random >>> 15), 2_246_822_519) + 0x9e3779b9) >>> 0;
    return random / 4_294_967_296;
  };

  const frames = Math.round(seconds / DELTA);
  for (let frame = 0; frame < frames; frame += 1) {
    const time = frame * DELTA;
    raft.time = time;
    while (strokeAt < strokes.length && time >= strokes[strokeAt]!) {
      strokeAt += 1;
      const angle = next() * Math.PI * 2;
      const reach = Math.min(FIELD.width, FIELD.height) * 0.25 * Math.sqrt(next());
      const turn = next() * Math.PI * 2;
      bubbles.keep(world.state, world.state.size, SYSTEM.trends);
      const number = bubbles.begin(null);
      strokeKind = kindOfFace(bubbles.strokeFace(number));
      let last: number | null = null;
      for (let at = -STROKE_HALF; at <= STROKE_HALF; at += 1) {
        const page = raft.lay(FIELD.width / 2 + Math.cos(angle) * reach + Math.cos(turn) * 30 * at, FIELD.height / 2 + Math.sin(angle) * reach + Math.sin(turn) * 30 * at, last, SYSTEM.strokeSize, SYSTEM.strokeQuality);
        if (page === null) continue;
        bubbles.lay(page, number);
        last = page;
      }
    }
    world.step(DELTA, web);
    bubbles.keep(world.state, world.state.size, SYSTEM.trends);
    stepDisplay(world, DELTA);
    raft.arrange(world.shown, DELTA, DELTA, false, VISUAL.area);
    const pageStart = emitter.emit(world, raft, discs, VISUAL, time, DELTA);
    const pageCount = emitter.count - pageStart;
    if (pageCount > world.state.size) throw new Error("pages out of step");
    if (world.state.size > known) school.notePages(known, world.state.size);
    known = world.state.size;
    school.setLife(LIFE_DEFAULTS);
    school.setCount(380);
    school.step(DELTA, world.state, world.shown, discs, emitter.count, pageStart, pageCount, fish, bubbles.dispositions, lifeContext, EXTENT);
    school.drainContact(pageCount, contact);
    // `perFish`: at 1 every fish counts as one of 30, whatever the school's size.
    const strength = (INFLUENCE * GAIN) / (Math.max(30, school.fish.length) ** (1 - SYSTEM.perFish) * 30 ** SYSTEM.perFish);
    for (let page = 0; page < pageCount; page += 1) {
      // A watched page turns once its last morph has set (simulation/attention.ts turn), and takes its sender's pair.
      watched[page] = watched[page]! + contact[page]!;
      if (watched[page]! >= TURN_WATCH && time - turnedAt[page]! >= MORPH_SECONDS) {
        watched[page] = 0;
        turnedAt[page] = time;
        bubbles.adopt(page, raft.sender(page));
      }
      if (contact[page]! > 0) world.attend(page, contact[page]! * strength, CEILING);
    }

    if (frame % Math.round(1 / DELTA) !== 0) continue;
    const size = world.state.size;
    const order = Array.from({ length: size }, (_, page) => page).sort((a, b) => raft.radii[b]! - raft.radii[a]!);
    let area = 0;
    let tenth = 0;
    let specks = 0;
    let big = 0;
    let huge = 0;
    let swell = 0;
    let kindChanges = 0;
    const kindNow = new Int32Array(1_000).fill(-1);
    const areaOfKind = new Map<number, number>();
    for (let index = 0; index < size; index += 1) {
      const page = order[index]!;
      const r = raft.radii[page]!;
      area += r * r;
      if (index < Math.round(size / 10)) tenth += r * r;
      if (r <= 5.01) specks += 1;
      if (r >= 40) big += 1;
      if (r >= 80) huge += 1;
      if (before[page]! > 0) swell += Math.abs(r - before[page]!) / Math.max(1, r) / size;
      before[page] = r;
      const kind = kindOfFace(bubbles.faceOf(page));
      kindNow[page] = kind;
      areaOfKind.set(kind, (areaOfKind.get(kind) ?? 0) + r * r);
      if (kindBefore && kindBefore[page]! >= 0 && kindBefore[page] !== kind) kindChanges += 1;
    }
    kindBefore = kindNow;
    let kindsSeen = 0;
    let topKind = 0;
    let leading = -1;
    for (const [kind, share] of areaOfKind) {
      if (share > area * 0.01) kindsSeen += 1;
      if (share > topKind) {
        topKind = share;
        leading = kind;
      }
    }
    const leaderChanged = leader >= 0 && leading !== leader ? 1 : 0;
    leader = leading;
    const ten = order.slice(0, 10);
    const replaced = top.length ? ten.filter((page) => !top.includes(page)).length : 0;
    top = ten;
    let alive = 0;
    let held = 0;
    let onStroke = 0;
    for (const one of school.fish) {
      if (one.life.dying) continue;
      alive += 1;
      if (one.target < 0) continue;
      held += 1;
      if (strokeKind >= 0 && one.target < size && kindNow[one.target] === strokeKind) onStroke += 1;
    }
    records.push({
      bubbles: size,
      widest: raft.radii[order[0]!]! / Math.max(1, raft.radii[order[Math.floor(size / 2)]!]!),
      topTenth: tenth / Math.max(1, area),
      specks,
      big,
      huge,
      cover: (Math.PI * area) / (FIELD.width * FIELD.height),
      tenReplaced: replaced,
      swell,
      portions: pageStart,
      kinds: areaOfKind.size,
      kindsSeen,
      kindChanges,
      topKind: topKind / Math.max(1, area),
      leaderChanged,
      held,
      dead: school.deaths.spent + school.deaths.crushed + school.deaths.shut,
      spent: school.deaths.spent,
      crushed: school.deaths.crushed,
      shut: school.deaths.shut,
      strokeFish: onStroke / Math.max(1, alive),
      strokeArea: strokeKind >= 0 ? (areaOfKind.get(strokeKind) ?? 0) / Math.max(1, area) : 0,
    });
  }
  return records;
}
