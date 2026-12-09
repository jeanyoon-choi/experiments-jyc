// The faces a cell's word can be set in (서체), and a word's own ink box in each.
// A word is stretched both ways until its ink fills its cell edge to edge, as
// substitution/3 sets its capitals with `textLength` and a cap height equal to
// the cell's (filters/cell-map.ts draws it).

const REST = ', "Helvetica Neue", Helvetica, Arial, "Apple SD Gothic Neo", sans-serif';

/**
 * System faces only (a cell is painted in a worker, where a web font would have to be loaded apart). In the order of
 * `model/tuning.ts` SUB_CHOICES 서체. The word is stretched to fill its cell either way, so what tells them apart is
 * the weight of the stroke and the character of the forms, not the width.
 */
export const FACES = [
  `700 100px "Helvetica Neue", Helvetica, Arial, "Apple SD Gothic Neo", sans-serif`,
  `400 100px Impact, "Arial Black"${REST}`,
  `900 100px system-ui, -apple-system, "SF Pro Display"${REST}`,
  `700 100px Futura${REST}`,
  `700 100px Menlo, "SF Mono", "Courier New", monospace`,
  `700 100px Didot, "Bodoni 72", "Times New Roman", serif`,
  `100 100px "Helvetica Neue", Helvetica, Arial, sans-serif`,
];

export type InkBox = { left: number; ascent: number; width: number; height: number };

const boxes = new Map<string, InkBox | null>();

/** The box a word's ink takes at 100 px in a face (the context's font must be that face); null for a word with no ink. */
export function inkBox(ctx: OffscreenCanvasRenderingContext2D, face: number, word: string): InkBox | null {
  const key = `${face}|${word}`;
  let box = boxes.get(key);
  if (box === undefined) {
    const m = ctx.measureText(word);
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    box = width > 0 && height > 0 ? { left: m.actualBoundingBoxLeft, ascent: m.actualBoundingBoxAscent, width, height } : null;
    if (boxes.size > 4000) boxes.clear();
    boxes.set(key, box);
  }
  return box;
}
