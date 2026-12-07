// The frame loop: pacing, the canvas's size, the mode, and the order things happen in — the model's step, the
// displayed distribution relaxed toward one beat of it, the raft laid out, rank sent round the links as travelling
// portions, the goldfish swimming and watching, the drawing. What each of them is lives in its own module
// (simulation/, the rest of loop/, raft/, render/, objects/, fish/); the model is reached only as a `World`
// (model/world.ts). The order is a contract: it decides every number. Settings are read from `settings.current`
// each frame; nothing here is React.

import type { FishParameters } from "../fish/goldfish";
import { Bubbles } from "../rules/bubbles";
import type { ModelParameters, World } from "../model";
import { createObjectPass, type ObjectPass } from "../objects/object-pass"; // 오브제
import type { Raft } from "../raft/raft";
import { createFoamRenderer, MAX_BUBBLES, type FoamRenderer } from "../render/foam";
import type { Look } from "../render/shading";
import { Watching } from "../simulation/attention";
import { stepDisplay } from "../simulation/display";
import { Emitter } from "../simulation/emitter";
import { lookOf, type Visual } from "../state/schema";
import { Drawing } from "./draw";
import { Lab } from "./lab";
import { Measure, MEASURE } from "./measure";
import { installReplay, REPLAY } from "./replay";
import { LoopSchool } from "./school";
import { Spread } from "./spread";
import { Summary } from "./summary";
import { MediaFlow } from "./media";
import { FRAME_INTERVAL, Pacing } from "./pacing";
import { Strokes } from "./strokes";
import { Track } from "./track";
import { Turns } from "./turns";
import type { FrameLoop, LoopHooks, LoopSettings } from "./types";
import { MEDIA_MATERIAL } from "../render/materials/media";

export type { FrameLoop, LoopHooks, LoopSettings } from "./types";

/** Starts drawing the raft on `canvas` (and the fish on `fishCanvas`); null without WebGL2 float targets. */
export function startFrameLoop(
  raft: Raft,
  canvas: HTMLCanvasElement,
  fishCanvas: HTMLCanvasElement | null,
  settings: { readonly current: LoopSettings },
  hooks: LoopHooks,
): FrameLoop | null {
  const renderer = createFoamRenderer(canvas);
  if (!renderer) {
    console.warn("simulation/4 needs WebGL2 with float render targets.");
    return null;
  }
  return new RaftLoop(raft, renderer, canvas, fishCanvas, settings, hooks);
}

class RaftLoop implements FrameLoop {
  private readonly reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private animationFrame = 0;
  private previous = performance.now();
  /** Time that stands still under reduced motion: the portions and the fish run on it. */
  private motionTime = 0;
  /** The frame's bubbles: the portions under way, then the pages (written into `renderer.bubbles`). */
  private readonly emitter = new Emitter();
  /** What the goldfish's watching does: quality, the pages' turns, touches. */
  private readonly watching = new Watching();
  /** 전파. */
  private readonly spread = new Spread();
  /** 랩. */
  private readonly lab = new Lab();
  private readonly measure = new Measure();
  private readonly summary = new Summary();
  /** Each bubble's disposition and face (rules/bubbles.ts). */
  private readonly bubbles = new Bubbles();
  /** The pointer's strokes (loop/strokes.ts). */
  private readonly strokes: Strokes;
  /** Which bubbles have just turned (loop/turns.ts). */
  private readonly turns = new Turns();
  /** The panel's fish settings with the system's taste, copied again only when the panel's change. */
  private tastingFish: FishParameters | null = null;
  private tastingFrom: FishParameters | null = null;
  private readonly track = new Track();
  /** Which picture each bubble holds (2D 이미지). */
  private readonly mediaFlow = new MediaFlow();
  private readonly faceOfPage = (page: number) => this.bubbles.faceOf(page);
  private readonly senderOfPage = (page: number) => this.raft.sender(page);
  /** The canvas's pixel ratio, stepped down on a machine that cannot keep up (loop/pacing.ts). */
  private readonly pacing = new Pacing();
  private readonly school: LoopSchool;
  /** 오브제: drawn on the raft's canvas after the raft. */
  private readonly objectPass: ObjectPass;
  private readonly drawing: Drawing;
  /** The renderer's look, worked out again only when the visual panel's settings change (React replaces them). */
  private lookVisual: Visual | null = null;
  private look: Look | null = null;
  private readonly observer: ResizeObserver;

