// Which kinds hold which pool slots, and which want which (no GL here: field-textures.ts uploads what it says).
// Tier 0 is every kind's own layer; the pools' slots are taken by the kinds whose objects on screen are largest.

import { ADDRESS_TIER, tierFor, TIERS, TOP_TIER, type Pools, type Tier } from "./tier-sizes.ts";

/** Seconds a layer moved to a finer tier takes to sharpen into it. */
const SHARPEN = 0.6;

export class Residency {
  /** Per layer: tier 0 baked. */
  readonly baked: Uint8Array;
  /** Per tier 1–3 and layer: its slot, −1 none. */
  readonly slotOf: Int16Array[];
  /** Per tier 1–3 and slot: the layer in it, −1 free. */
  readonly holder: Int32Array[];
  /** Per layer: the tier it should have now (plan), and when it was last on screen. */
  readonly desired: Int8Array;
  readonly lastSeen: Float64Array;
  /** Per layer: the shader address of its finest tier, −1 until baked. */
  readonly address: Float32Array;
  /**
   * Sharpening: a layer moved to a finer tier would jump from the coarse copy's blur to the fine copy's detail in
   * one frame, which reads as a melt setting at once. So it starts as blurred as it was (`gained` mip levels over
   * the fine copy's own) and sharpens over SHARPEN seconds.
   */
  readonly gained: Float32Array;
  readonly sharpSince: Float64Array;
  /** The time readdress stamps a change with (the object pass sets it every frame). */
  clock = 0;
  private readonly pinned = new Set<number>();
  /** Layers pinned somewhere: left out of the ranking. */
  private readonly fixed = new Set<number>();

  readonly layers: number;
  readonly pools: Pools;

  constructor(layers: number, pools: Pools) {
    this.layers = layers;
    this.pools = pools;
    this.baked = new Uint8Array(layers);
    this.slotOf = TIERS.map(() => new Int16Array(layers).fill(-1));
    this.holder = TIERS.map((tier) => new Int32Array(tier === 0 ? 0 : pools[tier]).fill(-1));
    this.desired = new Int8Array(layers);
    this.lastSeen = new Float64Array(layers).fill(-Infinity);
    this.address = new Float32Array(layers).fill(-1);
    this.gained = new Float32Array(layers);
    this.sharpSince = new Float64Array(layers).fill(-Infinity);
  }

  /** The extra mip levels `layer` is read at now (0 once sharpened). */
  blurOf(layer: number) {
    const gained = this.gained[layer]!;
    if (gained <= 0) return 0;
    const left = 1 - (this.clock - this.sharpSince[layer]!) / SHARPEN;
    return left > 0 ? gained * left * left * (3 - 2 * left) : 0;
  }

  private readdress(layer: number) {
    const was = this.address[layer]!;
    let address = layer;
    if (!this.baked[layer]) address = -1;
    else {
      for (let tier = TOP_TIER; tier >= 1; tier -= 1) {
        const slot = this.slotOf[tier]![layer]!;
        if (slot >= 0) {
          address = tier * ADDRESS_TIER + slot;
          break;
        }
      }
    }
    // Finer than it was while it is drawn: start as blurred as it looked, then sharpen (one mip level per tier).
    const before = was < 0 ? -1 : Math.floor(was / ADDRESS_TIER);
    const after = address < 0 ? -1 : Math.floor(address / ADDRESS_TIER);
    if (before >= 0 && after > before) {
      this.gained[layer] = this.blurOf(layer) + (after - before);
      this.sharpSince[layer] = this.clock;
    }
    this.address[layer] = address;
  }

  /** Tier 0 is in. */
  bake(layer: number) {
    this.baked[layer] = 1;
    this.readdress(layer);
  }

  /** Keeps `layer` in `tier`'s first free slot for good (the bubble); returns the slot. */
  pin(layer: number, tier: Tier) {
    const slot = this.place(layer, tier);
    if (slot >= 0) {
      this.pinned.add(tier * this.layers + layer);
      this.fixed.add(layer);
    }
    return slot;
  }

