// The bubbles' turns as the loop follows them: a turn is the moment a bubble's count of turns changes.

import type { Raft } from "../raft/raft";
import type { Bubbles } from "../rules/bubbles";

export class Turns {
  /** Each bubble's turns as last seen. */
  private readonly seen = new Uint32Array(4096);

  /** A bubble that has just turned takes the disposition and object of the bubble that sends it the most. */
  adopt(pageCount: number, turns: ArrayLike<number>, bubbles: Bubbles, raft: Raft) {
    const seen = this.seen;
    for (let page = 0; page < pageCount; page += 1) {
      if (turns[page] === seen[page]) continue;
      seen[page] = turns[page]!;
      bubbles.adopt(page, raft.sender(page));
    }
  }
}
