// Field reads: a kind's field and membrane at its address (its finest tier), and the two kinds' blended.

import { FIELD_EXTENT, FIELD_SIZE } from "../../fields/frame";
import { ADDRESS_TIER } from "../../fields/tiers";

/** fieldAt, membraneOf, membraneAt, outlineAt. */
export const FIELD_READS = /* glsl */ `
const float TEXEL = ${((2 * FIELD_EXTENT) / FIELD_SIZE).toFixed(6)};

// A field at an address (tier × 4096 + slot), read at the mip lod of the full 512² field.
vec4 fieldAt(vec2 p, float address, float lod) {
  vec2 uv = p / ${(2 * FIELD_EXTENT).toFixed(2)} + 0.5;
  if (address >= ${3 * ADDRESS_TIER}.0) return textureLod(fields3, vec3(uv, address - ${3 * ADDRESS_TIER}.0), lod);
  if (address >= ${2 * ADDRESS_TIER}.0) return textureLod(fields2, vec3(uv, address - ${2 * ADDRESS_TIER}.0), lod - 1.0);
  if (address >= ${ADDRESS_TIER}.0) return textureLod(fields1, vec3(uv, address - ${ADDRESS_TIER}.0), lod - 2.0);
  return textureLod(fields0, vec3(uv, address), lod - 3.0);
}

// A membrane at a field's address, at the mip m of the full 128² membrane.
float membraneOf(vec2 uv, float address, float m) {
  if (address >= ${3 * ADDRESS_TIER}.0) return textureLod(membranes2, vec3(uv, midSlots + address - ${3 * ADDRESS_TIER}.0), m).r;
  if (address >= ${2 * ADDRESS_TIER}.0) return textureLod(membranes2, vec3(uv, address - ${2 * ADDRESS_TIER}.0), m).r;
  if (address >= ${ADDRESS_TIER}.0) return textureLod(membranes1, vec3(uv, address - ${ADDRESS_TIER}.0), m - 1.0).r;
  return textureLod(membranes0, vec3(uv, address), m - 2.0).r;
}

// The drop's membrane height, blended between the two fields' membranes.
float membraneAt(vec2 p, float lod) {
  vec2 uv = p / ${(2 * FIELD_EXTENT).toFixed(2)} + 0.5;
  float m = lod - 2.0;
  return mix(membraneOf(uv, flow.x, m + motion.z), membraneOf(uv, flow.y, m + motion.w), clamp(flow.z, 0.0, 1.0));
}

// The outline's distance, blended between the two fields.
float outlineAt(vec2 p, float lod) {
  return mix(fieldAt(p, flow.x, lod + motion.z).g, fieldAt(p, flow.y, lod + motion.w).g, flow.z);
}

`;
