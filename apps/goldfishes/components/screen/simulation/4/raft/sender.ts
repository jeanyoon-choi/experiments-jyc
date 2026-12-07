// Which bubble sends a page the most.

import type { PageRankWorld } from "../model/pagerank.ts";

/**
 * The bubble that sends `page` the most this beat (the displayed weight its link to `page` carries), or −1: whose
 * disposition and object `page` takes when it changes.
 */
export function senderOf(world: PageRankWorld, page: number) {

    const out = world.state.out;
    const size = world.state.size;
    let best = -1;
    let most = 0;
    for (let from = 0; from < size; from += 1) {
      if (from === page) continue;
      for (const link of out[from]!) {
        if (link.target !== page) continue;
        const flow = world.flow(from, link);
        if (flow > most) {
          most = flow;
          best = from;
        }
        break;
      }
    }
    return best;
  }
