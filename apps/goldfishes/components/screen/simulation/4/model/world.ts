// The model seam: what the rest of the experiment needs from "the model", whatever the model is. It is PageRank on a
// living web (web/model.ts, web/iteration.ts; the adapter is pagerank.ts); the layout, the drawing, the goldfish,
// 전파 and 연결 read only what is named here, so another model (agents optimising locally: bubbles with keywords,
// goldfish with temperaments; a fast numeric level and a slow semantic one) takes its place by implementing `World`.
// Types only: nothing here computes.
//
// Who reads what. `state` is a RankedWeb, field for field, so a consumer typed on the web moves to the contract by
// changing its import.
//
//   loop/ and simulation/ (through model/index.ts, typed on `World` alone; neither imports web/)
//     the loop     step(seconds, parameters)
//     display      show(fraction): the displayed weight moves towards its next beat
//     rebuild      restart(start) (raft.ts): a new `state` object, `shown` uniform again
//     emitter      state.size, state.out[from][].{target, weight}, shown, flow(from, relation), carried
//     school       state (its identity: a new object makes the school forget its pages), state.size, state.out
//                  and shown (handed to the school)
//     attention    attend(entity, amount, most)
//     spread       add(…) and relate(…) through the raft, then setQuality(entity, value); state.size (the nearest page)
//     summary      state.size, metrics()
//   raft/raft.ts (display.ts, picking.ts, views.ts)
//     arrange      shown → radii; state.rank and size → presence and the 순위 order; state.out[].{target, weight}
//                  → the links that pull; state.groups, state.group → each group's place
//     seedPages    state.size, groups, group, rank
//     pageAt       state.size
//     strokes      add(group), relate(from, to, weight), setQuality(entity, value), flow(from, relation) (the
//                  sender); renew, seed, setDamping and restart are the PageRank adapter's own (the raft holds the
//                  adapter as `world`)
//   fish/school-thread.ts, fish/model.ts (SchoolWeb)
//     state.out[page][].{target, weight} (copied flat for the worker), shown[page]
//   spread/contagion.ts
//     state (identity: a new one starts clean), state.size, state.out[from][].target
//   link/feed.ts
//     shown[page] only (through FeedFrame); nothing of the relations
//
// `raft.web` (the same object as `world.state`, typed as the web) is read by spread/contagion.ts, handed it by
// loop/spread.ts: it is typed on RankedWeb.

/** One relation of an entity: the layout pulls along it, portions of weight travel along it, the fish follow it. */
export type Relation = {
  readonly target: number;
  /** ≥ 0; a page's relations need not sum to 1. */
  readonly weight: number;
  /** Being let go: it still carries weight until it is dropped. */
  readonly fading: boolean;
};

/** What is read of the model each frame. Entities are 0 … size − 1, densely. A new object is a new world (a restart). */
export type WorldState = {
  readonly size: number;
  /** Settled weight per entity, Σ = 1 (today the stationary PageRank): presence, the 순위 order, the metrics. */
  readonly rank: ArrayLike<number>;
  /** A slow number of each entity's own, log-scaled (today hidden quality): what watching raises. */
  readonly quality: ArrayLike<number>;
  /** Number of groups (1: one connected world), and each entity's. */
  readonly groups: number;
  readonly group: ArrayLike<number>;
  /** Each entity's outgoing relations, in a stable order. */
  readonly out: readonly (readonly Relation[])[];
};

/** What the summary reads: the leading entity, and how concentrated the settled weight is (web/metrics.ts). */
export type WorldMetrics = { leader: number; top: number; topTenth: number; gini: number; widest: number; middle: number; large: number };

export interface World<Parameters> {
  readonly state: WorldState;
  /** Displayed weight per entity, Σ = 1: a bubble's area, and what the fish and the feed see as its size. */
  readonly shown: Float64Array;
  /** The share of all displayed weight on its way along relations during one beat (today d). */
  readonly carried: number;
  /** Advances the model by `seconds`. */
  step(seconds: number, parameters: Parameters): void;
  /** The displayed weight moves `fraction` (0–1) of the way to where one beat takes it. */
  show(fraction: number): void;
  /** The displayed weight `relation` of `from` carries during a beat (as of the last `show`). */
  flow(from: number, relation: Relation): number;
  /** Feedback from outside (the school's watching): raises `entity`'s quality by `amount`, to at most `most` above its group's mean. */
  attend(entity: number, amount: number, most?: number): void;
  /** A new entity by hand, in `group` (the neediest when absent); null when full. */
  add(group?: number): number | null;
  /** A relation made (or strengthened to `weight`) by hand; false when it cannot be. */
  relate(from: number, to: number, weight?: number): boolean;
  setQuality(entity: number, value: number): void;
  metrics(): WorldMetrics;
}
