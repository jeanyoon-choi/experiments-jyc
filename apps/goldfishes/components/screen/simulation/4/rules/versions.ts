// The amounts of the rules: what the 시스템 panel sets and loop/frame-loop.ts reads each frame. The rules themselves
// are where they act — a bubble's tiring in web/model.ts, what a watched bubble takes in rules/bubbles.ts, what a
// goldfish goes to and tires of in fish/attention.ts, a stroke in raft/raft.ts.

export type System = {
  /** A bubble tires above this many fair shares, and recovers over `recovery` seconds (web/model.ts). */
  burstAt: number;
  recovery: number;
  /** How far each goldfish's watching counts by itself: 0 shares one school's effect among its fish, 1 lets every fish count alone. */
  perFish: number;
  /** How much a goldfish's own disposition counts in what it goes to; 0: not at all. */
  taste: number;
  /** A stroke's bubble comes in this many fair shares large, and with this much appeal (log quality). */
  strokeSize: number;
  strokeQuality: number;
  /**
   * How many faces (an object and, under 2D 이미지, a picture) the bubbles open with between them; 0: every bubble its
   * own. Few, so that one is on many bubbles at once and is seen to spread.
   */
  trends: number;
};

/** What the route opens on. Why these, and what else was tried: simulation/docs/4.md. */
export const SYSTEM_OPENING: System = { taste: 1, burstAt: 50, recovery: 30, perFish: 1, strokeSize: 1, strokeQuality: 2, trends: 0 };
