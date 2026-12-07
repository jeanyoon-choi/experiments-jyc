// SNS: the signs of the feed, each made a body as that sign would be if it were one: a full balloon over the sign's
// own outline, as 테크 로고 and 통화 기호 are (catalogue/relief.ts).
//
// 하트, 댓글 and 공유 are Instagram's own path data, unchanged (its web post view: the icons labelled Like, Comment and
// Share, viewBox 0 0 24 24). Instagram draws them as outlines; a body is the outline filled:
//   하트  — the outer contour of the Like outline, one balloon.
//   댓글  — the Comment outline filled, one balloon. It has no dots.
//   공유  — the Share outline (the paper plane) filled, with its one inner line pressed into it as a crease.
//   좋아요 — Instagram has no thumb. Material Symbols' thumb-up (filled 400, Apache-2.0): the hand and its cuff, two
//          pieces in the flat sign, joined across the gap between them into one body, the gap kept as a crease.

import type { ReliefMake } from "../catalogue/types.ts";

const BOX = [0, 0, 24, 24] as const;

const HEART =
  "M16.792 1.904a6.04 6.04 0 0 0-4.797 2.127 6.052 6.052 0 0 0-4.787-2.127A6.985 6.985 0 0 0 .5 9.122c0 3.61 2.55 5.827 5.015 7.97.283.246.569.494.853.747l1.027.918a44.998 44.998 0 0 0 3.518 3.018 2 2 0 0 0 2.174 0 45.263 45.263 0 0 0 3.626-3.115l.922-.824c.293-.26.59-.519.885-.774 2.334-2.025 4.98-4.32 4.98-7.94a6.985 6.985 0 0 0-6.708-7.218Z";
const COMMENT = "M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z";
const SHARE = "M13.973 20.046 21.77 6.928C22.8 5.195 21.55 3 19.535 3H4.466C2.138 3 .984 5.825 2.646 7.456l4.842 4.752 1.723 7.121c.548 2.266 3.571 2.721 4.762.717Z";
/** The plane's fold: the one line Instagram draws inside it. */
const SHARE_FOLD = "M7.488 12.208 15.515 7.641";
const THUMB_UP = "M18 21H8V8l7-7l1.25 1.25q.175.175.288.475t.112.575v.35L15.55 8H21q.8 0 1.4.6T23 10v2q0 .175-.037.375t-.113.375l-3 7.05q-.225.5-.75.85T18 21M6 8v13H2V8z";
/** The gap the flat sign leaves between the cuff and the hand: filled in the body, then pressed into it as a crease. */
const WRIST = "M6 8h2v13H6z";

export const SNS_MAKES = {
  heart: { source: "relief", viewBox: BOX, layers: [{ d: HEART, height: 1 }] },
  like: { source: "relief", viewBox: BOX, layers: [{ d: THUMB_UP + WRIST, height: 1 }, { d: WRIST, height: -1, puff: 6 }] },
  comment: { source: "relief", viewBox: BOX, layers: [{ d: COMMENT, height: 1 }] },
  share: { source: "relief", viewBox: BOX, layers: [{ d: SHARE, height: 1 }, { d: SHARE_FOLD, stroke: 1.4, height: -1, puff: 5 }] },
} as const satisfies Record<string, ReliefMake>;
