// The tiers' sizes, the pools' sizing within one memory budget, and the tier an object of a size wants (see tiers.ts).

/** Texels per side of a full field (fields.ts FIELD_SIZE) and of its membrane (MEMBRANE_SIZE). */
const FULL = 512;
const FULL_MEMBRANE = 128;

export type Tier = 0 | 1 | 2 | 3;
export const TIERS: readonly Tier[] = [0, 1, 2, 3];
export const TOP_TIER: Tier = 3;
/** Each tier's field and membrane, texels per side. */
export const TIER_FIELD = [64, 128, 256, 512] as const;
export const TIER_MEMBRANE = [32, 64, 128, 128] as const;
/** The mip level of the full field (and membrane) each tier starts at. */
export const fieldLevel = (tier: Tier) => Math.log2(FULL / TIER_FIELD[tier]);
export const membraneLevel = (tier: Tier) => Math.log2(FULL_MEMBRANE / TIER_MEMBRANE[tier]);

/** A shader address: tier × ADDRESS_TIER + slot (tier 0's slot is the layer itself). */
export const ADDRESS_TIER = 4096;

/** Mip levels of a square of `size` down to 1². */
export const levelsOf = (size: number) => Math.log2(size) + 1;

/** Bytes of a mip chain of `size`² texels of `bytes` each. */
export function chainBytes(size: number, bytes: number) {
  let total = 0;
  for (let side = size; side >= 1; side /= 2) total += side * side * bytes;
  return total;
}

/** Bytes one tier holds per kind or slot: field RGBA16F and membrane R16F, each with its mips. */
export const tierBytes = (tier: Tier) => chainBytes(TIER_FIELD[tier], 8) + chainBytes(TIER_MEMBRANE[tier], 2);

/** Fields and membranes together stay within this. */
export const MEMORY_BUDGET = 150 * 2 ** 20;
/** The pools wanted (slots of tiers 1–3); smaller only where the budget asks. */
const WANTED = { 1: 128, 2: 40, 3: 24 } as const;
/** WebGL2 guarantees 256 layers per array; every browser this runs on has 2048. */
const MAX_LAYERS = 2048;

/** Per tier, its layers: every kind for tier 0, then the pools' slots. */
export type Pools = readonly [number, number, number, number];

/** The pools for `layers` field layers (the bubble and every kind) within `budget`. */
export function poolsFor(layers: number, budget = MEMORY_BUDGET): Pools {
  const base = layers * tierBytes(0);
  let hi: number = Math.min(WANTED[3], layers);
  let mid: number = Math.min(WANTED[2], layers);
  const left = () => budget - base - hi * tierBytes(3) - mid * tierBytes(2);
  // A huge catalogue: the 512² pool gives way first down to 8, then the 256² pool down to 16.
  while (left() < 32 * tierBytes(1) && hi > 8) hi -= 1;
  while (left() < 32 * tierBytes(1) && mid > 16) mid -= 1;
  const lo = Math.max(1, Math.min(WANTED[1], layers, MAX_LAYERS, Math.floor(left() / tierBytes(1))));
  return [Math.min(layers, MAX_LAYERS), lo, mid, hi];
}

/** GPU bytes of the pools. */
export const bytesOf = (pools: Pools) => TIERS.reduce<number>((total, tier) => total + pools[tier] * tierBytes(tier), 0);

/**
 * The coarsest tier exact for an object of `radius` CSS px at `cssPerPixel`: the object pass reads mip
 * log2(FULL / (2 × 1.5) × cssPerPixel / radius) of the full field; a tier is exact where that is ≥ its first level.
 */
export function tierFor(radius: number, cssPerPixel: number): Tier {
  const texels = ((FULL / 3) * cssPerPixel) / Math.max(radius, 1e-3);
  if (texels >= 8) return 0;
  if (texels >= 4) return 1;
  if (texels >= 2) return 2;
  return 3;
}
