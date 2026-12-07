// What each instance flows between: the two field layers of a page (its morph) or of a portion (its passage from
// its source page, through its own object, into the page it reaches), and how far along — shape, melt, sway, sheen.
// One record is filled per instance, so nothing is made per frame or per object.

import { FIELD_KINDS, layerOf } from "../kinds/layers";
import { pageKind, portionKind, type ObjectKind, type ObjectParameters } from "../kinds/parameters";
import { envelopeInto, motionInto, passageInto, type Morph } from "../morph/morph";
import { MAX_TRACKED, type PageMorphs } from "./page-morphs";

/** One instance's flow: the layers it flows from and to, and the morph's state. */
export type Flow = { from: number; to: number; shape: number; melt: number; sway: number; sheen: number };

/** What a frame's pages are read by (the frame loop's ObjectFrame holds these). */
export type FlowFrame = { time: number; turns: Uint32Array; targetOf: Int32Array; travelOf: Float32Array; caught: Int16Array | null };

export type Flows = {
  /** The instance's flow, as the last portion(), page() or lab() left it. */
  readonly flow: Flow;
  /** The frame's start: what its pages are read by. */
  open(parameters: ObjectParameters, frame: FlowFrame): void;
  /** A portion's flow (bubble `index`, from `page`); false: it is not drawn here. */
  portion(index: number, page: number, seed: number, pageObjects: boolean): boolean;
  /** A page's flow, and its extent written; false: it is the raft's sphere, not drawn here. */
  page(page: number, pageObjects: boolean): boolean;
  /** The 랩's object: its morph at `u` of its way. */
  lab(morph: Morph, u: number, parameters: ObjectParameters): void;
};

/** `outline` is each layer's reach (field-textures.ts); `pageExtent` is answered into, per page. */
export function createFlows(morphs: PageMorphs, outline: Float32Array, pageExtent: Float32Array): Flows {
  // What the frame being drawn reads its pages by, and what it answers into: kept here so that nothing (a closure,
  // an answer) is made per frame or per object.
  let drawing: ObjectParameters | null = null;
  let frame: FlowFrame | null = null;
  let portionMorph = false;
  const flow: Flow = { from: 0, to: 0, shape: 0, melt: 0, sway: 0, sheen: 0 };
  const passed = { from: 0, to: 0, shape: 0, melt: 0 };
  const set = { shape: 0, melt: 0 };
  const moved = { sway: 0, sheen: 0 };
  /** The layer a page should be now: its 전파 kind, or its own (변신 included). */
  const wantOf = (page: number) => {
    const caught = frame!.caught;
    const kind: ObjectKind | null = caught && caught[page]! >= 0 ? (FIELD_KINDS[caught[page]!] as ObjectKind) : pageKind(page, drawing!, frame!.turns[page]);
    return layerOf(kind);
  };
  /** The layer a page is shown as: where its morph is going, or what it should be if not tracked yet. */
  const shownAs = (page: number) => {
    const going = morphs.going(page);
    return going >= 0 ? going : wantOf(page);
  };

  const open: Flows["open"] = (parameters, opened) => {
    drawing = parameters;
    frame = opened;
    portionMorph = parameters.portionMorph >= 0.5;
  };

  const portionFlow: Flows["portion"] = (index, page, seed, pageObjects) => {
    const parameters = drawing!;
    const target = frame!.targetOf[index]!;
    if (portionMorph && target >= 0) {
      // Its source page's shape → its own (bubble, heart, a logo, …) → the shape of the page it reaches.
      const own = layerOf(portionKind(page, seed, parameters));
      passageInto(passed, frame!.travelOf[index]!, shownAs(page), own, shownAs(target), parameters);
      flow.from = passed.from;
      flow.to = passed.to;
      flow.shape = passed.shape;
      flow.melt = passed.melt;
      flow.sway = passed.melt;
      flow.sheen = passed.melt;
      // All bubbles, end to end: the raft's own sphere.
      if (flow.from === 0 && flow.to === 0 && !pageObjects) return false;
    } else {
      const kind = portionKind(page, seed, parameters);
      if (!kind) return false;
      flow.from = flow.to = layerOf(kind);
      flow.shape = 1;
      flow.melt = 0;
      flow.sway = 0;
      flow.sheen = 0;
    }
    return true;
  };

  const pageFlow: Flows["page"] = (page, pageObjects) => {
    const parameters = drawing!;
    const time = frame!.time;
    const state: Morph = morphs.layer(page, wantOf(page), time, parameters);
    // While the pages are spheres, one that is a bubble and stays one is the raft's: not drawn here.
    const raft = !pageObjects && state.from === 0 && state.to === 0;
    if (page < MAX_TRACKED) pageExtent[page] = raft ? 1 : parameters.size * Math.max(outline[state.from]!, outline[state.to]!);
    if (raft) return false;
    flow.from = state.from;
    flow.to = state.to;
    const u = (time - state.start) / parameters.duration;
    envelopeInto(set, u, parameters);
    flow.shape = set.shape;
    flow.melt = set.melt;
    motionInto(moved, u, flow.melt, parameters);
    flow.sway = moved.sway;
    flow.sheen = moved.sheen;
    return true;
  };

  const lab: Flows["lab"] = (morph, u, parameters) => {
    const { shape, melt } = envelopeInto(set, u, parameters);
    const { sway, sheen } = motionInto(moved, u, melt, parameters);
    flow.from = morph.from;
    flow.to = morph.to;
    flow.shape = shape;
    flow.melt = melt;
    flow.sway = sway;
    flow.sheen = sheen;
  };

  return { flow, open, portion: portionFlow, page: pageFlow, lab };
}
