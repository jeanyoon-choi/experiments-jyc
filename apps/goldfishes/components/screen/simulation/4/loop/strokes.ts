// The pointer's strokes: each bubble a stroke lays, the last one each stroke laid (the next is linked from it), and
// the layer the last stroke's object is shown as.

import { layerOf } from "../objects/kinds/layers";
import { pageKind } from "../objects/kinds/parameters";
import type { ObjectPass } from "../objects/object-pass"; // 오브제
import type { Raft } from "../raft/raft";
import type { Bubbles } from "../rules/bubbles";
import type { Watching } from "../simulation/attention";
import type { Spread } from "./spread";
import type { LoopSettings } from "./types";

export class Strokes {
  /** The last bubble each stroke laid. */
  private readonly last: (number | null)[] = [];
  /** The layer a stroke's face is shown as under `objects`, kept while both are the same. */
  private kindFace = -1;
  private kindObjects: unknown = null;
  private kindLayer = -3;

  constructor(
    private readonly raft: Raft,
    private readonly bubbles: Bubbles,
    private readonly spread: Spread,
    private readonly objectPass: ObjectPass,
    private readonly watching: Watching,
  ) {}

  /** A stroke's bubble at (x, y) (CSS px). `stroke` null begins a stroke; its number, to go on with. */
  lay(settings: LoopSettings, x: number, y: number, stroke: number | null) {
    const { raft, bubbles } = this;
    bubbles.keep(raft.world.state, raft.world.state.size, settings.system.trends);
    let number = stroke;
    if (number === null) {
      const objects = this.spread.objectsFor(settings);
      bubbles.resolve(objects);
      number = bubbles.begin(objects);
      this.last[number] = null;
    }
    const sizeBefore = raft.world.state.size;
    const page = raft.lay(x, y, this.last[number] ?? null, settings.system.strokeSize, settings.system.strokeQuality);
    if (page !== null) {
      // At the cap the bubble took a let-go bubble's place (raft/gestures.ts takeOver). It is the stroke's object at
      // once, as a new bubble is: left tracked, it would flow out of whatever stood there, and a stroke would read as
      // many objects.
      if (page < sizeBefore) {
        this.objectPass.forget(page);
        this.watching.renew(page);
      }
      bubbles.lay(page, number);
      this.last[number] = page;
    }
    return number;
  }

  /** The layer `face` is shown as under `objects` (−1: none). */
  kind(face: number, objects: Parameters<typeof pageKind>[1]) {
    if (face !== this.kindFace || objects !== this.kindObjects) {
      this.kindFace = face;
      this.kindObjects = objects;
      const layer = layerOf(pageKind(face, objects));
      this.kindLayer = layer > 0 ? layer : -1;
    }
    return this.kindLayer;
  }
}
