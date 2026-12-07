// The spheres' program outside main(): its inputs, and the two helpers main() reads the bubbles with.

import { ROW } from "../../units";

/** The version line, precision, and the program's own inputs and output (SHADING's uniforms come after). */
export const SPHERE_INPUTS = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv;
uniform highp sampler2D first;
uniform highp sampler2D second;
uniform float cssPerPixel;            // one device pixel, in CSS px
uniform highp sampler2D bubbleData;   // per bubble: x, y, radius, seed
uniform highp sampler2D neighbours;   // per bubble: indices (from 1) of the bubbles it overlaps
uniform sampler2D liquidField;        // round the spheres: colour weights' sum, shade (SHADOW_FRAGMENT)
uniform sampler2D liquidTint;         // round the spheres: their colours by nearness, the nearest's weight
out vec4 pixel;
`;

/** bubbleAt (a bubble's data by its index from 1) and own (f: negative inside the bubble, smallest for its owner). */
export const SPHERE_HELPERS = /* glsl */ `
vec4 bubbleAt(float index) {
  int i = int(index) - 1;
  return texelFetch(bubbleData, ivec2(i % ${ROW}, i / ${ROW}), 0);
}

float own(vec4 b, vec2 p) {
  if (b.z <= 0.0) return 1e9;
  vec2 d = p - b.xy;
  return dot(d, d) / b.z - b.z;
}
`;
