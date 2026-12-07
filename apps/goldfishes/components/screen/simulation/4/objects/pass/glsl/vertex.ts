// The object pass's vertex shader: one square per object, and what each instance hands the fragment shader.

import { FIELD_EXTENT, FIELD_SIZE } from "../../fields/frame";

/** The whole vertex shader. */
export const VERTEX_SOURCE = /* glsl */ `#version 300 es
layout(location = 0) in vec2 corner;
layout(location = 2) in vec4 bubble;  // x, y, radius, seed
layout(location = 3) in vec4 near0;   // its neighbours, as bubbles (radius 0: none)
layout(location = 4) in vec4 near1;
layout(location = 5) in vec4 near2;
layout(location = 6) in vec4 near3;
layout(location = 7) in vec4 turning; // its turn in the screen's plane (radians), the layers it flows from and to, how far
layout(location = 8) in vec2 morph;   // x: how melted, 0–1; y: half the square it is drawn in (object units)
layout(location = 9) in vec4 tint;    // 전파: a colour and how much of the coat it has taken
layout(location = 10) in vec4 settle; // x: the sway and ripples' strength, y: the mirror's (morph.ts motion); z, w: extra mip levels for the from and to layers while they sharpen into a finer tier (tiers.ts)
uniform vec2 frame;
uniform float size;
uniform float cssPerPixel;
out vec2 local;
out vec2 screen;
flat out float seed;
flat out vec4 neighbours[4];
flat out vec4 flow;      // from, to, shape, melt
flat out vec4 colouring;
flat out float detail;   // the finest mip level worth reading at this size
flat out mat2 turn;
flat out float radius;
flat out vec4 motion;    // sway, sheen (morph.ts motion), the from and to layers' extra blur (tiers.ts blurOf)
flat out vec3 winner;    // which instance this is, as the first pass writes it (two bytes, and 1: an object)
void main() {
  float number = float(gl_InstanceID) + 1.0;
  winner = vec3(mod(number, 256.0), floor(number / 256.0), 255.0) / 255.0;
  neighbours[0] = near0;
  neighbours[1] = near1;
  neighbours[2] = near2;
  neighbours[3] = near3;
  float r = bubble.z * size;
  float c = cos(turning.x);
  float s = sin(turning.x);
  turn = mat2(c, s, -s, c);
  // Only as large as the outlines it flows between reach: most of a 3 × 3 square was empty and paid for.
  local = corner * morph.y;
  screen = bubble.xy + turn * local * r;
  seed = bubble.w;
  flow = vec4(turning.yzw, morph.x);
  colouring = tint;
  motion = settle;
  radius = r;
  // Texels of the field per device pixel.
  detail = max(0.0, log2(${(FIELD_SIZE / (2 * FIELD_EXTENT)).toFixed(3)} * cssPerPixel / max(r, 1e-3)));
  vec2 clip = screen / frame * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
`;
