// 테크 로고: the industry's symbol marks as objects. Each is
// an SVG mark in a 24 × 24 box (simple-icons 16.25, CC0 data — the marks remain
// their owners'), filled with the non-zero rule as SVG fills it and blown up
// as one balloon (fields.ts fieldOfMark): ∇²u = −1 inside, u = 0 on the
// outline, height 2√u — exactly a sphere over a disc, so a mark's strokes and
// lobes swell into round tubes and pillows, as SNS's heart does. OpenAI's and
// Windows's paths are written out in mark-data.ts (OpenAI's is Goldfishes' company-logos
// openai.svg; Windows the four panes), the rest as simple-icons ships them.
// Wordmarks are left out: a mark must read as a shape.

// Three files: the marks' paths (mark-data.ts), the SVG path parser (svg-path.ts) and the coverage fill
// (coverage.ts).

export { MARKS, type Mark } from "./mark-data.ts";
export { polygonsOf, subpathsOf } from "./svg-path.ts";
export { coverageOf, MARK_FILL } from "./coverage.ts";
