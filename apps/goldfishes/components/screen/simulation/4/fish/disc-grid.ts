// The disc grid: this step's drawn discs (x y radius seed each) sorted into cells, and whether a point is clear of
// the page discs. Rebuilt each step from the renderer's bubbles; positions are CSS px.

import { EDGE_GAP, SIDE, TAIL } from "./model.ts";

/** The side of a cell, px. */
export const CELL = 40;

export class DiscGrid {
  width = 1;
  height = 1;
  gridColumns = 1;
  gridRows = 1;
  cellHead = new Int32Array(1);
  entryNext = new Int32Array(4_096);
  entryBubble = new Int32Array(4_096);
  /** This step's discs (x y radius seed), `count` of them; pages occupy [pageStart, pageStart + pageCount). */
  discs: Float32Array = new Float32Array(0);
  count = 0;
  pageStart = 0;
  pageCount = 0;

  /** The field's size (at least 1 each way). */
  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.gridColumns = Math.max(1, Math.ceil(width / CELL));
    this.gridRows = Math.max(1, Math.ceil(height / CELL));
    this.cellHead = new Int32Array(this.gridColumns * this.gridRows);
  }

  /** A new step's discs: the grid is rebuilt. */
  build(bubbles: Float32Array, count: number, pageStart: number, pageCount: number, scale: number) {
    this.discs = bubbles;
    this.count = count;
    this.pageStart = pageStart;
    this.pageCount = pageCount;
    this.cellHead.fill(-1);
    const reach = (TAIL + SIDE) * scale + EDGE_GAP;
    let entries = 0;
    for (let index = 0; index < count; index += 1) {
      const x = bubbles[index * 4]!;
      const y = bubbles[index * 4 + 1]!;
      const r = bubbles[index * 4 + 2]! + reach;
      if (r <= reach) continue;
      const x0 = Math.max(0, Math.floor((x - r) / CELL));
      const x1 = Math.min(this.gridColumns - 1, Math.floor((x + r) / CELL));
      const y0 = Math.max(0, Math.floor((y - r) / CELL));
      const y1 = Math.min(this.gridRows - 1, Math.floor((y + r) / CELL));
      for (let row = y0; row <= y1; row += 1) {
        for (let column = x0; column <= x1; column += 1) {
          if (entries >= this.entryNext.length) {
            const grownNext = new Int32Array(this.entryNext.length * 2);
            grownNext.set(this.entryNext);
            this.entryNext = grownNext;
            const grownBubble = new Int32Array(this.entryBubble.length * 2);
            grownBubble.set(this.entryBubble);
            this.entryBubble = grownBubble;
          }
          const cell = row * this.gridColumns + column;
          this.entryBubble[entries] = index;
          this.entryNext[entries] = this.cellHead[cell]!;
          this.cellHead[cell] = entries;
          entries += 1;
        }
      }
    }
  }

  cellOf(x: number, y: number) {
    const column = Math.min(this.gridColumns - 1, Math.max(0, Math.floor(x / CELL)));
    const row = Math.min(this.gridRows - 1, Math.max(0, Math.floor(y / CELL)));
    return row * this.gridColumns + column;
  }

  /** True when a point lies clear of every page disc (other than `except`) by `clearance`. */
  free(x: number, y: number, clearance: number, except: number) {
    if (x < 0 || y < 0 || x > this.width || y > this.height) return false;
    const { discs, entryNext, entryBubble, pageStart } = this;
    const skipped = pageStart + except;
    for (let entry = this.cellHead[this.cellOf(x, y)]!; entry !== -1; entry = entryNext[entry]!) {
      const bubble = entryBubble[entry]!;
      if (bubble < pageStart || bubble === skipped) continue;
      const dx = x - discs[bubble * 4]!;
      const dy = y - discs[bubble * 4 + 1]!;
      const r = discs[bubble * 4 + 2]! + clearance;
      if (dx * dx + dy * dy < r * r) return false;
    }
    return true;
  }

  /** Index into `discs` of a page's disc (x, y, radius follow). */
  discOf(page: number) {
    return (this.pageStart + page) * 4;
  }
}