  private evictable(tier: Tier, slot: number) {
    const layer = this.holder[tier]![slot]!;
    return layer < 0 || (!this.pinned.has(tier * this.layers + layer) && this.desired[layer]! < tier);
  }

  /** A free slot in `tier`, or the one held longest unseen by a kind that does not want it; −1 none. */
  private slotFor(tier: Tier) {
    const holders = this.holder[tier]!;
    let best = -1;
    let oldest = Infinity;
    for (let slot = 0; slot < holders.length; slot += 1) {
      if (holders[slot]! < 0) return slot;
      if (!this.evictable(tier, slot)) continue;
      const seen = this.lastSeen[holders[slot]!]!;
      if (seen < oldest) {
        oldest = seen;
        best = slot;
      }
    }
    return best;
  }

  /**
   * Gives `layer` a slot of `tier` (its data then goes there), evicting a holder that no longer wants it; −1 none.
   * `wanted` false (a bake that only filled spare room): only a free slot.
   */
  place(layer: number, tier: Tier, wanted = true): number {
    if (tier === 0) {
      this.bake(layer);
      return layer;
    }
    const own = this.slotOf[tier]![layer]!;
    if (own >= 0) return own;
    const holders = this.holder[tier]!;
    const slot = this.slotFor(tier);
    if (slot < 0 || (!wanted && holders[slot]! >= 0)) return -1;
    const evicted = holders[slot]!;
    if (evicted >= 0) {
      this.slotOf[tier]![evicted] = -1;
      this.readdress(evicted);
    }
    holders[slot] = layer;
    this.slotOf[tier]![layer] = slot;
    this.readdress(layer);
    return slot;
  }

  /**
   * From each layer's largest object on screen this while (`radius`, CSS px; 0 not drawn), the tier each should
   * have: the pools go to the largest objects' kinds, tier by tier from the finest, those already holding a slot
   * favoured by a quarter so two kinds of about one size do not trade it back and forth.
   */
  plan(radius: Float32Array, cssPerPixel: number, time: number) {
    const { desired, layers } = this;
    const need = new Int8Array(layers);
    const ranked: number[] = [];
    for (let layer = 0; layer < layers; layer += 1) {
      desired[layer] = 0;
      if (radius[layer]! <= 0 || this.fixed.has(layer)) continue;
      this.lastSeen[layer] = time;
      need[layer] = tierFor(radius[layer]!, cssPerPixel);
      if (need[layer]! > 0) ranked.push(layer);
    }
    for (let tier = TOP_TIER; tier >= 1; tier -= 1) {
      // The pinned (the bubble's 512² slot) are not to be had.
      const slots = this.pools[tier] - this.holder[tier]!.reduce((count, layer) => count + (layer >= 0 && this.pinned.has(tier * layers + layer) ? 1 : 0), 0);
      const wanting = ranked.filter((layer) => need[layer]! >= tier && desired[layer] === 0);
      const score = (layer: number) => radius[layer]! * (this.slotOf[tier]![layer]! >= 0 ? 1.25 : 1);
      wanting.sort((a, b) => score(b) - score(a));
      for (let at = 0; at < Math.min(slots, wanting.length); at += 1) desired[wanting[at]!] = tier;
    }
  }

  /** The tiers a bake of `layer` should bring: tier 0 if missing, the tier it wants if missing, and any spare room. */
  tiersToBake(layer: number): Tier[] {
    const tiers: Tier[] = [];
    if (!this.baked[layer]) tiers.push(0);
    for (let tier = 1 as Tier; tier <= TOP_TIER; tier = (tier + 1) as Tier) {
      if (this.slotOf[tier]![layer]! >= 0) continue;
      if (this.desired[layer]! === tier ? this.slotFor(tier) >= 0 : this.holder[tier]!.includes(-1)) tiers.push(tier);
    }
    return tiers;
  }

  /** Whether `layer` wants a tier it lacks (a bake is worth it). */
  lacking(layer: number) {
    if (!this.baked[layer]) return true;
    const tier = this.desired[layer]!;
    return tier > 0 && this.slotOf[tier]![layer]! < 0 && this.slotFor(tier as Tier) >= 0;
  }
}
