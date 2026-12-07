// The web's seeded random numbers: one xorshift32 stream a web, and what is drawn from it.

import type { RankedWeb } from "./types.ts";

/** One xorshift32 step: the next state, unsigned. The value drawn is it / 2³²; a state of 0 continues from 0x9e3779b9. */
export function xorshift(state: number) {
  let next = state | 0;
  next ^= next << 13;
  next ^= next >>> 17;
  next ^= next << 5;
  return next >>> 0;
}

/** The web's own random stream (no allocation per draw: it is drawn for every page every step). */
export function randomFor(web: RankedWeb) {
  return () => {
    const unsigned = xorshift(web.randomState);
    web.randomState = unsigned || 0x9e3779b9;
    return unsigned / 4_294_967_296;
  };
}

export function randomIndex(value: number, length: number) {
  return Math.min(length - 1, Math.floor(value * length));
}

export function gaussian(random: () => number) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-12, random()))) * Math.cos(2 * Math.PI * random());
}
