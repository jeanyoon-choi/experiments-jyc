// 2D 이미지: what the shader (media.ts), the texture (media-tiles.ts) and the loop (loop/media.ts) agree on.

/** A tile's side in texels. */
export const TILE_SIZE = 256;

/** 그림: the collections, in layer order (archive/pillars' photographs). 0 is all of them. */
export const MEDIA_SETS = [
  { value: 0, label: "모두" },
  { value: 1, label: "고양이", first: 0, count: 20 },
  { value: 2, label: "키스", first: 20, count: 62 },
  { value: 3, label: "정치인", first: 82, count: 60 },
] as const;

export const TILE_COUNT = 142;

/**
 * The layer after the pictures holds no picture: one texel a bubble, found by the bubble's seed (DATA_SIDE² texels;
 * two bubbles in 800 share one about five times, and then show the same picture). Its bytes: the layer of the
 * bubble's picture, of the one it is leaving, how far the new one has come in (0–255), and the direction it comes
 * from (0–255 round the circle, screen y down).
 */
export const DATA_LAYER = TILE_COUNT;
/**
 * Two more layers, the same texel a bubble: where the picture it holds lies (유행마다 이어서) — the middle (x then y)
 * and the radius of its group: the bubbles near it that hold the same picture, each as two bytes, in FIT_STEPS a CSS
 * px from FIT_ORIGIN px left of and above the field.
 *
 * Two more again (구역): for a bubble that holds its picture alone, where the picture of the largest group near it
 * lies (middle, then radius, as above), that picture's layer, and how far it has seeped into the bubble (0–255).
 */
export const DATA_LAYERS = 5;
export const FIT_STEPS = 8;
export const FIT_ORIGIN = 1024;

/** The texel of a bubble's seed, as media.ts's GLSL finds it. */
export const dataKeyOf = (seed: number) => Math.min(DATA_SIDE * DATA_SIDE - 1, Math.max(0, Math.floor(seed * DATA_SIDE * DATA_SIDE)));

/** The last texel is not a bubble's: the one picture over the whole raft (놓는 방식 → 전체에 한 장), in the same four bytes. */
export const WHOLE_KEY = 256 * 256 - 1;

/** 놓는 방식: where a picture lies. */
export const MEDIA_SPANS = [
  { value: 0, label: "버블마다 한 장" },
  { value: 1, label: "같은 유행 무리에 한 장" },
  { value: 2, label: "전체에 한 장" },
] as const;
export const DATA_SIDE = 256;

/** 빛 (simulation/4, user 2026-12-05): the light on the pictures, the ways to go between (media.ts has each). */
export const MEDIA_LIGHTS = [
  { value: 0, label: "현재 · 은은한 빛" },
  { value: 1, label: "이전 · simulation/3" },
  { value: 2, label: "개선 · 그림이 곧 빛 (거울)" },
  { value: 3, label: "입체 · 소프트터치 (bubble/9식)" },
] as const;


