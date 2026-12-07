// The coat's colour by H, S and L, and 섞음 (each sphere and object its own hue, render/materials/coats.ts).
//
// 섞음 off, the sliders pick one colour for all; the hue is kept while the colour is grey.
// Turning 섞음 on keeps the look and mixes only the hue:
//   - Over a chosen colour, every coat takes that colour's saturation and lightness (`mixDepth` 0).
//   - Over a grey or white coat (크롬, 유리, 석고) there is nothing to keep: 섞음's own palette (S 100, L 50, three
//     lightnesses deep).
//   - Over a material showing its own colour, not the coat (`ownColour`: 젤's 색상 · 채도, 맥시멀 믹스's palettes), the
//     material mixes that colour's hue itself and nothing else of the look is set.
// While it is on, H, S and L are the mix's (`mixHue`, `mixSaturation`, `mixLightness`): they move every colour
// together and never turn it off.

import { coatChosenOf, fromHex, LOOK_BASE } from "../../looks";
import { materialOf } from "../../render/materials";
import { hsl, hslOf } from "../../render/materials/coats";
import type { Visual } from "../../state/schema";

export type Channel = "h" | "s" | "l";

/** What the three sliders show: the mix's values while 섞음 is on, else the coat's (its hue `keptHue` while grey). */
export function shownCoat(visual: Visual, keptHue: number) {
  const [h, sat, light] = hslOf(visual.coating);
  const mixed = visual.coatingMix === 1;
  return {
    mixed,
    sat,
    light,
    hue: mixed ? (visual.mixHue ?? LOOK_BASE.mixHue) : sat > 0.001 && light > 0.001 && light < 0.999 ? h : keptHue,
    shownSat: mixed ? (visual.mixSaturation ?? LOOK_BASE.mixSaturation) : sat,
    shownLight: mixed ? (visual.mixLightness ?? LOOK_BASE.mixLightness) : light,
  };
}

export type ShownCoat = ReturnType<typeof shownCoat>;

export const coatHueOf = (visual: Visual) => hslOf(visual.coating)[0];

/** One colour for all: the material shows its coat, 섞음 off. */
const withCoat = (current: Visual, coating: Visual["coating"]): Visual => ({ ...current, ...coatChosenOf(current.material), coating, coatingMix: 0 });

export const withCoatHex = (current: Visual, hex: string): Visual => withCoat(current, fromHex(hex));

const MIX_KEY = { h: "mixHue", s: "mixSaturation", l: "mixLightness" } as const;

/** One slider moved: the mix's value while 섞음 is on, else the coat's colour with that channel changed. */
export function withChannel(current: Visual, coat: ShownCoat, channel: Channel, value: number): Visual {
  if (coat.mixed) return { ...current, [MIX_KEY[channel]]: value };
  const next: [number, number, number] = channel === "h" ? [value, coat.sat, coat.light] : channel === "s" ? [coat.hue, value, coat.light] : [coat.hue, coat.sat, value];
  return withCoat(current, [...hsl(...next)] as Visual["coating"]);
}

/** 섞음 pressed: off if it was on; else on, keeping what the look has of colour (the three cases above). */
export function withMixToggled(current: Visual): Visual {
  if (current.coatingMix === 1) return { ...current, coatingMix: 0 };
  const palette = { coatingMix: 1, mixHue: LOOK_BASE.mixHue, mixSaturation: LOOK_BASE.mixSaturation, mixLightness: LOOK_BASE.mixLightness, mixDepth: LOOK_BASE.mixDepth };
  if (materialOf(current.material)?.ownColour?.(current as never)) return { ...current, ...palette };
  const [, s, l] = hslOf(current.coating);
  const coloured = s > 0.08 && l > 0.04 && l < 0.96;
  return { ...current, ...coatChosenOf(current.material), ...palette, ...(coloured ? { mixSaturation: s, mixLightness: l, mixDepth: 0 } : {}) };
}