  constructor(
    private readonly raft: Raft,
    private readonly renderer: FoamRenderer,
    private readonly canvas: HTMLCanvasElement,
    fishCanvas: HTMLCanvasElement | null,
    private readonly settings: { readonly current: LoopSettings },
    private readonly hooks: LoopHooks,
  ) {
    this.objectPass = createObjectPass(renderer, MAX_BUBBLES); // 오브제
    this.drawing = new Drawing(renderer, this.objectPass, this.emitter, this.watching.turns);
    this.school = new LoopSchool(fishCanvas, settings, renderer.bubbles, raft);
    this.strokes = new Strokes(raft, this.bubbles, this.spread, this.objectPass, this.watching);
    this.sizeCanvas();
    this.observer = new ResizeObserver(() => this.sizeCanvas());
    this.observer.observe(canvas);
    if (REPLAY) {
      this.previous = 0;
      installReplay(this.tick, () => raft.time, renderer, this.objectPass);
      return;
    }
    this.animationFrame = requestAnimationFrame(this.tick);
  }

  dispose() {
    this.observer.disconnect();
    cancelAnimationFrame(this.animationFrame);
    this.objectPass.dispose(); // 오브제
    this.renderer.dispose();
    this.school.dispose();
  }

  arrive(x: number, y: number, from: number | null = null) {
    return this.spread.arrive(this.raft, this.settings.current.spread, x, y, from);
  }

  stroke(x: number, y: number, stroke: number | null) {
    return this.strokes.lay(this.settings.current, x, y, stroke);
  }

  /** `fish` with `taste` as its taste: the system's, over whatever the panel's settings hold. */
  private fishWith(fish: FishParameters, taste: number) {
    if (this.tastingFrom !== fish || !this.tastingFish) {
      this.tastingFrom = fish;
      this.tastingFish = { ...fish };
    }
    this.tastingFish.taste = taste;
    return this.tastingFish;
  }

  private sizeCanvas() {
    const bounds = this.canvas.getBoundingClientRect();
    const next = { width: bounds.width, height: bounds.height };
    const ratio = this.pacing.pixelRatio();
    (window as unknown as { goldfishRenderRatio?: number }).goldfishRenderRatio = ratio;
    this.renderer.resize(next.width, next.height, ratio);
    this.school.resize(next.width, next.height);
    this.raft.resize(next);
  }

  /** lookOf(visual), kept while `visual` is the same object. */
  private lookFor(visual: Visual) {
    if (this.lookVisual !== visual || !this.look) {
      this.lookVisual = visual;
      this.look = lookOf(visual);
    }
    return this.look;
  }

