// What the frame loop is given and what it gives back: the panels' settings as it reads them, the hooks it calls,
// and the handle the page keeps.

import type { FishPaletteId, FishParameters } from "../fish/goldfish";
import type { LifeParameters } from "../fish/lifecycle";
import type { BubbleFeed } from "../link/feed"; // 연결
import type { ModelParameters } from "../model";
import type { ObjectParameters } from "../objects/kinds/parameters"; // 오브제
import type { LabSettings } from "../objects/morph/lab"; // 랩
import type { System } from "../rules/versions";
import type { TouchSound } from "../sound/sound";
import type { SpreadParameters } from "../spread/contagion"; // 전파
import type { Feedback, Mode, Visual } from "../state/schema";

/** What the panels set, as the loop reads it. */
export type LoopSettings = {
  parameters: ModelParameters;
  /** The amounts of the rules (rules/versions.ts; the 시스템 panel). */
  system: System;
  visual: Visual;
  /** The goldfish's lifecycle (생애주기 panel). */
  life: LifeParameters;
  fishCount: number;
  fish: FishParameters;
  fishPalette: FishPaletteId;
  /** How the school's watching feeds back into page quality. */
  feedback: Feedback;
  /** 오브제: pages shown as 3D objects in the bubbles' material. */
  objects: ObjectParameters;
  /** The raft (군집), the raft with 전파, or the 랩's one object. */
  mode: Mode;
  lab: LabSettings;
  spread: SpreadParameters;
};

export type LoopHooks = {
  /** The sound engine while 소리 is on, else null. */
  sound(): TouchSound | null;
  /** A sentence for screen readers, every two seconds. */
  summary(text: string): void;
  /** Median / 95th-percentile frame cost in ms (?measure only). */
  frameCost(text: string): void;
  /** 랩: the morph under way, from one kind to another (field kinds). */
  labMorph?(from: string, to: string): void;
  /** 연결: the feed/1 sender (link/feed.ts), null under `?feed=0`. */
  feed?(): BubbleFeed | null;
};

export type FrameLoop = {
  dispose(): void;
  /**
   * 전파: a new page at (x, y) (CSS px) carrying the chosen colour and object, linked from `from` (the stroke's
   * last newcomer) or the page under it. At the page cap the page under it takes them on instead. Its page, or null.
   */
  arrive(x: number, y: number, from?: number | null): number | null;
  /**
   * A stroke's bubble at (x, y) (CSS px). `stroke` null begins a stroke (one new disposition and object for all it
   * lays); its number, to go on with.
   */
  stroke(x: number, y: number, stroke: number | null): number;
};
