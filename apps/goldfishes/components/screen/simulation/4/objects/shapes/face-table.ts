// The faces: each person's portrait, the head's matte beside it and the face box measured in it (see faces.ts).

import type { FaceKind } from "../kinds/groups.ts";

/** A face in its portrait: centre x, y and height chin to hairline, image pixels; `turn`, where its nose points when the face is turned, face heights right of the centre. */
export type FaceBox = { readonly x: number; readonly y: number; readonly h: number; readonly turn?: number };

/** A face: its name, its portrait, the head's matte beside it, and its face box. */
export type FaceEntry = { readonly name: string; readonly file: string; readonly mask: string; readonly box: FaceBox };

const FOLDER = "/images/0908/tech-power-faces/";
const entry = (name: string, id: string, box: FaceBox): FaceEntry => ({ name, file: `${FOLDER}${id}.jpg`, mask: `${FOLDER}heads/${id}.png`, box });

/** Measured by eye (see faces.ts's header). */
export const FACES: Record<FaceKind, FaceEntry> = {
  altman: entry("Sam Altman", "001", { x: 114, y: 120, h: 136 }),
  zuckerberg: entry("Mark Zuckerberg", "002", { x: 85, y: 123, h: 146, turn: -0.16 }),
  huang: entry("Jensen Huang", "003", { x: 102, y: 157, h: 157 }),
  pichai: entry("Sundar Pichai", "004", { x: 105, y: 126, h: 156 }),
  amodei: entry("Dario Amodei", "005", { x: 96, y: 137, h: 154, turn: -0.03 }),
  nadella: entry("Satya Nadella", "006", { x: 118, y: 131, h: 112 }),
  cook: entry("Tim Cook", "007", { x: 116, y: 126, h: 123 }),
  musk: entry("Elon Musk", "008", { x: 124, y: 112, h: 134 }),
  hassabis: entry("Demis Hassabis", "009", { x: 116, y: 125, h: 150 }),
  jassy: entry("Andy Jassy", "010", { x: 154, y: 118, h: 128 }),
  su: entry("Lisa Su", "011", { x: 125, y: 120, h: 113 }),
  chew: entry("Shou Zi Chew", "012", { x: 92, y: 122, h: 140 }),
  suleyman: entry("Mustafa Suleyman", "017", { x: 116, y: 116, h: 131 }),
  chesky: entry("Brian Chesky", "014", { x: 118, y: 86, h: 89 }),
  ma: entry("Pony Ma", "015", { x: 126, y: 94, h: 97 }),
  gates: entry("Bill Gates", "078", { x: 119, y: 99, h: 121 }),
};
