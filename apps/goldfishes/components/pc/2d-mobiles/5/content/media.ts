// Photographs. pc/2d-mobiles/5 (user, 2026-12-08): every picture on a glass is
// one of simulation/4's v4 (public/images/pictures/v4), the one its event is
// about (content/events.ts); `photoFor` below is what a tile first asks for,
// and what it asks for after that stands beside it, from the same domain.
// Faces for posters are still the generated ones (avatar-*): v4 has none.
// What /2–/4 mixed here (the screen's objects rendered in chrome, generated
// feed pictures, stock) is no longer given as a photograph.

import manifest from "./media.json";
import type { Random } from "../model/random";
import { pictureBeside, type HypeEvent } from "./events";

export type PhotoKind = "any" | "object" | "photo" | "portrait";

const objectUrls = new Map<string, string>();

/** objects/render.ts hands over its renders as they are made. */
export function setObjectRender(kind: string, url: string) {
  objectUrls.set(kind, url);
}

export function objectRender(kind: string) {
  return objectUrls.get(kind) ?? null;
}

const faces = manifest.generated.filter((url) => url.includes("/avatar-"));

/** The picture of an event, or one beside it (`asked`: how many this item has already taken). */
export function photoFor(event: HypeEvent, rng: Random, asked: number): string {
  return asked === 0 ? event.image : pictureBeside(event, (items) => rng.pick([...items]));
}

export function faceFor(rng: Random) {
  return faces.length ? rng.pick(faces) : "";
}
