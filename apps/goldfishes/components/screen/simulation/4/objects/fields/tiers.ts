// 기호의 파티: with the catalogue (catalogue/index.ts) there are hundreds of kinds, and the fields cannot all sit at
// 512² on the GPU (one 512² RGBA16F layer and its mips per kind is ~2.8 MB: ~150 MB for 54 kinds, ~1.5 GB for ~550).
// Nor does any object need them: a field is only as fine as the
// object is large on screen. The object pass's `detail` is the finest mip worth reading at an object's size, and a
// field's mip chain from level j down is the same field at 512 / 2^j. So each kind is kept in tiers:
//
//   tier 0  64²   every kind, resident once baked (exact for objects whose detail ≥ 3, the raft's many small pages),
//   tier 1  128²  a pool of slots,
//   tier 2  256²  a pool,
//   tier 3  512²  a pool (the largest objects, the 랩's),
//
// each tier with its membrane (fields.ts) at the same
// relative size. The pools are fixed at the start from one memory budget, so GPU memory never grows with the
// catalogue; a kind is drawn from the finest tier it has. Every frame the object pass records each kind's largest
// object on screen; a few times a second `Residency.plan` ranks the kinds wanting each pool (largest first, the
// holders favoured a little so they do not swap back and forth), and the workers bake on demand those that lack
// the tier they want — every bake fills free slots too, so in the opening state each kind bakes once.
//
// Measured on the opening state (1470 × 919 CSS px at 2 device px per CSS px, 1,053 objects drawn, 48 kinds on
// screen): each kind's largest object wanted tier 3 for 17–19 kinds, tier 2 for 7–12, tier 1 for 9–13 and tier 0
// for ~10. The pools (tier-sizes.ts) hold all of that, so the opening draws every object as exactly as from a full
// 512² field.

// Three files: the sizes and the pools (tier-sizes.ts), the mip chains the tiers are cut from (mip-chain.ts) and
// who holds which slot (residency.ts).

export { ADDRESS_TIER, bytesOf, fieldLevel, levelsOf, membraneLevel, MEMORY_BUDGET, poolsFor, TIER_FIELD, TIER_MEMBRANE, TIERS, tierBytes, tierFor, type Pools, type Tier } from "./tier-sizes.ts";
export { chainOf, sliceChain, toHalf } from "./mip-chain.ts";
export { Residency } from "./residency.ts";