  private readonly tick = (now: number) => {
    if (!REPLAY) this.animationFrame = requestAnimationFrame(this.tick);
    if (now - this.previous < FRAME_INTERVAL) return;
    if (this.pacing.pace(now - this.previous, this.objectPass)) this.sizeCanvas();
    const delta = Math.min((now - this.previous) / 1_000, 1 / 15);
    this.previous = now;
    const { raft, renderer, emitter, watching, spread, school, measure, bubbles } = this;
    const frameStart = measure.start();
    const settings = this.settings.current;
    raft.time += delta;
    // 랩: one object on its own, the raft and the school paused.
    if (settings.mode === "lab") {
      this.lab.draw(settings, raft.time, raft.size, renderer, this.objectPass, this.lookFor(settings.visual), this.hooks.labMorph);
      return;
    }
    const still = this.reduceMotion.matches;
    if (!still) this.motionTime += delta;
    const system = settings.system;
    if (raft.repopulate !== null) {
      // A new page count starts the web, and the display, over from uniform.
      raft.rebuild(raft.repopulate);
      emitter.restart();
    }
    const world: World<ModelParameters> = raft.world;
    // Under reduced motion the web and the school run slowly.
    const step = delta * (still ? 0.3 : 1);
    const spreading = settings.mode === "spread";

    const mark = measure.mark;
    mark(-1);
    world.step(step, settings.parameters);
    bubbles.keep(world.state, world.state.size, system.trends);
    mark(0);
    stepDisplay(world, step);
    mark(1);
    raft.arrange(world.shown, delta, step, still, settings.visual.area);
    mark(2);
    const pageStart = emitter.emit(world, raft, renderer.bubbles, settings.visual, this.motionTime, Math.max(delta, 1e-3));
    const pageCount = emitter.count - pageStart;
    // 전파: strains pass through the raft's contacts or the web's links.
    if (spreading) spread.step(step, raft, settings.spread);
    const objects = spread.objectsFor(settings);
    // Every bubble is shown as its face; under 전파 the strains' kinds are shown instead.
    const kinds = spreading ? null : bubbles.resolve(objects);
    mark(3);

    // Goldfish swim around exactly this frame's discs, and their watching feeds back into quality.
    const fish = school.ready(world.state, settings);
    if (fish) {
      // The objects' reach is last frame's (the pass has not drawn this one yet).
      school.step(fish, step, world, emitter.count, pageStart, this.fishWith(settings.fish, system.taste), settings.life, REPLAY ? null : this.drawing.pageExtent, bubbles.dispositions);
      watching.drain(fish, pageCount);
      watching.turn(pageCount, raft.time, settings.objects, this.objectPass);
      // A bubble that has just turned takes the disposition and object of the bubble that sends it the most.
      this.turns.adopt(pageCount, watching.turns, bubbles, raft);
      // 연결: what each fish has just reached, for pc/mobiles (link/feed.ts).
      const feed = this.hooks.feed?.();
      if (feed) {
        feed.observe(fish.fish, {
          objects,
          caught: spreading ? spread.caught : kinds,
          turns: watching.turns,
          shown: world.shown,
          pageCount,
        });
      }
      // 소리: a page a fish has just begun to touch.
      watching.touches(pageCount, world.shown, raft.points, raft.size, this.hooks.sound());
      watching.feedBack(pageCount, world, settings.feedback, system.perFish, fish.fish.length);
      school.draw(fish, this.motionTime, step, settings);
    }
    if (MEASURE) {
      // The fish canvas's GPU work first, so it is not counted as the raft's.
      measure.lap(4);
      school.sync();
      measure.lap(7);
    }

    // Each bubble's picture is its face's, so it moves as the faces do (loop/media.ts).
    if (Math.round(settings.visual.material) === MEDIA_MATERIAL.id) {
      // Where the pictures lie is sent only under the 놓는 방식 that reads it (a third of the bytes otherwise).
      renderer.mediaData(this.mediaFlow.step(raft.time, world.state, emitter, renderer.bubbles, this.faceOfPage, this.senderOfPage, settings.visual), Math.round(settings.visual.mediaSpan ?? 0) !== 1 ? 1 : (settings.visual.mediaSeep ?? 0) > 0 ? 5 : 3);
    }
    this.drawing.draw(objects, settings.objects, spreading ? spread : null, this.lookFor(settings.visual), raft.time, kinds);
    mark(5);
    if (MEASURE) measure.finish(frameStart, renderer, pageStart, pageCount, school.counts(), this.hooks.frameCost);
    this.summary.step(delta, world, raft.time, this.hooks.summary);
    // The screen by numbers, once a second (loop/track.ts).
    let alive = 0;
    let held = 0;
    if (fish) {
      for (const one of fish.fish) {
        if (one.life.dying) continue;
        alive += 1;
        if (one.target >= 0) held += 1;
      }
    }
    // The last stroke's object, by the layer it is shown as (−3: no stroke yet).
    const strokes = bubbles.strokeCount;
    const strokeKind = strokes > 0 ? this.strokes.kind(bubbles.strokeFace(strokes - 1), objects) : -3;
    this.track.step(delta, raft.time, raft, world, kinds, pageStart, alive, held, fish ? fish.deaths : null, strokeKind);
  };
}
