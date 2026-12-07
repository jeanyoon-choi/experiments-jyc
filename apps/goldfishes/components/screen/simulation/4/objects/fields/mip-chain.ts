// Mip chains, made in the workers (field-worker.ts) so each tier is a slice of one chain: a kind drawn from any tier
// is the same field at that level, and nothing pops when it moves between tiers. A 2 × 2 box, as generateMipmap's.

import { chainBytes } from "./tier-sizes.ts";

/** A float chain: level 0 (`data`, `size`² × `channels`), then each half, down to 1². */
export function chainOf(data: Float32Array, size: number, channels: number) {
  const chain = new Float32Array((chainBytes(size, 4) / 4) * channels);
  chain.set(data.subarray(0, size * size * channels));
  let from = 0;
  let to = size * size * channels;
  for (let side = size / 2; side >= 1; side /= 2) {
    const wide = side * 2;
    for (let y = 0; y < side; y += 1) {
      for (let x = 0; x < side; x += 1) {
        const a = from + ((y * 2) * wide + x * 2) * channels;
        const b = a + wide * channels;
        const out = to + (y * side + x) * channels;
        for (let c = 0; c < channels; c += 1) chain[out + c] = (chain[a + c]! + chain[a + channels + c]! + chain[b + c]! + chain[b + channels + c]!) * 0.25;
      }
    }
    from = to;
    to += side * side * channels;
  }
  return chain;
}

/** The part of a chain of `size` from `level` on (a tier's), copied. */
export function sliceChain<T extends Float32Array | Uint16Array | Uint8Array>(chain: T, size: number, channels: number, level: number): T {
  let offset = 0;
  for (let at = 0; at < level; at += 1) offset += (size >> at) * (size >> at) * channels;
  return chain.slice(offset) as T;
}

const halfBits = new Float32Array(1);
const halfWord = new Uint32Array(halfBits.buffer);
/** A float's half-float bits, rounded to nearest even (as WebGL rounds FLOAT data into a 16-bit texture). */
function toHalfBits(value: number) {
  halfBits[0] = value;
  const x = halfWord[0]!;
  const sign = (x >>> 16) & 0x8000;
  const exponent = (x >>> 23) & 0xff;
  let mantissa = x & 0x7fffff;
  if (exponent === 0xff) return sign | 0x7c00 | (mantissa ? 0x200 : 0);
  const e = exponent - 127 + 15;
  if (e >= 0x1f) return sign | 0x7c00;
  if (e <= 0) {
    if (e < -10) return sign;
    mantissa |= 0x800000;
    const shift = 14 - e;
    const half = mantissa >>> shift;
    const rest = mantissa & ((1 << shift) - 1);
    const middle = 1 << (shift - 1);
    return sign | (half + (rest > middle || (rest === middle && half & 1) ? 1 : 0));
  }
  const half = (e << 10) | (mantissa >>> 13);
  const rest = mantissa & 0x1fff;
  return sign | (half + (rest > 0x1000 || (rest === 0x1000 && half & 1) ? 1 : 0));
}

type Float16Constructor = new (source: ArrayLike<number>) => { buffer: ArrayBuffer };
const Float16 = (globalThis as { Float16Array?: Float16Constructor }).Float16Array;

/** A float chain as half floats (for HALF_FLOAT uploads: half the bytes to hand over and no conversion in the driver). */
export function toHalf(data: Float32Array): Uint16Array {
  if (Float16) return new Uint16Array(new Float16(data).buffer);
  const out = new Uint16Array(data.length);
  for (let at = 0; at < data.length; at += 1) out[at] = toHalfBits(data[at]!);
  return out;
}
