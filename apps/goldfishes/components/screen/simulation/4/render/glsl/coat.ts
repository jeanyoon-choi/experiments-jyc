// A sphere's coat: chosen, its hue drifting a little by 구슬마다 차이. (Uses hash.)

import { MIXED_COAT_GLSL } from "../materials/coats";

export const COAT = /* glsl */ `
uniform vec3 coating;                 // the coat's colour
uniform float coatingMix;             // 1: each sphere takes one of 섞음's coats instead
uniform float variety;                // each sphere a little its own: its turn to the light, roughness, hue
// 섞음's coats (materials/coats.ts): a palette spread in OKLab, any two far apart.
${MIXED_COAT_GLSL}
vec3 coatOf(float seed) {
  vec3 coat = coatingMix > 0.5 ? mixedCoat(fract(seed * 7.31)) : coating;
  // A slight drift of hue and depth, as between batches of paint.
  float drift = 0.1 * variety * (hash(vec3(seed * 19.7, 5.1, 1.3)) - 0.5);
  float depth = 1.0 + 0.25 * variety * (hash(vec3(seed * 41.3, 2.7, 6.1)) - 0.5);
  coat = pow(max(coat, vec3(0.0)), vec3(depth));
  return max(coat + drift * (coat.gbr - coat.brg), vec3(0.0));
}
`;
