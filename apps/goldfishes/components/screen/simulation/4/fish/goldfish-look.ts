// What the scene keeps of each fish between frames (its tail-beat phase, its colours), and how its colour is
// worked out: its own from the palette, what it has watched, then grey.

import * as THREE from "three";
import { greyness, lifeColour, type Life, type LifeParameters, type Rgb } from "./lifecycle.ts";
import { FISH_PALETTES, paletteOf, rgbOf, SPENT_BODY, SPENT_FIN, type FishPaletteId } from "./palettes.ts";

/**
 * What the scene keeps of a fish between frames, by its id (the whole of its seed): its tail-beat phase and the frame
 * it was last drawn, and its colour — its own body and fin colours under the palette of `epoch`, and the colours last
 * drawn, linear, with the greyness they were worked out for (`grey`; -1: work them out again).
 */
export type Look = {
  phase: number;
  frame: number;
  epoch: number;
  body: Rgb;
  fin: Rgb;
  grey: number;
  bodyR: number;
  bodyG: number;
  bodyB: number;
  finR: number;
  finG: number;
  finB: number;
};

/** A fish first drawn: its phase from its id, its colours still to be worked out. */
export const newLook = (id: number): Look => ({ phase: id * 1.719, frame: 0, epoch: -1, body: SPENT_BODY, fin: SPENT_FIN, grey: -1, bodyR: 0, bodyG: 0, bodyB: 0, finR: 0, finG: 0, finB: 0 });

export class LookColours {
  /** Palette colours as sRGB triples, parsed once. */
  private readonly parsed = new Map<string, Rgb>();
  private readonly colour = new THREE.Color();
  private readonly body3: Rgb = [0, 0, 0];
  private readonly fin3: Rgb = [0, 0, 0];

  private rgb(hex: string) {
    let found = this.parsed.get(hex);
    if (!found) this.parsed.set(hex, (found = rgbOf(hex)));
    return found;
  }

  /**
   * Brings `look`'s drawn colours up to date for the fish `id`, whose life is `own`: worked out again only when what
   * they come from changes (the palette's `epoch`, its greyness, or a tint under way).
   */
  update(look: Look, id: number, own: Life, life: LifeParameters, palette: FishPaletteId, epoch: number, tinting: boolean) {
    // Its colour: its own (섞음 deals one per fish, by its seed), what it has watched, then grey.
    if (look.epoch !== epoch) {
      const dealt = FISH_PALETTES[paletteOf(palette, id)];
      look.body = this.rgb(dealt.body);
      look.fin = this.rgb(dealt.fin);
      look.epoch = epoch;
      look.grey = -1;
    }
    // With nothing taken on from the bubbles (물듦 끔, or nothing watched yet) its colour comes from its own and its
    // greyness alone, whatever its tint holds: the colours last worked out for that greyness are its colours still.
    const plain = !tinting || own.tintAmount === 0;
    const grey = greyness(own, life);
    if (!plain || grey !== look.grey) {
      lifeColour(own, life, look.body, SPENT_BODY, this.body3);
      lifeColour(own, life, look.fin, SPENT_FIN, this.fin3, 0.75);
      this.colour.setRGB(this.body3[0], this.body3[1], this.body3[2], THREE.SRGBColorSpace);
      look.bodyR = this.colour.r;
      look.bodyG = this.colour.g;
      look.bodyB = this.colour.b;
      this.colour.setRGB(this.fin3[0], this.fin3[1], this.fin3[2], THREE.SRGBColorSpace);
      look.finR = this.colour.r;
      look.finG = this.colour.g;
      look.finB = this.colour.b;
      look.grey = plain ? grey : -1;
    }
  }
}
