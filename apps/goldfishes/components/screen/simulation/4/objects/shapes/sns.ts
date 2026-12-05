// SNS: the signs of the feed, each from the artwork a platform ships and made a body as that sign would be if it
// were one: a full balloon over the sign's own outline, as 테크 로고 and 통화 기호 are (catalogue/relief.ts). Until
// simulation/4 these were drawn by hand (a formula's heart, an ellipse with a triangle, a thumb of six capsules).
//
// The outlines are the platforms' own path data, unchanged; what is decided here is only what a flat sign's parts
// become in a body:
//   하트  — one balloon. Nothing else: the heart is its outline.
//   댓글  — the bubble one balloon; the three dots, which the flat sign cuts out of it, pressed into it as dimples,
//          so the body has no hole and still reads as the sign.
//   공유  — one balloon over the arrow.
//   좋아요 — the hand and its cuff, two pieces in the flat sign, joined across the gap between them into one body
//          (a cuff is on a wrist), with the gap kept as a crease pressed into it.
//
// Sources: TikTok's web player (tiktok.com/foryou, read from the page on 2026-12-05: the icons of data-e2e
// like-icon, comment-icon and share-icon, viewBox 0 0 48 48, filled). The thumb is Material Symbols' thumb-up
// (filled 400, Apache-2.0, as catalogue/ui.ts has it): TikTok has none, and Facebook's is behind its login and is
// not path data.

import type { ReliefMake } from "../catalogue/types.ts";

const TIKTOK = [0, 0, 48, 48] as const;
const MATERIAL = [0, 0, 24, 24] as const;

const HEART =
  "M24 9.44c3.2-4.03 7.61-5.56 12-4.67 2.31.47 5.59 2.28 7.75 5.48 2.26 3.32 3.21 7.99.98 13.85-1.75 4.57-5.5 8.83-9.28 12.2a56.6 56.6 0 0 1-10.52 7.47l-.93.49-.93-.49a56.6 56.6 0 0 1-10.52-7.47c-3.78-3.37-7.53-7.63-9.28-12.2-2.24-5.86-1.28-10.53.98-13.85C6.4 7.05 9.69 5.24 12 4.77c4.39-.9 8.8.64 12 4.67Z";
/** The comment's bubble (the sign's first subpath) and its three dots (the rest). */
const COMMENT_BUBBLE = "M2 21.5c0-10.22 9.88-18 22-18s22 7.78 22 18c0 5.63-3.19 10.74-7.32 14.8a43.55 43.55 0 0 1-14.14 9.1A1.5 1.5 0 0 1 22.5 44v-5.04C11.13 38.4 2 31.34 2 21.5Z";
const COMMENT_DOTS = "M14 25a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM24 25a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM37 22a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z";
const SHARE = "M23.82 3.5A2 2 0 0 0 20.5 5v10.06C8.7 15.96 1 25.32 1 37a2 2 0 0 0 3.41 1.41c4.14-4.13 10.4-5.6 16.09-5.88v9.97a2 2 0 0 0 3.3 1.52l21.5-18.5a2 2 0 0 0 .02-3.02z";
const THUMB_UP = "M18 21H8V8l7-7l1.25 1.25q.175.175.288.475t.112.575v.35L15.55 8H21q.8 0 1.4.6T23 10v2q0 .175-.037.375t-.113.375l-3 7.05q-.225.5-.75.85T18 21M6 8v13H2V8z";

/** The gap the flat sign leaves between the cuff and the hand: filled in the body, then pressed into it as a crease. */
const WRIST = "M6 8h2v13H6z";

export const SNS_MAKES = {
  heart: { source: "relief", viewBox: TIKTOK, layers: [{ d: HEART, height: 1 }] },
  like: { source: "relief", viewBox: MATERIAL, layers: [{ d: THUMB_UP + WRIST, height: 1 }, { d: WRIST, height: -1, puff: 6 }] },
  comment: { source: "relief", viewBox: TIKTOK, layers: [{ d: COMMENT_BUBBLE, height: 1 }, { d: COMMENT_DOTS, height: -1, puff: 2.5 }] },
  share: { source: "relief", viewBox: TIKTOK, layers: [{ d: SHARE, height: 1 }] },
} as const satisfies Record<string, ReliefMake>;
