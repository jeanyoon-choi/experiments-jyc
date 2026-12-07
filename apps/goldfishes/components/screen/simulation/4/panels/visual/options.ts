// What 비주얼's rows offer and which of it the values now are.

import { familyOf, LOOK_FAMILIES, LOOKS, PHOTO_ROOMS, sameLook, SLIDER_GROUPS } from "../../looks";
import { LIVE_SOURCES } from "../../render/live/source";
import { materialOf } from "../../render/materials";
import type { Visual } from "../../state/schema";

export const FAMILY_OPTIONS = LOOK_FAMILIES.map((family) => ({ value: family.id, label: family.label }));

/** The material's 연출, and whether the values are exactly one of them. */
export function looksOf(visual: Visual) {
  const looks = LOOKS.filter((option) => option.family === familyOf(visual));
  return { looks, exact: looks.some((option) => sameLook(visual, option.look)) };
}

/** The material's own choices (none for most), each with the option the values now are. */
export const choicesOf = (visual: Visual) =>
  (materialOf(visual.material)?.choices ?? []).map((choice) => ({ ...choice, value: Math.round(Number((visual as Record<string, unknown>)[choice.key] ?? 0)) }));

/** The material's rows of chips that are on any number at once, each with its mask now and the options offered. */
export const togglesOf = (visual: Visual) => {
  const values = visual as unknown as Record<string, number>;
  return (materialOf(visual.material)?.toggles ?? []).map((toggle) => ({
    key: toggle.key,
    label: toggle.label,
    mask: Math.round(Number(values[toggle.key] ?? 0)),
    options: toggle.options.filter((option) => !option.shown || option.shown(values)),
  }));
};

const NO_ROOM = -1;
export const ROOM_OPTIONS = [{ value: NO_ROOM, label: "없음" }, ...PHOTO_ROOMS.map((room) => ({ value: room.mode as number, label: room.label }))];

/** The room chosen: none while the photo's strength is 0. */
export const roomOf = (visual: Visual) => (visual.photoStrength === 0 ? NO_ROOM : visual.photoStrength > 0 ? visual.photo : Number.NaN);

/** A room chosen keeps the strength it had, or 1 from none. */
export const withRoom = (current: Visual, room: number): Visual =>
  room === NO_ROOM ? { ...current, photoStrength: 0 } : { ...current, photo: room, photoStrength: current.photoStrength > 0 ? current.photoStrength : 1 };

export const LIVE_OPTIONS = [{ value: 0, label: "없음" }, ...Object.entries(LIVE_SOURCES).map(([id, source]) => ({ value: Number(id), label: source.label }))];

export const liveOf = (visual: Visual) => visual.liveScreen || 0;

/** What the colour fold's first line says: the material's name for its coat. */
export function coatLabelOf(visual: Visual) {
  const label = materialOf(visual.material)?.colourLabel ?? "코팅";
  return { label, note: label === "코팅" ? "코팅" : `${label} 색` };
}

/** The coat's sliders under the coat, each material's under it; the rest always. */
export const sliderGroupsOf = (visual: Visual) =>
  SLIDER_GROUPS.filter((group) => group.material === undefined || (group.material === "koons" ? visual.material === 0 : group.material === visual.material));
