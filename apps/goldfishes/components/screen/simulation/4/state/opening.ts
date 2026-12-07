// What the route opens with, and what 기본값 3 and the presets' base go back to.

import { FISH_DEFAULTS, type FishPaletteId, type FishParameters } from "../fish/goldfish";
import { LIFE_DEFAULTS } from "../fish/lifecycle";
import { CHROME, LOOK_BASE, materialLook } from "../looks/base";
import { OBJECT_DEFAULTS } from "../objects/kinds/parameters"; // 오브제
import { MEDIA_MATERIAL } from "../render/materials/media";
import { MIX_MATERIAL } from "../render/materials/mix";
import { DEFAULT_DAMPING, FLOOR_RANGE } from "../web/model";
import { FEEDBACK_DEFAULTS, type Feedback, type Rates, type Visual } from "./schema";

// Only the values that differ from each part's defaults are set here. The route itself opens on preset A1 over these
// (presets/families.ts), which the presets' base is not: 버블 면적 0.8 and 각도 0 here.
export const OPENING = {
  rates: {
    // 순위 쏠림 0.03.
    floor: FLOOR_RANGE[0] * (FLOOR_RANGE[1] / FLOOR_RANGE[0]) ** (1 - 0.03),
  } satisfies Rates,
  damping: DEFAULT_DAMPING,
  pages: 800,
  groups: 1,
  // 크롬 (its white ground, studio, light and view) on 맥시멀 믹스, 버블 면적 0.8; 팔레트 2 (코팅색) with 색 섞음, so
  // every sphere and object takes its own coat, and 부분 나눔 0. 2D 이미지 is the material
  // (render/materials/media.ts); 맥시멀 믹스's values stay under it, so choosing that 재질 shows them.
  visual: { ...LOOK_BASE, ...CHROME, ...materialLook(MIX_MATERIAL, MIX_MATERIAL.looks[0]!.look), area: 0.8, mixPalette: 2, coatingMix: 1, mixParts: 0, material: MEDIA_MATERIAL.id } satisfies Visual,
  fishCount: 380,
  fish: { ...FISH_DEFAULTS, scale: 0.65, speed: 3, follow: 0.6, novelty: 1, habituation: 1.75, span: 0.5, schooling: 2, patrol: 1 } satisfies FishParameters,
  fishPalette: "rose" as FishPaletteId,
  // 금붕어 → 버블: 품질에 주는 영향 20 and 영향 상한 9.1: the pages the fish watch swell and burst.
  feedback: { ...FEEDBACK_DEFAULTS, influence: 20, ceiling: 9.1 } satisfies Feedback,
  life: LIFE_DEFAULTS,
  objects: OBJECT_DEFAULTS, // 오브제
};
