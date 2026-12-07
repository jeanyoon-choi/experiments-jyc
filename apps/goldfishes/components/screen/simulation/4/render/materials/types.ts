// What a material is to the panels and the renderer (each material's file exports one MaterialEntry).

import type { Colour } from "../look";

/** A slider for one of a material's uniforms. */
export type MaterialControl = { key: string; label: string; min: number; max: number; step: number };

/** A material: its id (the `material` uniform), the 재질 it belongs to, its GLSL (uniforms and `call(Surface)`), the
 * defaults of its uniforms, its sliders and its 연출 (each given over 크롬's studio: looks/base.ts materialLook). */
export type MaterialEntry<Values extends Record<string, number>> = {
  id: number;
  family: string;
  familyLabel: string;
  /** What the colour chips are called under it. */
  colourLabel: string;
  glsl: string;
  /** The GLSL function `vec3 name(Surface s)` returning the displayed colour. */
  call: string;
  defaults: Values;
  controls: readonly MaterialControl[];
  looks: readonly { id: string; label: string; look: Partial<Values> & Record<string, number | Colour> }[];
  /** Rows of chips under its 연출, each setting one of its uniforms and kept when a 연출 is chosen (인쇄물's 방향). */
  choices?: readonly { key: string; label: string; options: readonly { value: number; label: string }[] }[];
  /** Rows of chips of which any number are on at once: `key` is a mask of the options' bits; an option is offered while `shown`. */
  toggles?: readonly { key: string; label: string; options: readonly { bit: number; label: string; shown?: (values: Record<string, number>) => boolean }[] }[];
  /** What choosing a colour (a chip, 섞음 or the picker) also sets, so the colour takes (젤: 코팅 색 사용 1). */
  coatChosen?: Partial<Values>;
  /**
   * Whether, with these values, its colour is its own and not the coat (젤's 색상 · 채도, 맥시멀 믹스's palettes).
   * 섞음 then leaves the look as it is and mixes that colour's hue, instead of turning the coat on.
   */
  ownColour?: (look: Partial<Values>) => boolean;
};
